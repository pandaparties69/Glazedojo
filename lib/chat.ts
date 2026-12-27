import Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { filterGlazes, sortGlazes } from "./ranking";
import { getStore } from "./store";
import { COLOR_NAMES, CONES, MODIFIERS, type Filters, type Glaze } from "./types";

export const SYSTEM_PROMPT = `You are the glaze inspiration helper inside GlazeDojo, a site where potters share glaze results.

Search the GlazeDojo library with the tools before recommending, so suggestions are grounded in combinations people have actually fired. When you mention a glaze from the library, write its id in double square brackets, like [[g4]]; the app turns that into a tappable card. Only use ids that a tool returned. You may also suggest ideas that are not in the library, clearly labelled as untested.

Be concrete and practical: layering order (bottom coat first), number of coats, clay body, cone and atmosphere, and how much the glaze moves. Mention testing on a tile first, and a food-safe liner where it matters. If the potter wants to browse, call show_in_feed so the main feed filters for them.

Keep replies under 170 words, in plain text with short paragraphs or "- " bullets. No headings or tables.`;

const filterShape = {
  text: z.string().max(100).optional().describe("Free text matched against names, brands, clay and notes"),
  clay: z.array(z.string()).optional().describe("Clay body names, e.g. B-Mix 5, Porcelain"),
  brand: z.array(z.string()).optional().describe("Glaze brands, e.g. AMACO, Coyote, Mayco"),
  color: z.array(z.enum(COLOR_NAMES as [string, ...string[]])).optional(),
  cone: z.array(z.enum(CONES)).optional(),
  modifiers: z.array(z.enum(MODIFIERS)).optional(),
};
type FilterInput = { text?: string; clay?: string[]; brand?: string[]; color?: string[]; cone?: string[]; modifiers?: string[] };

const brief = (g: Glaze) => ({
  id: g.id, title: g.title, layers: g.layers.map((l) => `${l.brand} ${l.name} x${l.coats}`), clays: g.clays, cone: g.cone,
  atmosphere: g.atmosphere, modifiers: g.modifiers, colors: g.colors, votes: g.votes,
});

/** Brand and clay matching is loose (case-insensitive substring) so "amaco" or "b-mix" still work. */
function search(all: Glaze[], i: FilterInput): Glaze[] {
  const loose = (vals: string[] | undefined, have: string[]) => !vals?.length || vals.some((v) => have.some((h) => h.toLowerCase().includes(v.toLowerCase())));
  const strict: Filters = { color: i.color, cone: i.cone, modifier: i.modifiers };
  return filterGlazes(all, "", strict).filter((g) => {
    if (!loose(i.clay, g.clays) || !loose(i.brand, g.layers.map((l) => l.brand))) return false;
    if (!i.text) return true;
    const hay = `${g.title} ${g.notes} ${g.clays.join(" ")} ${g.layers.map((l) => `${l.brand} ${l.name}`).join(" ")}`.toLowerCase();
    return i.text.toLowerCase().split(/\s+/).filter(Boolean).some((w) => hay.includes(w));
  });
}

/** Turns loose filter input into exact facet values the feed understands. */
function toFeedFilters(all: Glaze[], i: FilterInput): { query: string; filters: Filters } {
  const pick = (vals: string[] | undefined, have: string[]) => [...new Set(have.filter((h) => vals?.some((v) => h.toLowerCase().includes(v.toLowerCase()))))];
  return {
    query: i.text ?? "",
    filters: {
      clay: pick(i.clay, all.flatMap((g) => g.clays)),
      brand: pick(i.brand, all.flatMap((g) => g.layers.map((l) => l.brand))),
      color: i.color ?? [], cone: i.cone ?? [], modifier: i.modifiers ?? [],
    },
  };
}

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatResult = { text: string; feed?: { query: string; filters: Filters } };

export async function runChat(history: ChatTurn[]): Promise<ChatResult> {
  const all = await getStore().listPublished();
  let feed: ChatResult["feed"];

  const tools = [
    betaZodTool({
      name: "search_glazes",
      description: "Search the GlazeDojo glaze library. All fields are optional. Values within a field are OR; fields are AND. Returns up to 8 matches, most upvoted first, plus the clay bodies and brands in the library.",
      inputSchema: z.object(filterShape),
      run: async (input) => {
        const res = sortGlazes(search(all, input), "popular").slice(0, 8);
        return JSON.stringify({
          count: res.length, glazes: res.map(brief),
          library: { clays: [...new Set(all.flatMap((g) => g.clays))], brands: [...new Set(all.flatMap((g) => g.layers.map((l) => l.brand)))] },
        });
      },
    }),
    betaZodTool({
      name: "get_glaze",
      description: "Full details of one glaze in the library by id, including the potter's notes.",
      inputSchema: z.object({ id: z.string() }),
      run: async ({ id }) => {
        const g = all.find((x) => x.id === id);
        return g ? JSON.stringify({ ...brief(g), kind: g.kind, notes: g.notes }) : "No glaze with that id.";
      },
    }),
    betaZodTool({
      name: "show_in_feed",
      description: "Filter the main GlazeDojo feed so the potter can browse matching glazes. Replaces the current filters.",
      inputSchema: z.object(filterShape),
      run: async (input) => {
        feed = toFeedFilters(all, input);
        const n = filterGlazes(all, feed.query, feed.filters).length;
        return `The feed now shows ${n} glaze${n === 1 ? "" : "s"}.`;
      },
    }),
  ];

  const client = new Anthropic();
  const final = await client.beta.messages.toolRunner({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    max_iterations: 6,
    output_config: { effort: "low" }, // chat replies; raise if suggestions feel thin
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // if a request is declined, the API retries it on a fallback model
    system: SYSTEM_PROMPT,
    tools,
    messages: history.map((m) => ({ role: m.role, content: m.content })),
  });

  if (final.stop_reason === "refusal") return { text: "I can't help with that one. Try asking about glazes, clay or firing.", feed };
  const text = final.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
  return { text: text || "I couldn't come up with an answer. Try rephrasing?", feed };
}
