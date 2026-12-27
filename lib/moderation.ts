import { isListedClay, isListedGlaze } from "./catalog";
import type { Glaze, GlazeStatus, Layer } from "./types";

/** A member's first N posts wait for an admin. After that they publish straight away. */
export const REVIEW_FIRST_POSTS = Number(process.env.REVIEW_FIRST_POSTS ?? 2);
/** Reports from this many different members hide a post until an admin looks at it. */
export const REPORTS_TO_HIDE = Number(process.env.REPORTS_TO_HIDE ?? 3);

export function reviewReasons(input: { layers: Layer[]; clays: string[]; approvedPosts: number }, firstPosts = REVIEW_FIRST_POSTS): string[] {
  const reasons: string[] = [];
  if (input.approvedPosts < firstPosts) reasons.push(`New member (${input.approvedPosts} of ${firstPosts} posts approved)`);
  return [...reasons, ...offListReasons(input)];
}

type Materials = Pick<Glaze, "layers" | "clays">;

/** Glazes and clay that aren't on the lists. With `before`, only the ones an edit adds, since the rest were already approved. */
export function offListReasons(after: Materials, before?: Materials): string[] {
  const had = (l: Layer) => before?.layers.some((b) => b.brand === l.brand && b.name === l.name);
  const reasons: string[] = [];
  const glazes = after.layers.filter((l) => !isListedGlaze(l.brand, l.name) && !had(l));
  if (glazes.length) reasons.push(`Glaze not on the list: ${glazes.map((l) => `${l.brand} ${l.name}`).join(", ")}`);
  const clays = after.clays.filter((c) => !isListedClay(c) && !before?.clays.includes(c));
  if (clays.length) reasons.push(`Clay body not on the list: ${clays.join(", ")}`);
  return reasons;
}

type Member = { id: string; isAdmin: boolean };
/** Members can edit their own posts unless an admin turned the post down. Admins can edit any post. */
export const canEdit = (user: Member | null, g: Glaze) => !!user && (user.isAdmin || (user.id === g.authorId && g.status !== "rejected"));
export const canDelete = (user: Member | null, g: Glaze) => !!user && (user.isAdmin || user.id === g.authorId);

/**
 * Where a post goes after an edit. A published post stays up unless the edit adds something off-list.
 * No edit ever publishes a post that isn't already in the feed.
 */
export function reviewAfterEdit(before: Glaze, after: Materials, opts: { isAdmin: boolean; approvedPosts: number }): Pick<Glaze, "status" | "reviewReason"> {
  if (before.status === "published" && !opts.isAdmin) {
    const added = offListReasons(after, before);
    if (added.length) return { status: "pending", reviewReason: `Edited after it was published. ${added.join(". ")}` };
  }
  if (before.status === "pending") {
    return { status: "pending", reviewReason: reviewReasons({ ...after, approvedPosts: opts.approvedPosts }).join(". ") || "Edited while waiting for review" };
  }
  return { status: before.status, reviewReason: before.reviewReason };
}

export function statusAfterReport(status: GlazeStatus, reports: number, threshold = REPORTS_TO_HIDE): GlazeStatus {
  return status === "published" && reports >= threshold ? "hidden" : status;
}

export type AdminAction = "approve" | "reject";
/** Approve publishes a pending or hidden post (and clears its reports); reject removes it from view. */
export function statusAfterAdmin(action: AdminAction): GlazeStatus {
  return action === "approve" ? "published" : "rejected";
}
