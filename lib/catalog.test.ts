import { describe, expect, it } from "vitest";
import { GLAZE_CATALOG, GLAZE_LINES, RECIPE_BRAND, isListedGlaze } from "./catalog";
import { seedGlazes } from "./seed";

describe("glaze catalog", () => {
  it("lists each glaze once per brand, and each AMACO code once", () => {
    for (const names of Object.values(GLAZE_CATALOG)) expect(new Set(names).size).toBe(names.length);
    const codes = GLAZE_CATALOG.AMACO.map((n) => n.split(" ")[0]);
    expect(new Set(codes).size).toBe(codes.length);
  });
  it("gives every AMACO glaze the code of the line it sits under", () => {
    for (const [line, names] of Object.entries(GLAZE_LINES.AMACO)) {
      const prefix = /\((\w+)\)$/.exec(line)![1];
      for (const n of names) expect(n).toMatch(new RegExp(`^${prefix}-\\d+ \\S`));
    }
  });
  it("covers the glazes the sample posts use", () => {
    const off = seedGlazes().flatMap((g) => g.layers).filter((l) => l.brand !== RECIPE_BRAND && !isListedGlaze(l.brand, l.name));
    expect(off).toEqual([]);
  });
});
