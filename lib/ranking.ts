import type { FacetKey, Filters, Glaze, SortMode } from "./types";

const HOUR = 3600e3;

/** Reddit-style "rising": votes discounted by age, so new posts with momentum float up. */
export function risingScore(votes: number, createdAt: string, now = Date.now()): number {
  const hours = Math.max(0, (now - Date.parse(createdAt)) / HOUR);
  return votes / Math.pow(hours + 2, 1.5);
}

export function sortGlazes(list: Glaze[], mode: SortMode, now = Date.now()): Glaze[] {
  const key =
    mode === "new" ? (g: Glaze) => Date.parse(g.createdAt)
    : mode === "rising" ? (g: Glaze) => risingScore(g.votes, g.createdAt, now)
    : (g: Glaze) => g.votes;
  return [...list].sort((a, b) => key(b) - key(a) || b.createdAt.localeCompare(a.createdAt));
}

export const FACETS: { key: FacetKey; label: string; values: (g: Glaze) => string[] }[] = [
  { key: "clay", label: "Clay body", values: (g) => [g.clayBody] },
  { key: "brand", label: "Glaze brand", values: (g) => [...new Set(g.layers.map((l) => l.brand))] },
  { key: "glaze", label: "Specific glaze", values: (g) => g.layers.map((l) => `${l.brand} ${l.name}`) },
  { key: "color", label: "Color", values: (g) => g.colors },
  { key: "cone", label: "Cone", values: (g) => [g.cone] },
  { key: "modifier", label: "Modifiers", values: (g) => g.modifiers },
  { key: "atmosphere", label: "Atmosphere", values: (g) => [g.atmosphere] },
];

export function searchText(g: Glaze): string {
  return [g.title, g.author, g.clayBody, g.notes, `cone ${g.cone}`, g.atmosphere, g.kind, ...g.layers.map((l) => `${l.brand} ${l.name}`), ...g.modifiers, ...g.colors].join(" ").toLowerCase();
}

/** Every word of the query must appear. Within a facet values are OR; across facets they are AND. */
export function matches(g: Glaze, query: string, filters: Filters, skip?: FacetKey): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length) {
    const hay = searchText(g);
    if (!words.every((w) => hay.includes(w))) return false;
  }
  for (const f of FACETS) {
    const wanted = filters[f.key];
    if (f.key === skip || !wanted?.length) continue;
    const vals = f.values(g);
    if (!wanted.some((v) => vals.includes(v))) return false;
  }
  return true;
}

export function filterGlazes(list: Glaze[], query: string, filters: Filters): Glaze[] {
  return list.filter((g) => matches(g, query, filters));
}

/** Option counts for each facet, counted as if that facet's own selection were cleared. */
export function facetCounts(list: Glaze[], query: string, filters: Filters): Record<FacetKey, [string, number][]> {
  const out = {} as Record<FacetKey, [string, number][]>;
  for (const f of FACETS) {
    const counts = new Map<string, number>();
    for (const g of list) for (const v of f.values(g)) if (!counts.has(v)) counts.set(v, 0);
    for (const g of list) if (matches(g, query, filters, f.key)) for (const v of f.values(g)) counts.set(v, (counts.get(v) ?? 0) + 1);
    const entries = [...counts.entries()];
    if (f.key === "cone") entries.sort((a, b) => coneOrder(a[0]) - coneOrder(b[0]));
    else entries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    out[f.key] = entries;
  }
  return out;
}

const coneOrder = (c: string) => ["06", "04", "5", "6", "10"].indexOf(c);
