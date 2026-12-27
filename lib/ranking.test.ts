import { describe, expect, it } from "vitest";
import { facetCounts, filterGlazes, risingScore, sortGlazes } from "./ranking";
import { seedGlazes } from "./seed";

const NOW = Date.parse("2026-12-15T12:00:00Z");
const all = seedGlazes(NOW);

describe("sorting", () => {
  it("popular puts the most votes first", () => {
    const s = sortGlazes(all, "popular", NOW);
    expect(s[0].id).toBe("g1");
    for (let i = 1; i < s.length; i++) expect(s[i - 1].votes).toBeGreaterThanOrEqual(s[i].votes);
  });
  it("new puts the most recent first", () => {
    expect(sortGlazes(all, "new", NOW)[0].id).toBe("g18");
  });
  it("rising favours a young post over an old one with more votes", () => {
    const young = risingScore(60, new Date(NOW - 2 * 3600e3).toISOString(), NOW);
    const old = risingScore(400, new Date(NOW - 200 * 3600e3).toISOString(), NOW);
    expect(young).toBeGreaterThan(old);
  });
});

describe("filtering and search", () => {
  it("ORs values within a facet and ANDs across facets", () => {
    const r = filterGlazes(all, "", { cone: ["10"], color: ["black", "green"] });
    expect(r.map((g) => g.id).sort()).toEqual(["g15", "g16"]);
    expect(filterGlazes(all, "", { cone: ["10"], modifier: ["crackle"] }).map((g) => g.id)).toEqual(["g15"]);
  });
  it("matches every search word across names, brands and notes", () => {
    expect(filterGlazes(all, "blue rutile porcelain", {}).map((g) => g.id)).toEqual(["g18"]);
    expect(filterGlazes(all, "coyote", {}).length).toBe(2);
  });
  it("filters on a specific glaze by brand and name", () => {
    const r = filterGlazes(all, "", { glaze: ["AMACO PCF-21 Ocean Drift"] });
    expect(r.map((g) => g.id).sort()).toEqual(["g18", "g2"]);
  });
  it("finds and counts a mixed-clay post under each of its clays", () => {
    const mixed = [{ ...all[0], clays: ["Porcelain", "Red stoneware"] }];
    for (const clay of mixed[0].clays) expect(filterGlazes(mixed, "", { clay: [clay] })).toHaveLength(1);
    expect(filterGlazes(mixed, "", { clay: ["B-Mix 5"] })).toHaveLength(0);
    expect(filterGlazes(mixed, "porcelain red", {})).toHaveLength(1);
    expect(facetCounts(mixed, "", {}).clay).toEqual([["Porcelain", 1], ["Red stoneware", 1]]);
  });
  it("counts facet options ignoring that facet's own selection", () => {
    const c = facetCounts(all, "", { cone: ["10"] });
    expect(Object.fromEntries(c.cone)).toEqual({ "06": 1, "6": 17, "10": 2 } as Record<string, number>);
    expect(Object.fromEntries(c.clay)["Porcelain"]).toBe(1);
  });
});
