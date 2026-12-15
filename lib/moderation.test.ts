import { describe, expect, it } from "vitest";
import { reviewReasons, statusAfterReport } from "./moderation";

const listed = { layers: [{ brand: "AMACO", name: "PC-20 Blue Rutile", coats: 2 }], clayBody: "B-Mix 5" };

describe("review", () => {
  it("holds a new member's first posts", () => {
    expect(reviewReasons({ ...listed, approvedPosts: 0 }, 2)).toEqual(["New member (0 of 2 posts approved)"]);
    expect(reviewReasons({ ...listed, approvedPosts: 2 }, 2)).toEqual([]);
  });
  it("holds off-list glazes and clay even for trusted members", () => {
    const r = reviewReasons({ layers: [{ brand: "Spectrum", name: "Mystery Blue", coats: 2 }], clayBody: "Backyard clay", approvedPosts: 5 }, 2);
    expect(r).toHaveLength(2);
    expect(r[0]).toContain("Spectrum Mystery Blue");
  });
  it("lets studio recipes through by name", () => {
    expect(reviewReasons({ layers: [{ brand: "Studio recipe", name: "My celadon", coats: 2 }], clayBody: "Porcelain", approvedPosts: 3 }, 2)).toEqual([]);
  });
});

describe("reports", () => {
  it("hides a published post once enough members report it", () => {
    expect(statusAfterReport("published", 2, 3)).toBe("published");
    expect(statusAfterReport("published", 3, 3)).toBe("hidden");
  });
  it("leaves posts already in review alone", () => {
    expect(statusAfterReport("pending", 5, 3)).toBe("pending");
  });
});
