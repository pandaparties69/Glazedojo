/**
 * AMACO's cone 5/6 lines, checked against retailer listings in December 2026. A few Potter's Choice glazes
 * are discontinued (such as PC-35, PC-39 and PC-60) but stay listed because people still have jars of them.
 */
const AMACO_LINES: Record<string, string[]> = {
  "Potter's Choice (PC)": [
    "PC-1 Saturation Metallic", "PC-2 Saturation Gold", "PC-4 Palladium", "PC-9 Vintage Gold", "PC-10 June Bug",
    "PC-11 Blue Spark", "PC-12 Blue Midnight", "PC-13 Serpentine Green", "PC-14 Lapis Flow", "PC-15 Satin Oribe",
    "PC-16 Purple Crystal", "PC-17 Honey Flux", "PC-18 Tuscan Blue", "PC-19 Moon River", "PC-20 Blue Rutile",
    "PC-21 Arctic Blue", "PC-22 Blue Stone", "PC-23 Indigo Float", "PC-24 Sapphire Float", "PC-25 Textured Turquoise",
    "PC-26 Blue Lagoon", "PC-27 Tourmaline", "PC-28 Frosted Turquoise", "PC-29 Deep Olive Speckle", "PC-30 Temmoku",
    "PC-31 Oatmeal", "PC-32 Albany Slip Brown", "PC-33 Iron Lustre", "PC-34 Light Sepia", "PC-35 Oil Spot",
    "PC-36 Ironstone", "PC-37 Smoked Sienna", "PC-38 Iron Yellow", "PC-39 Umber Float", "PC-40 True Celadon",
    "PC-41 Vert Lustre", "PC-42 Seaweed", "PC-43 Toasted Sage", "PC-44 Sage", "PC-45 Dark Green",
    "PC-46 Lustrous Jade", "PC-47 Emerald Falls", "PC-48 Art Deco Green", "PC-49 Frosted Melon", "PC-50 Shino",
    "PC-52 Deep Sienna Speckle", "PC-53 Ancient Jasper", "PC-55 Chun Plum", "PC-56 Ancient Copper",
    "PC-57 Smokey Merlot", "PC-59 Deep Firebrick", "PC-60 Salt Buff", "PC-61 Textured Amber",
    "PC-62 Textured Amber Brown", "PC-63 Cosmic Tea Dust", "PC-64 Aventurine", "PC-65 Black Aventurine",
    "PC-66 Cosmic Oil Spot", "PC-67 River Rock", "PC-68 Golden Honey", "PC-69 Cosmic Gold Dust", "PC-70 Copper Red",
    "PC-71 Flambé", "PC-72 Fire & Ice",
  ],
  "Potter's Choice Flux (PCF)": [
    "PCF-3 Midnight Run", "PCF-16 Aurora Breeze", "PCF-18 Honeydew", "PCF-19 Cirrus Flow", "PCF-21 Ocean Drift",
    "PCF-33 Mystic Tide", "PCF-36 Rose Mist", "PCF-54 Flux Blossom", "PCF-60 Sunbeam", "PCF-63 Sun Shower",
    "PCF-74 River Birch", "PCF-75 Moss Mist",
  ],
  "Celadon (C)": [
    "C-1 Obsidian", "C-3 Smoke", "C-5 Charcoal", "C-10 Snow", "C-11 Mixing Clear", "C-19 Glacier", "C-20 Cobalt",
    "C-21 Sky", "C-22 Fog", "C-23 Ice", "C-24 Succulent", "C-25 Downpour", "C-26 Lagoon", "C-27 Storm",
    "C-29 Deep Sea", "C-32 Ochre", "C-33 Sandalwood", "C-36 Iron", "C-40 Aqua", "C-41 Pear", "C-42 Saguaro",
    "C-43 Wasabi", "C-47 Jade", "C-49 Rainforest", "C-50 Cherry Blossom", "C-52 Red Rock", "C-53 Weeping Plum",
    "C-54 Snapdragon", "C-55 Poppy", "C-56 Lavender", "C-57 Mulberry", "C-60 Marigold", "C-65 Tangelo",
  ],
  "Crawls (CR)": [
    "CR-1 Black", "CR-12 Speckled White", "CR-17 Flux Crawl", "CR-18 Speckled Flux Crawl", "CR-20 Dark Blue",
    "CR-22 Speckled Teal", "CR-41 Lime", "CR-51 Speckled Pink", "CR-54 Purple", "CR-58 Red", "CR-61 Speckled Yellow",
  ],
  "Phase Glaze (PG)": [
    "PG-24 Night Rain", "PG-42 Teal Drift", "PG-54 Lunar Pink", "PG-55 Floating Lavender",
  ],
  "Cosmos (CO)": [
    "CO-3 Event Horizon", "CO-5 Dark Matter", "CO-6 Supernova", "CO-7 Solar Flare", "CO-8 Dark Star",
    "CO-13 Mars Crystal", "CO-14 Solar Rainbow", "CO-21 Galactic Glacier", "CO-24 Blue Starlight",
  ],
  "Kiln Ice (KI)": [
    "KI-11 Snow Drift", "KI-18 Arctic Blush", "KI-21 Winter Glass", "KI-27 Glacial Lake", "KI-46 Frozen Fern",
    "KI-68 Honey Crystal",
  ],
  "Pearlescent (P)": [
    "P-1 Black Pearl", "P-10 Opal Mist", "P-20 Aqua Shimmer", "P-30 Umber Glow", "P-40 Limelight",
    "P-50 Pink Calcite", "P-60 Sun Pearl", "P-65 Sienna Frost",
  ],
  "Shino (SH)": [
    "SH-11 Chai Gloss", "SH-12 Chai Matte", "SH-21 Acai Gloss", "SH-22 Acai Matte", "SH-31 Cacao Gloss",
    "SH-32 Cacao Matte", "SH-41 Oolong Gloss", "SH-42 Oolong Matte", "SH-45 Matcha Gloss", "SH-46 Matcha Matte",
    "SH-51 Hibiscus Gloss", "SH-52 Hibiscus Matte",
  ],
  "Satin Matte (SM)": [
    "SM-1 Black", "SM-2 Stone", "SM-3 Marble", "SM-10 Clear", "SM-11 White", "SM-20 Light Blue", "SM-21 Dark Blue",
    "SM-24 Seafoam", "SM-27 Teal", "SM-29 Blue Green", "SM-42 Mint", "SM-44 Chartreuse", "SM-46 Moss", "SM-51 Red",
    "SM-53 Cayenne", "SM-60 Goldenrod", "SM-63 Yellow", "SM-68 Orange",
  ],
  "High Fire (HF)": [
    "HF-1 Black", "HF-9 Zinc-Free Clear", "HF-10 Clear", "HF-11 White", "HF-26 Turquoise", "HF-55 Coral Gloss",
    "HF-56 Red Gloss", "HF-125 Turquoise", "HF-127 China Blue", "HF-129 Baby Blue", "HF-142 Chartreuse",
    "HF-161 Bright Yellow", "HF-165 Scarlet Red", "HF-166 Orangerie", "HF-167 Clementine", "HF-170 Lilac",
    "HF-171 Amethyst",
  ],
  "Dipping & Layering (DL)": [
    "DL-1 Ebony", "DL-10 Gloss Clear", "DL-11 Enamel White", "DL-12 Midnight Blue", "DL-20 Floating Blue",
    "DL-23 Ultramarine", "DL-25 Coastline", "DL-27 Storm Cloud", "DL-33 Low Tide", "DL-42 River Moss",
    "DL-57 Mulberry Mist", "DL-59 Brick Red", "DL-60 Honeycomb", "DL-63 Stardust", "DL-70 Oxblood",
  ],
};

