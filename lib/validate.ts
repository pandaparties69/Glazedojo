import { z } from "zod";
import { ATMOSPHERES, COLOR_NAMES, CONES, MAX_CLAYS, MODIFIERS } from "./types";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/**
 * What a potter sends when sharing a glaze. The photo is required and arrives separately as a file.
 * Brand, glaze and clay normally come from the lists in lib/catalog.ts; anything else is allowed but sent to review.
 */
export const NewGlazeSchema = z.object({
  title: z.string().trim().min(4, "Give it a title of at least 4 characters.").max(80),
  kind: z.enum(["piece", "test tile"]),
  layers: z.array(z.object({
    brand: z.string().trim().min(2).max(40),
    name: z.string().trim().min(2).max(60),
    coats: z.coerce.number().int().min(1).max(6),
  })).min(1, "Add at least one glaze layer.").max(6),
  clays: z.array(z.string().trim().min(2).max(60)).min(1, "Pick a clay body.").max(MAX_CLAYS)
    .refine((cs) => new Set(cs).size === cs.length, "Each clay only needs to be listed once."),
  cone: z.enum(CONES),
  atmosphere: z.enum(ATMOSPHERES),
  modifiers: z.array(z.enum(MODIFIERS)).max(MODIFIERS.length).default([]),
  colors: z.array(z.enum(COLOR_NAMES as [string, ...string[]])).min(1, "Pick at least one color.").max(COLOR_NAMES.length),
  notes: z.string().trim().max(600).default(""),
  baseColor: hex.default("#1f5f8b"),
  topColor: hex.default("#bfe0e6"),
});
export type NewGlaze = z.infer<typeof NewGlazeSchema>;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** Vercel rejects requests over 4.5 MB before they reach the app, so this leaves room for the other fields. The form shrinks larger photos to fit. */
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
export const MIN_PHOTO_BYTES = 20 * 1024; // a real photo of a pot is never this small

export const REPORT_REASONS = ["Not pottery or not a glaze result", "Spam or advertising", "Wrong or misleading details", "Offensive", "Duplicate post"] as const;
