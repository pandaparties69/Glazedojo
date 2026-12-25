/**
 * The lists the share form picks from. Picking from a list keeps names consistent, which makes
 * filters and search work, and it is a cheap filter against junk posts. Anything off-list goes to review.
 * Extend these as the community asks for more.
 */
export const GLAZE_CATALOG: Record<string, string[]> = {
  AMACO: [
    "PC Flux", "PC-12 Old Copper", "PC-15 Satin Oribe", "PC-20 Blue Rutile", "PC-21 Arctic Blue", "PC-23 Indigo Float",
    "PC-25 Textured Turquoise", "PC-27 Tourmaline", "PC-28 Frosted Melon", "PC-29 Deep Olive Speckle", "PC-30 Temmoku",
    "PC-31 Oatmeal", "PC-33 Iron Lustre", "PC-36 Ironstone", "PC-42 Seaweed", "PC-55 Chun Plum", "PC-57 Smokey Merlot", "PC-59 Cosmic Tea Dust",
    "CR-18 Speckled Flux Crawl",
  ],
  Coyote: ["Oribe", "Really Red", "Shino"],
  Duncan: ["Crackle White"],
  Mayco: ["Stoneware Birch", "Stoneware Sand & Sea"],
};

/** Studio recipes are free text by nature, so they are allowed without review once a member is trusted. */
export const RECIPE_BRAND = "Studio recipe";

export const CLAY_BODIES = [
  "B-Mix 5", "Dark brown stoneware", "Porcelain", "Red stoneware", "Speckled buff", "White earthenware", "White stoneware",
];

export const OTHER = "__other__";

export function isListedGlaze(brand: string, name: string): boolean {
  if (brand === RECIPE_BRAND) return name.trim().length > 0;
  return GLAZE_CATALOG[brand]?.includes(name) ?? false;
}
export const isListedClay = (clay: string) => CLAY_BODIES.includes(clay);
