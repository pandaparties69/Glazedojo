import { z } from "zod";
import { ATMOSPHERES, COLOR_NAMES, CONES, MODIFIERS } from "./types";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** What a potter sends when sharing a glaze. Photo arrives separately as a file. */
export const NewGlazeSchema = z.object({
  title: z.string().trim().min(1).max(80),
  author: z.string().trim().min(1).max(40).default("potter"),
  kind: z.enum(["piece", "test tile"]).default("piece"),
  layers: z.array(z.object({ brand: z.string().trim().min(1).max(40), name: z.string().trim().min(1).max(60), coats: z.coerce.number().int().min(1).max(6) })).min(1).max(6),
  clayBody: z.string().trim().min(1).max(60),
  cone: z.enum(CONES),
  atmosphere: z.enum(ATMOSPHERES).default("Oxidation"),
  modifiers: z.array(z.enum(MODIFIERS)).max(MODIFIERS.length).default([]),
  colors: z.array(z.enum(COLOR_NAMES as [string, ...string[]])).max(COLOR_NAMES.length).default([]),
  notes: z.string().trim().max(600).default(""),
  baseColor: hex.default("#1f5f8b"),
  topColor: hex.default("#bfe0e6"),
});
export type NewGlaze = z.infer<typeof NewGlazeSchema>;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
