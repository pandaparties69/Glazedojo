export const CONES = ["06", "04", "5", "6", "10"] as const;
export type Cone = (typeof CONES)[number];

export const ATMOSPHERES = ["Oxidation", "Reduction"] as const;
export type Atmosphere = (typeof ATMOSPHERES)[number];

/** "PC" is AMACO's Potter's Choice line, kept as a modifier because that is how potters filter for it. */
export const MODIFIERS = ["PC", "flux", "float", "rutile", "crackle", "speckle", "crawl", "crystals", "runny", "gloss", "satin", "matte"] as const;
export type Modifier = (typeof MODIFIERS)[number];
export const MODIFIER_LABELS: Partial<Record<Modifier, string>> = { PC: "PC (AMACO Potter's Choice)" };

export const COLORS = {
  blue: "#2a5fa8", teal: "#2a9d9a", green: "#4f7f3a", brown: "#7a4a2a", black: "#1c1c1c", white: "#f4f2ec",
  red: "#b3262e", purple: "#6b3f86", yellow: "#d8b13a", gray: "#8d9396", tan: "#cdb08a", pink: "#e6a6a0",
} as const;
export type ColorName = keyof typeof COLORS;
export const COLOR_NAMES = Object.keys(COLORS) as ColorName[];

/** The most clays one post can list. */
export const MAX_CLAYS = 4;

export type Layer = { brand: string; name: string; coats: number };

/** Colours used to draw the illustrated test pot when there is no photo. */
export type Palette = { base: string; top: string; clay: string; speckle: boolean; crackle: boolean; drip: number };

/**
 * published: in the feed. pending: waiting for an admin (new member or off-list glaze).
 * hidden: pulled after enough reports, waiting for an admin. rejected: removed by an admin.
 */
export const STATUSES = ["published", "pending", "hidden", "rejected"] as const;
export type GlazeStatus = (typeof STATUSES)[number];

/** A post is either a finished piece or a test-tile combo; both use the same shape. */
export type Glaze = {
  id: string;
  title: string;
  author: string;
  authorId: string | null;
  status: GlazeStatus;
  /** Why a post is waiting for review, shown in the admin queue. */
  reviewReason: string | null;
  reports: number;
  kind: "piece" | "test tile";
  layers: Layer[];
  /** One clay, or several when they were mixed, marbled or layered in the same piece. */
  clays: string[];
  cone: Cone;
  atmosphere: Atmosphere;
  modifiers: Modifier[];
  colors: ColorName[];
  notes: string;
  photoUrl: string | null;
  palette: Palette;
  votes: number;
  createdAt: string; // ISO timestamp
  editedAt: string | null;
};

export type SortMode = "popular" | "rising" | "new";

export type FacetKey = "clay" | "brand" | "glaze" | "color" | "cone" | "modifier" | "atmosphere";
export type Filters = Partial<Record<FacetKey, string[]>>;
