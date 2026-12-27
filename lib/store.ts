import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { statusAfterReport } from "./moderation";
import { seedGlazes } from "./seed";
import { supabaseReady, supabaseServiceKey, supabaseUrl } from "./supabaseConfig";
import type { ColorName, Glaze, GlazeStatus, Modifier } from "./types";
import type { NewGlaze } from "./validate";

export type Author = { id: string; name: string };
export type ReportResult = { reports: number; status: GlazeStatus; alreadyReported: boolean };

export interface GlazeStore {
  /** Glazes in the public feed. */
  listPublished(): Promise<Glaze[]>;
  /** Posts waiting for an admin: new-member posts, off-list glazes and reported posts. */
  listForReview(): Promise<Glaze[]>;
  listByAuthor(authorId: string): Promise<Glaze[]>;
  get(id: string): Promise<Glaze | null>;
  create(input: NewGlaze, photo: File, author: Author, status: GlazeStatus, reviewReason: string | null): Promise<Glaze>;
  /** Saves an edit. Returns null if the post was deleted or its status changed since `before` was read. */
  update(before: Glaze, input: NewGlaze, review: Pick<Glaze, "status" | "reviewReason">): Promise<Glaze | null>;
  /** Deletes the post with its votes, reports and uploaded photo. */
  remove(glaze: Glaze): Promise<void>;
  setStatus(id: string, status: GlazeStatus): Promise<void>;
  /** How many of this member's posts are published, which decides whether new posts need review. */
  approvedCount(authorId: string): Promise<number>;
  toggleVote(glazeId: string, userId: string): Promise<{ votes: number; voted: boolean }>;
  votedBy(userId: string): Promise<string[]>;
  report(glazeId: string, userId: string, reason: string): Promise<ReportResult>;
  reportedBy(userId: string): Promise<string[]>;
}

const fromInput = (id: string, input: NewGlaze, author: Author, photoUrl: string, status: GlazeStatus, reviewReason: string | null): Glaze => ({
  id, title: input.title, author: author.name, authorId: author.id, status, reviewReason, reports: 0, kind: input.kind,
  layers: input.layers, clays: input.clays, cone: input.cone, atmosphere: input.atmosphere,
  modifiers: input.modifiers as Modifier[], colors: input.colors as ColorName[], notes: input.notes, photoUrl,
  palette: { base: input.baseColor, top: input.topColor, clay: "#e7dccb", speckle: input.modifiers.includes("speckle"), crackle: input.modifiers.includes("crackle"), drip: input.modifiers.includes("runny") ? 50 : 30 },
  votes: 0, createdAt: new Date().toISOString(), editedAt: null,
});

/** The fields an edit can change. The photo, author, votes and post date always stay as they were. */
const editedFields = (before: Glaze, input: NewGlaze, review: Pick<Glaze, "status" | "reviewReason">) => {
  const runny = input.modifiers.includes("runny");
  return {
    title: input.title, kind: input.kind, layers: input.layers, clays: input.clays, cone: input.cone, atmosphere: input.atmosphere,
    modifiers: input.modifiers as Modifier[], colors: input.colors as ColorName[], notes: input.notes,
    palette: {
      ...before.palette, base: input.baseColor, top: input.topColor, speckle: input.modifiers.includes("speckle"), crackle: input.modifiers.includes("crackle"),
      drip: runny === before.modifiers.includes("runny") ? before.palette.drip : runny ? 50 : 30,
    },
    status: review.status, reviewReason: review.reviewReason, editedAt: new Date().toISOString(),
  };
};

/** In-memory store with the sample glazes, for trying the app without Supabase. Resets on restart. */
class MemoryStore implements GlazeStore {
  private glazes = seedGlazes();
  private votes = new Map<string, Set<string>>();
  private reports = new Map<string, Map<string, string>>(); // glazeId -> userId -> reason

