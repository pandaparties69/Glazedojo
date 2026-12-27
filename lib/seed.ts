import type { Glaze, Layer } from "./types";

/**
 * Sample glazes for local development and demos. Potters, notes and vote counts are made up.
 * Glaze names are real commercial lines (mostly AMACO Potter's Choice) or well-known studio recipes.
 */
const A = "AMACO";
const L = (brand: string, name: string, coats: number): Layer => ({ brand, name, coats });
type Row = Omit<Glaze, "createdAt" | "photoUrl" | "kind" | "palette" | "authorId" | "status" | "reviewReason" | "reports" | "editedAt"> & { hoursAgo: number; p: [string, string, string, 0 | 1, 0 | 1, number] };

const rows: Row[] = [
  { id: "g1", title: "Blue Rutile over Arctic Blue", author: "kiln_kate", layers: [L(A, "PC-21 Arctic Blue", 3), L(A, "PC-20 Blue Rutile", 2)], clayBody: "B-Mix 5", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "rutile", "float", "gloss", "runny"], colors: ["blue", "white"], votes: 412, hoursAgo: 70, notes: "Dipped Arctic Blue for 3 seconds, brushed Blue Rutile on the top half. Pools beautifully in the throwing lines.", p: ["#2c5f95", "#cfe2ea", "#e7dccb", 0, 0, 40] },
  { id: "g2", title: "Seaweed with a flux rim", author: "mudandmoss", layers: [L(A, "PC-42 Seaweed", 3), L(A, "PCF-21 Ocean Drift", 1)], clayBody: "Speckled buff", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "flux", "runny", "gloss"], colors: ["green", "teal"], votes: 288, hoursAgo: 30, notes: "One thin coat of flux on the top inch only. Use a cookie, it moves a lot.", p: ["#2f5a3c", "#5fb3a1", "#d9c29c", 1, 0, 55] },
  { id: "g3", title: "Ancient Copper, single glaze", author: "throwdown_tess", layers: [L(A, "PC-56 Ancient Copper", 3)], clayBody: "Dark brown stoneware", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "matte"], colors: ["brown", "green"], votes: 190, hoursAgo: 140, notes: "Goes green where it is thin and coppery brown where thick. Looks great on dark clay.", p: ["#6b4a2c", "#7f8e5a", "#5a3a28", 0, 0, 18] },
  { id: "g4", title: "Temmoku and Oatmeal", author: "slipcast_sam", layers: [L(A, "PC-30 Temmoku", 3), L(A, "PC-31 Oatmeal", 2)], clayBody: "B-Mix 5", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "speckle", "satin"], colors: ["black", "tan", "brown"], votes: 356, hoursAgo: 200, notes: "Classic combo. Oatmeal over Temmoku breaks to rusty brown at the rim.", p: ["#2a1a12", "#d6c3a0", "#e7dccb", 1, 0, 35] },
  { id: "g5", title: "Indigo Float drip on porcelain", author: "porcelain_pri", layers: [L(A, "PC-23 Indigo Float", 3), L(A, "PC-21 Arctic Blue", 1)], clayBody: "Porcelain", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "float", "gloss"], colors: ["blue", "purple"], votes: 241, hoursAgo: 12, notes: "Arctic Blue dipped on just the rim for a pale halo.", p: ["#2a2f6e", "#9fc3dc", "#f3f1ec", 0, 0, 30] },
  { id: "g6", title: "Smokey Merlot over Iron Lustre", author: "redclay_rob", layers: [L(A, "PC-33 Iron Lustre", 2), L(A, "PC-57 Smokey Merlot", 2)], clayBody: "Red stoneware", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "satin", "runny"], colors: ["red", "purple", "brown"], votes: 98, hoursAgo: 5, notes: "Wine-colored with metallic flecks where Iron Lustre shows through.", p: ["#4a2a24", "#7a2f45", "#8a4a32", 0, 0, 45] },
  { id: "g7", title: "Crackle white, low fire", author: "rakurose", layers: [L("Duncan", "Crackle White", 3)], clayBody: "White earthenware", cone: "06", atmosphere: "Oxidation", modifiers: ["crackle", "gloss"], colors: ["white", "gray"], votes: 175, hoursAgo: 50, notes: "Rubbed india ink into the crackle after firing. Decorative only.", p: ["#eceae4", "#ffffff", "#f1ebe0", 0, 1, 0] },
  { id: "g8", title: "Textured Turquoise crawl", author: "mudandmoss", layers: [L(A, "PC-25 Textured Turquoise", 3)], clayBody: "Speckled buff", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "crawl", "matte"], colors: ["teal"], votes: 133, hoursAgo: 22, notes: "Thick application gives the lizard-skin crawl. Outside surfaces only.", p: ["#3aa6a0", "#9fd8cf", "#d9c29c", 1, 1, 0] },
  { id: "g9", title: "Frosted Melon over Tourmaline", author: "glazelab_jo", layers: [L(A, "PC-27 Tourmaline", 2), L(A, "PC-49 Frosted Melon", 2)], clayBody: "B-Mix 5", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "float", "satin"], colors: ["pink", "teal"], votes: 77, hoursAgo: 3, notes: "Peach and sea glass. Fire slow-cool for more float.", p: ["#3c8a86", "#f0b59a", "#e7dccb", 0, 0, 38] },
  { id: "g10", title: "Cosmic Tea Dust", author: "porcelain_pri", layers: [L(A, "PC-63 Cosmic Tea Dust", 3)], clayBody: "Porcelain", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "speckle", "crystals", "matte"], colors: ["brown", "yellow"], votes: 162, hoursAgo: 90, notes: "Gold tea-dust crystals on a dark ground. Needs a slow cool.", p: ["#3a2a1a", "#b08a3a", "#f3f1ec", 1, 0, 10] },
  { id: "g11", title: "Deep Olive Speckle under Blue Rutile", author: "throwdown_tess", layers: [L(A, "PC-29 Deep Olive Speckle", 2), L(A, "PC-20 Blue Rutile", 2)], clayBody: "Dark brown stoneware", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "rutile", "speckle", "runny"], colors: ["green", "blue"], votes: 220, hoursAgo: 16, notes: "Forest floor colors with blue streaks running down.", p: ["#4a5a2c", "#5f8fb8", "#5a3a28", 1, 0, 50] },
  { id: "g12", title: "Shino with an Oribe rim", author: "woodfire_wes", layers: [L("Coyote", "Shino", 3), L("Coyote", "Oribe", 1)], clayBody: "B-Mix 5", cone: "6", atmosphere: "Oxidation", modifiers: ["satin"], colors: ["tan", "green"], votes: 58, hoursAgo: 2, notes: "Oribe just on the lip so it runs into the shino.", p: ["#e0b88a", "#3f7a4a", "#e7dccb", 0, 0, 22] },
  { id: "g13", title: "Really Red, three coats", author: "redclay_rob", layers: [L("Coyote", "Really Red", 3)], clayBody: "White stoneware", cone: "6", atmosphere: "Oxidation", modifiers: ["gloss"], colors: ["red"], votes: 140, hoursAgo: 160, notes: "Needs thick, even coats or it goes brown at the edges.", p: ["#a3202a", "#c8343a", "#eee6da", 0, 0, 8] },
  { id: "g14", title: "Sand & Sea over Birch", author: "glazelab_jo", layers: [L("Mayco", "Stoneware Birch", 2), L("Mayco", "Stoneware Sand & Sea", 2)], clayBody: "Speckled buff", cone: "6", atmosphere: "Oxidation", modifiers: ["speckle", "float"], colors: ["tan", "blue"], votes: 119, hoursAgo: 40, notes: "Beachy and calm. Birch alone is a great liner.", p: ["#d8ccb4", "#7aa6b8", "#d9c29c", 1, 0, 30] },
  { id: "g15", title: "Leach 4321 celadon in reduction", author: "woodfire_wes", layers: [L("Studio recipe", "Leach 4321 Celadon", 2)], clayBody: "Porcelain", cone: "10", atmosphere: "Reduction", modifiers: ["gloss", "crackle"], colors: ["green", "blue"], votes: 305, hoursAgo: 120, notes: "With 1% red iron oxide. Pools to deep jade in carving.", p: ["#8fb9a4", "#c9e2d4", "#f3f1ec", 0, 1, 12] },
  { id: "g16", title: "Oil spot tenmoku", author: "kiln_kate", layers: [L("Studio recipe", "Oil Spot Tenmoku", 2)], clayBody: "Dark brown stoneware", cone: "10", atmosphere: "Reduction", modifiers: ["gloss", "crystals"], colors: ["black", "brown"], votes: 260, hoursAgo: 300, notes: "Silver spots on black. Thick application and a hot cone 10.", p: ["#141010", "#6a4a3a", "#5a3a28", 1, 0, 6] },
  { id: "g17", title: "Arctic Blue over Iron Lustre", author: "slipcast_sam", layers: [L(A, "PC-33 Iron Lustre", 2), L(A, "PC-21 Arctic Blue", 2)], clayBody: "Red stoneware", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "rutile", "float"], colors: ["blue", "brown"], votes: 84, hoursAgo: 8, notes: "Icy blue with bronze showing through on edges.", p: ["#5a3a2a", "#a8cde0", "#8a4a32", 0, 0, 34] },
  { id: "g18", title: "Blue Rutile with flux pooling", author: "bowlbuilder", layers: [L(A, "PC-20 Blue Rutile", 3), L(A, "PCF-21 Ocean Drift", 1)], clayBody: "Porcelain", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "flux", "runny", "gloss"], colors: ["blue", "teal"], votes: 66, hoursAgo: 1.5, notes: "Flux brushed in the bowl bottom only, makes a glassy pool.", p: ["#2b4f7a", "#4fb3c9", "#f3f1ec", 0, 0, 60] },
  { id: "g19", title: "Ironstone and Oatmeal", author: "bowlbuilder", layers: [L(A, "PC-36 Ironstone", 2), L(A, "PC-31 Oatmeal", 2)], clayBody: "Speckled buff", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "speckle", "matte"], colors: ["tan", "brown"], votes: 145, hoursAgo: 60, notes: "Warm and rustic. Wax the foot well.", p: ["#8a4a2a", "#d9c7a5", "#d9c29c", 1, 0, 26] },
  { id: "g20", title: "Satin Oribe over Temmoku", author: "kiln_kate", layers: [L(A, "PC-30 Temmoku", 2), L(A, "PC-15 Satin Oribe", 2)], clayBody: "B-Mix 5", cone: "6", atmosphere: "Oxidation", modifiers: ["PC", "satin", "runny"], colors: ["green", "black"], votes: 201, hoursAgo: 26, notes: "Oribe goes almost blue-green where it overlaps the dark base.", p: ["#1e1a16", "#4e8a66", "#e7dccb", 0, 0, 42] },
];

export function seedGlazes(now = Date.now()): Glaze[] {
  return rows.map(({ hoursAgo, p, ...g }) => ({
    ...g,
    kind: g.id === "g7" || g.id === "g8" ? "test tile" : "piece",
    authorId: null,
    status: "published",
    reviewReason: null,
    reports: 0,
    photoUrl: null,
    palette: { base: p[0], top: p[1], clay: p[2], speckle: !!p[3], crackle: !!p[4], drip: p[5] },
    createdAt: new Date(now - hoursAgo * 3600e3).toISOString(),
    editedAt: null,
  }));
}
