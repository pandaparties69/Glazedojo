import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { seedGlazes } from "./seed";
import type { ColorName, Glaze, Modifier } from "./types";
import type { NewGlaze } from "./validate";

export interface GlazeStore {
  list(): Promise<Glaze[]>;
  get(id: string): Promise<Glaze | null>;
  create(input: NewGlaze, photo: File | null): Promise<Glaze>;
  /** Toggles one voter's upvote and returns the new total and whether it is now on. */
  toggleVote(glazeId: string, voterId: string): Promise<{ votes: number; voted: boolean }>;
  votedBy(voterId: string): Promise<string[]>;
}

const fromInput = (id: string, input: NewGlaze, photoUrl: string | null): Glaze => ({
  id,
  title: input.title,
  author: input.author,
  kind: input.kind,
  layers: input.layers,
  clayBody: input.clayBody,
  cone: input.cone,
  atmosphere: input.atmosphere,
  modifiers: input.modifiers as Modifier[],
  colors: input.colors as ColorName[],
  notes: input.notes,
  photoUrl,
  palette: { base: input.baseColor, top: input.topColor, clay: "#e7dccb", speckle: input.modifiers.includes("speckle"), crackle: input.modifiers.includes("crackle"), drip: input.modifiers.includes("runny") ? 50 : 30 },
  votes: 0,
  createdAt: new Date().toISOString(),
});

/** In-memory store with the sample glazes. Used when Supabase is not configured; resets on restart. */
class MemoryStore implements GlazeStore {
  private glazes = seedGlazes();
  private votes = new Map<string, Set<string>>(); // glazeId -> voterIds

  async list() { return this.glazes.map((g) => ({ ...g, votes: g.votes + (this.votes.get(g.id)?.size ?? 0) })); }
  async get(id: string) { return (await this.list()).find((g) => g.id === id) ?? null; }
  async create(input: NewGlaze, photo: File | null) {
    let photoUrl: string | null = null;
    if (photo) photoUrl = `data:${photo.type};base64,${Buffer.from(await photo.arrayBuffer()).toString("base64")}`;
    const g = fromInput(crypto.randomUUID(), input, photoUrl);
    this.glazes.unshift(g);
    return g;
  }
  async toggleVote(glazeId: string, voterId: string) {
    const set = this.votes.get(glazeId) ?? new Set<string>();
    this.votes.set(glazeId, set);
    const voted = !set.has(voterId);
    voted ? set.add(voterId) : set.delete(voterId);
    const g = await this.get(glazeId);
    return { votes: g?.votes ?? 0, voted };
  }
  async votedBy(voterId: string) { return [...this.votes].filter(([, s]) => s.has(voterId)).map(([id]) => id); }
}

type Row = {
  id: string; title: string; author: string; kind: Glaze["kind"]; layers: Glaze["layers"]; clay_body: string; cone: Glaze["cone"];
  atmosphere: Glaze["atmosphere"]; modifiers: Modifier[]; colors: ColorName[]; notes: string; photo_url: string | null;
  palette: Glaze["palette"]; seed_votes: number; created_at: string; votes?: { count: number }[];
};
const fromRow = (r: Row): Glaze => ({
  id: r.id, title: r.title, author: r.author, kind: r.kind, layers: r.layers, clayBody: r.clay_body, cone: r.cone, atmosphere: r.atmosphere,
  modifiers: r.modifiers, colors: r.colors, notes: r.notes, photoUrl: r.photo_url, palette: r.palette,
  votes: r.seed_votes + (r.votes?.[0]?.count ?? 0), createdAt: r.created_at,
});
export const toRow = (g: Glaze) => ({
  id: g.id, title: g.title, author: g.author, kind: g.kind, layers: g.layers, clay_body: g.clayBody, cone: g.cone, atmosphere: g.atmosphere,
  modifiers: g.modifiers, colors: g.colors, notes: g.notes, photo_url: g.photoUrl, palette: g.palette, seed_votes: g.votes, created_at: g.createdAt,
});

/** Supabase (Postgres + Storage). Server-only: uses the service role key. */
class SupabaseStore implements GlazeStore {
  constructor(private db: SupabaseClient) {}
  private select = "*, votes(count)";

  async list() {
    const { data, error } = await this.db.from("glazes").select(this.select).order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    return (data as unknown as Row[]).map(fromRow);
  }
  async get(id: string) {
    const { data, error } = await this.db.from("glazes").select(this.select).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as unknown as Row) : null;
  }
  async create(input: NewGlaze, photo: File | null) {
    const id = crypto.randomUUID();
    let photoUrl: string | null = null;
    if (photo) {
      const ext = photo.type.split("/")[1] ?? "jpg";
      const path = `${id}.${ext}`;
      const up = await this.db.storage.from("glaze-photos").upload(path, photo, { contentType: photo.type });
      if (up.error) throw up.error;
      photoUrl = this.db.storage.from("glaze-photos").getPublicUrl(path).data.publicUrl;
    }
    const g = fromInput(id, input, photoUrl);
    const { error } = await this.db.from("glazes").insert(toRow(g));
    if (error) throw error;
    return g;
  }
  async toggleVote(glazeId: string, voterId: string) {
    const del = await this.db.from("votes").delete().eq("glaze_id", glazeId).eq("voter_id", voterId).select("glaze_id");
    if (del.error) throw del.error;
    const voted = !del.data?.length;
    if (voted) {
      const ins = await this.db.from("votes").insert({ glaze_id: glazeId, voter_id: voterId });
      if (ins.error) throw ins.error;
    }
    const g = await this.get(glazeId);
    return { votes: g?.votes ?? 0, voted };
  }
  async votedBy(voterId: string) {
    const { data, error } = await this.db.from("votes").select("glaze_id").eq("voter_id", voterId);
    if (error) throw error;
    return (data ?? []).map((r: { glaze_id: string }) => r.glaze_id);
  }
}

let store: GlazeStore | undefined;
export function getStore(): GlazeStore {
  if (store) return store;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url && key ? new SupabaseStore(createClient(url, key, { auth: { persistSession: false } })) : new MemoryStore();
  return store;
}
export const usingSampleData = () => !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