  private withCounts = (g: Glaze): Glaze => ({ ...g, votes: g.votes + (this.votes.get(g.id)?.size ?? 0), reports: this.reports.get(g.id)?.size ?? 0 });
  async listPublished() { return this.glazes.filter((g) => g.status === "published").map(this.withCounts); }
  async listForReview() { return this.glazes.filter((g) => g.status === "pending" || g.status === "hidden").map(this.withCounts); }
  async listByAuthor(authorId: string) { return this.glazes.filter((g) => g.authorId === authorId).map(this.withCounts); }
  async get(id: string) { const g = this.glazes.find((x) => x.id === id); return g ? this.withCounts(g) : null; }
  async create(input: NewGlaze, photo: File, author: Author, status: GlazeStatus, reviewReason: string | null) {
    const photoUrl = `data:${photo.type};base64,${Buffer.from(await photo.arrayBuffer()).toString("base64")}`;
    const g = fromInput(crypto.randomUUID(), input, author, photoUrl, status, reviewReason);
    this.glazes.unshift(g);
    return g;
  }
  async update(before: Glaze, input: NewGlaze, review: Pick<Glaze, "status" | "reviewReason">) {
    const g = this.glazes.find((x) => x.id === before.id && x.status === before.status);
    if (!g) return null;
    Object.assign(g, editedFields(before, input, review));
    return this.withCounts(g);
  }
  async remove({ id }: Glaze) {
    this.glazes = this.glazes.filter((g) => g.id !== id);
    this.votes.delete(id);
    this.reports.delete(id);
  }
  async setStatus(id: string, status: GlazeStatus) {
    const g = this.glazes.find((x) => x.id === id);
    if (!g) return;
    g.status = status;
    if (status === "published") { g.reviewReason = null; this.reports.delete(id); }
  }
  async approvedCount(authorId: string) { return this.glazes.filter((g) => g.authorId === authorId && g.status === "published").length; }
  async toggleVote(glazeId: string, userId: string) {
    const set = this.votes.get(glazeId) ?? new Set<string>();
    this.votes.set(glazeId, set);
    const voted = !set.has(userId);
    voted ? set.add(userId) : set.delete(userId);
    return { votes: (await this.get(glazeId))?.votes ?? 0, voted };
  }
  async votedBy(userId: string) { return [...this.votes].filter(([, s]) => s.has(userId)).map(([id]) => id); }
  async report(glazeId: string, userId: string, reason: string) {
    const g = this.glazes.find((x) => x.id === glazeId)!;
    const m = this.reports.get(glazeId) ?? new Map<string, string>();
    this.reports.set(glazeId, m);
    const alreadyReported = m.has(userId);
    m.set(userId, reason);
    g.status = statusAfterReport(g.status, m.size);
    if (g.status === "hidden") g.reviewReason = `Reported by ${m.size} members: ${[...new Set(m.values())].join(", ")}`;
    return { reports: m.size, status: g.status, alreadyReported };
  }
  async reportedBy(userId: string) { return [...this.reports].filter(([, m]) => m.has(userId)).map(([id]) => id); }
}

type Row = {
  id: string; title: string; author: string; author_id: string | null; status: GlazeStatus; review_reason: string | null; kind: Glaze["kind"];
  layers: Glaze["layers"]; clay_body: string; extra_clays?: string[] | null; cone: Glaze["cone"]; atmosphere: Glaze["atmosphere"]; modifiers: Modifier[]; colors: ColorName[];
  notes: string; photo_url: string | null; palette: Glaze["palette"]; seed_votes: number; created_at: string; edited_at?: string | null;
  votes?: { count: number }[]; reports?: { count: number }[];
};
export const fromRow = (r: Row): Glaze => ({
  id: r.id, title: r.title, author: r.author, authorId: r.author_id, status: r.status, reviewReason: r.review_reason, kind: r.kind,
  layers: r.layers, clays: [r.clay_body, ...(r.extra_clays ?? [])], cone: r.cone, atmosphere: r.atmosphere, modifiers: r.modifiers, colors: r.colors,
  notes: r.notes, photoUrl: r.photo_url, palette: r.palette, votes: r.seed_votes + (r.votes?.[0]?.count ?? 0),
  reports: r.reports?.[0]?.count ?? 0, createdAt: r.created_at, editedAt: r.edited_at ?? null,
});
/** The first clay keeps its own column; any others mixed with it go in extra_clays. */
const clayColumns = ([first, ...rest]: string[]) => ({ clay_body: first, extra_clays: rest });
export const toRow = (g: Glaze) => ({
  id: g.id, title: g.title, author: g.author, author_id: g.authorId, status: g.status, review_reason: g.reviewReason, kind: g.kind,
  layers: g.layers, ...clayColumns(g.clays), cone: g.cone, atmosphere: g.atmosphere, modifiers: g.modifiers, colors: g.colors,
  notes: g.notes, photo_url: g.photoUrl, palette: g.palette, seed_votes: g.votes, created_at: g.createdAt,
});

const BUCKET = "glaze-photos";
/** The photo's path in our bucket, or null for photos hosted elsewhere (such as public/glazes). */
export function bucketPath(photoUrl: string | null, supabaseBase: string): string | null {
  const prefix = `${supabaseBase.replace(/\/$/, "")}/storage/v1/object/public/${BUCKET}/`;
  return photoUrl?.startsWith(prefix) ? decodeURIComponent(photoUrl.slice(prefix.length)) : null;
}

/** Supabase (Postgres + Storage). Server-only: uses the service role key. */
class SupabaseStore implements GlazeStore {
  constructor(private db: SupabaseClient) {}
  private sel = "*, votes(count), reports(count)";
  private rows = (data: unknown) => (data as Row[]).map(fromRow);

