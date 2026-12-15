import type { FacetKey, Filters, SortMode } from "./types";

export const FACET_KEYS: FacetKey[] = ["clay", "brand", "glaze", "color", "cone", "modifier", "atmosphere"];
export type FeedState = { sort: SortMode; query: string; filters: Filters };

/** Feed state lives in the URL (?sort=rising&q=blue&cone=6&cone=10) so searches can be bookmarked and shared. */
export function parseFeedState(sp: Record<string, string | string[] | undefined>): FeedState {
  const all = (k: string) => { const v = sp[k]; return v === undefined ? [] : Array.isArray(v) ? v : [v]; };
  const sort = all("sort")[0];
  const filters: Filters = {};
  for (const k of FACET_KEYS) { const v = all(k).slice(0, 20); if (v.length) filters[k] = v; }
  return { sort: sort === "rising" || sort === "new" ? sort : "popular", query: (all("q")[0] ?? "").slice(0, 100), filters };
}

export function feedStateToSearch({ sort, query, filters }: FeedState): string {
  const p = new URLSearchParams();
  if (sort !== "popular") p.set("sort", sort);
  if (query) p.set("q", query);
  for (const k of FACET_KEYS) for (const v of filters[k] ?? []) p.append(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}
