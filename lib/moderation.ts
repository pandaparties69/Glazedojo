import { isListedClay, isListedGlaze } from "./catalog";
import type { GlazeStatus, Layer } from "./types";

/** A member's first N posts wait for an admin. After that they publish straight away. */
export const REVIEW_FIRST_POSTS = Number(process.env.REVIEW_FIRST_POSTS ?? 2);
/** Reports from this many different members hide a post until an admin looks at it. */
export const REPORTS_TO_HIDE = Number(process.env.REPORTS_TO_HIDE ?? 3);

export function reviewReasons(input: { layers: Layer[]; clayBody: string; approvedPosts: number }, firstPosts = REVIEW_FIRST_POSTS): string[] {
  const reasons: string[] = [];
  if (input.approvedPosts < firstPosts) reasons.push(`New member (${input.approvedPosts} of ${firstPosts} posts approved)`);
  const offList = input.layers.filter((l) => !isListedGlaze(l.brand, l.name));
  if (offList.length) reasons.push(`Glaze not on the list: ${offList.map((l) => `${l.brand} ${l.name}`).join(", ")}`);
  if (!isListedClay(input.clayBody)) reasons.push(`Clay body not on the list: ${input.clayBody}`);
  return reasons;
}

export function statusAfterReport(status: GlazeStatus, reports: number, threshold = REPORTS_TO_HIDE): GlazeStatus {
  return status === "published" && reports >= threshold ? "hidden" : status;
}

export type AdminAction = "approve" | "reject";
/** Approve publishes a pending or hidden post (and clears its reports); reject removes it from view. */
export function statusAfterAdmin(action: AdminAction): GlazeStatus {
  return action === "approve" ? "published" : "rejected";
}