  async listPublished() {
    const { data, error } = await this.db.from("glazes").select(this.sel).eq("status", "published").order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    return this.rows(data);
  }
  async listForReview() {
    const { data, error } = await this.db.from("glazes").select(this.sel).in("status", ["pending", "hidden"]).order("created_at").limit(200);
    if (error) throw error;
    return this.rows(data);
  }
  async listByAuthor(authorId: string) {
    const { data, error } = await this.db.from("glazes").select(this.sel).eq("author_id", authorId).order("created_at", { ascending: false });
    if (error) throw error;
    return this.rows(data);
  }
  async get(id: string) {
    const { data, error } = await this.db.from("glazes").select(this.sel).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as unknown as Row) : null;
  }
  async create(input: NewGlaze, photo: File, author: Author, status: GlazeStatus, reviewReason: string | null) {
    const id = crypto.randomUUID();
    const path = `${author.id}/${id}.${photo.type.split("/")[1] ?? "jpg"}`;
    const up = await this.db.storage.from(BUCKET).upload(path, photo, { contentType: photo.type });
    if (up.error) throw up.error;
    const photoUrl = this.db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    const g = fromInput(id, input, author, photoUrl, status, reviewReason);
    const { error } = await this.db.from("glazes").insert(toRow(g));
    if (error) throw error;
    return g;
  }
  async update(before: Glaze, input: NewGlaze, review: Pick<Glaze, "status" | "reviewReason">) {
    const e = editedFields(before, input, review);
    const { data, error } = await this.db.from("glazes").update({
      title: e.title, kind: e.kind, layers: e.layers, ...clayColumns(e.clays), cone: e.cone, atmosphere: e.atmosphere, modifiers: e.modifiers,
      colors: e.colors, notes: e.notes, palette: e.palette, status: e.status, review_reason: e.reviewReason, edited_at: e.editedAt,
    }).eq("id", before.id).eq("status", before.status).select("id");
    if (error) throw error;
    return data.length ? { ...before, ...e } : null;
  }
  async remove(glaze: Glaze) {
    // Votes and reports go with the row (on delete cascade).
    const { error } = await this.db.from("glazes").delete().eq("id", glaze.id);
    if (error) throw error;
    const path = bucketPath(glaze.photoUrl, supabaseUrl());
    if (!path) return;
    const del = await this.db.storage.from(BUCKET).remove([path]);
    if (del.error) console.error(`Post ${glaze.id} was deleted but its photo ${path} was not:`, del.error.message);
  }
  async setStatus(id: string, status: GlazeStatus) {
    const patch = status === "published" ? { status, review_reason: null } : { status };
    const { error } = await this.db.from("glazes").update(patch).eq("id", id);
    if (error) throw error;
    if (status === "published") await this.db.from("reports").delete().eq("glaze_id", id);
  }
  async approvedCount(authorId: string) {
    const { count, error } = await this.db.from("glazes").select("id", { count: "exact", head: true }).eq("author_id", authorId).eq("status", "published");
    if (error) throw error;
    return count ?? 0;
  }
  async toggleVote(glazeId: string, userId: string) {
    const del = await this.db.from("votes").delete().eq("glaze_id", glazeId).eq("voter_id", userId).select("glaze_id");
    if (del.error) throw del.error;
    const voted = !del.data?.length;
    if (voted) { const ins = await this.db.from("votes").insert({ glaze_id: glazeId, voter_id: userId }); if (ins.error) throw ins.error; }
    return { votes: (await this.get(glazeId))?.votes ?? 0, voted };
  }
  async votedBy(userId: string) {
    const { data, error } = await this.db.from("votes").select("glaze_id").eq("voter_id", userId);
    if (error) throw error;
    return (data ?? []).map((r: { glaze_id: string }) => r.glaze_id);
  }
  async report(glazeId: string, userId: string, reason: string) {
    const ins = await this.db.from("reports").upsert({ glaze_id: glazeId, reporter_id: userId, reason }, { onConflict: "glaze_id,reporter_id", ignoreDuplicates: true }).select("glaze_id");
    if (ins.error) throw ins.error;
    const alreadyReported = !ins.data?.length;
    const { data, error } = await this.db.from("reports").select("reason").eq("glaze_id", glazeId);
    if (error) throw error;
    const g = await this.get(glazeId);
    const reports = data?.length ?? 0;
    const status = statusAfterReport(g!.status, reports);
    if (status !== g!.status) {
      const reasons = [...new Set((data ?? []).map((r: { reason: string }) => r.reason))].join(", ");
      const up = await this.db.from("glazes").update({ status, review_reason: `Reported by ${reports} members: ${reasons}` }).eq("id", glazeId);
      if (up.error) throw up.error;
    }
    return { reports, status, alreadyReported };
  }
  async reportedBy(userId: string) {
    const { data, error } = await this.db.from("reports").select("glaze_id").eq("reporter_id", userId);
    if (error) throw error;
    return (data ?? []).map((r: { glaze_id: string }) => r.glaze_id);
  }
}

let store: GlazeStore | undefined;
export function getStore(): GlazeStore {
  store ??= supabaseReady() ? new SupabaseStore(createClient(supabaseUrl(), supabaseServiceKey(), { auth: { persistSession: false } })) : new MemoryStore();
  return store;
}
export const usingSampleData = () => !supabaseReady();
