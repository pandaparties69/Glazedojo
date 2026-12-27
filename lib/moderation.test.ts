import { describe, expect, it } from "vitest";
import { canDelete, canEdit, reviewAfterEdit, reviewReasons, statusAfterReport } from "./moderation";
import { seedGlazes } from "./seed";

const listed = { layers: [{ brand: "AMACO", name: "PC-20 Blue Rutile", coats: 2 }], clays: ["B-Mix 5"] };

describe("review", () => {
  it("holds a new member's first posts", () => {
    expect(reviewReasons({ ...listed, approvedPosts: 0 }, 2)).toEqual(["New member (0 of 2 posts approved)"]);
    expect(reviewReasons({ ...listed, approvedPosts: 2 }, 2)).toEqual([]);
  });
  it("holds off-list glazes and clay even for trusted members", () => {
    const r = reviewReasons({ layers: [{ brand: "Spectrum", name: "Mystery Blue", coats: 2 }], clays: ["Backyard clay"], approvedPosts: 5 }, 2);
    expect(r).toHaveLength(2);
    expect(r[0]).toContain("Spectrum Mystery Blue");
  });
  it("names only the off-list clays in a mix", () => {
    expect(reviewReasons({ ...listed, clays: ["Porcelain", "Backyard clay"], approvedPosts: 5 }, 2)).toEqual(["Clay body not on the list: Backyard clay"]);
  });
  it("lets studio recipes through by name", () => {
    expect(reviewReasons({ layers: [{ brand: "Studio recipe", name: "My celadon", coats: 2 }], clays: ["Porcelain"], approvedPosts: 3 }, 2)).toEqual([]);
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

describe("editing", () => {
  const post = { ...seedGlazes()[0], ...listed, authorId: "me", status: "published" as const, reviewReason: null };
  const offList = { ...listed, layers: [...listed.layers, { brand: "Spectrum", name: "Mystery Blue", coats: 1 }] };
  const member = { isAdmin: false, approvedPosts: 5 };

  it("keeps a published post up when the edit stays on the lists, even for new members", () => {
    expect(reviewAfterEdit(post, { ...listed, clays: ["Porcelain"] }, { isAdmin: false, approvedPosts: 1 }).status).toBe("published");
  });
  it("sends a published post back when an edit adds an off-list glaze or clay", () => {
    expect(reviewAfterEdit(post, offList, member)).toEqual({ status: "pending", reviewReason: "Edited after it was published. Glaze not on the list: Spectrum Mystery Blue" });
    expect(reviewAfterEdit(post, { ...listed, clays: ["Backyard clay"] }, member).status).toBe("pending");
  });
  it("doesn't review off-list glazes again once they were approved", () => {
    expect(reviewAfterEdit({ ...post, ...offList }, { ...offList, layers: offList.layers.map((l) => ({ ...l, coats: 3 })) }, member).status).toBe("published");
  });
  it("reviews a mixed-in clay only when it is new and off-list", () => {
    const mixed = { ...listed, clays: ["B-Mix 5", "Backyard clay"] };
    expect(reviewAfterEdit(post, { ...listed, clays: ["B-Mix 5", "Porcelain"] }, member).status).toBe("published");
    expect(reviewAfterEdit(post, mixed, member).status).toBe("pending");
    expect(reviewAfterEdit({ ...post, ...mixed }, { ...mixed, clays: ["Backyard clay", "Porcelain"] }, member).status).toBe("published");
  });
  it("lets admins add off-list glazes directly", () => {
    expect(reviewAfterEdit(post, offList, { ...member, isAdmin: true }).status).toBe("published");
  });
  it("never publishes a post that is waiting, hidden or turned down", () => {
    for (const status of ["pending", "hidden", "rejected"] as const) {
      for (const isAdmin of [true, false]) expect(reviewAfterEdit({ ...post, status }, listed, { ...member, isAdmin }).status).toBe(status);
    }
  });
  it("limits editing and deleting to the author and admins", () => {
    expect(canEdit({ id: "me", isAdmin: false }, post)).toBe(true);
    expect(canEdit({ id: "me", isAdmin: false }, { ...post, status: "rejected" })).toBe(false);
    expect(canDelete({ id: "me", isAdmin: false }, { ...post, status: "rejected" })).toBe(true);
    for (const can of [canEdit, canDelete]) {
      expect(can({ id: "other", isAdmin: false }, post)).toBe(false);
      expect(can({ id: "other", isAdmin: true }, post)).toBe(true);
      expect(can(null, { ...post, authorId: null })).toBe(false);
    }
  });
});
