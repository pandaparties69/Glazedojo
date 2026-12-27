import { describe, expect, it } from "vitest";
import { seedGlazes } from "./seed";
import { fromRow, toRow } from "./store";

describe("clays in the database", () => {
  const [glaze] = seedGlazes();
  it("keeps the first clay in clay_body and the rest in extra_clays", () => {
    const row = toRow({ ...glaze, clays: ["Porcelain", "Red stoneware"] });
    expect(row).toMatchObject({ clay_body: "Porcelain", extra_clays: ["Red stoneware"] });
    expect(fromRow({ ...row, edited_at: null }).clays).toEqual(["Porcelain", "Red stoneware"]);
  });
  it("reads posts saved before mixed clays existed", () => {
    const { extra_clays: _, ...old } = toRow(glaze);
    expect(fromRow(old).clays).toEqual(glaze.clays);
  });
});
