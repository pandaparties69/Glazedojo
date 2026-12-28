import { expect, it } from "vitest";
import { fitWithin, shrinkPhoto } from "./shrinkPhoto";
import { MAX_PHOTO_BYTES } from "./validate";

it("scales the longest side down, keeps the shape and never enlarges", () => {
  expect(fitWithin(6000, 4000, 3000)).toEqual({ width: 3000, height: 2000 });
  expect(fitWithin(4000, 6000, 3000)).toEqual({ width: 2000, height: 3000 });
  expect(fitWithin(800, 600, 3000)).toEqual({ width: 800, height: 600 });
});

it("leaves photos that already fit untouched", async () => {
  const photo = new File([new Uint8Array(1000)], "pot.jpg", { type: "image/jpeg" });
  expect(await shrinkPhoto(photo)).toBe(photo);
});

it("keeps the photo limit under Vercel's 4.5 MB request limit", () => {
  expect(MAX_PHOTO_BYTES).toBeLessThan(4_400_000);
});