/**
 * The lists the share form picks from. Picking from a list keeps names consistent, which makes
 * filters and search work, and it is a cheap filter against junk posts. Anything off-list goes to review.
 * Extend these as the community asks for more.
 */
export const GLAZE_CATALOG: Record<string, string[]> = {
  AMACO: Object.values(AMACO_LINES).flat(),
  Coyote: ["Oribe", "Really Red", "Shino"],
  Duncan: ["Crackle White"],
  Mayco: ["Stoneware Birch", "Stoneware Sand & Sea"],
};

/** Studio recipes are free text by nature, so they are allowed without review once a member is trusted. */
export const RECIPE_BRAND = "Studio recipe";

export const CLAY_BODIES = [
  "B-Mix 5", "Dark brown stoneware", "Porcelain", "Red stoneware", "Speckled buff", "White earthenware", "White stoneware",
];

/** Brands with enough glazes that the picker groups them by product line. */
export const GLAZE_LINES: Record<string, Record<string, string[]>> = { AMACO: AMACO_LINES };

export const OTHER = "__other__";

export function isListedGlaze(brand: string, name: string): boolean {
  if (brand === RECIPE_BRAND) return name.trim().length > 0;
  return GLAZE_CATALOG[brand]?.includes(name) ?? false;
}
export const isListedClay = (clay: string) => CLAY_BODIES.includes(clay);
