import { NextResponse } from "next/server";
import { currentUser } from "../../../lib/auth";
import { reviewReasons } from "../../../lib/moderation";
import { sniffImageType } from "../../../lib/photo";
import { getStore } from "../../../lib/store";
import { MAX_PHOTO_BYTES, MIN_PHOTO_BYTES, NewGlazeSchema } from "../../../lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ glazes: await getStore().listPublished() });
}

/** Multipart form: `data` is the glaze as JSON, `photo` is the required image file. */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to share a glaze." }, { status: 401 });

  const form = await req.formData();
  let raw: unknown;
  try { raw = JSON.parse(String(form.get("data") ?? "")); } catch { return NextResponse.json({ error: "Missing glaze details." }, { status: 400 }); }
  const parsed = NewGlazeSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Some fields are missing.", issues: parsed.error.issues }, { status: 400 });

  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return NextResponse.json({ error: "Add a photo of the fired glaze." }, { status: 400 });
  if (photo.size > MAX_PHOTO_BYTES) return NextResponse.json({ error: "Photos must be under 5 MB." }, { status: 400 });
  if (photo.size < MIN_PHOTO_BYTES) return NextResponse.json({ error: "That photo is too small to show the glaze. Use a clear, close photo." }, { status: 400 });
  const type = sniffImageType(new Uint8Array(await photo.slice(0, 16).arrayBuffer()));
  if (!type) return NextResponse.json({ error: "Photos must be JPEG, PNG or WebP." }, { status: 400 });

  const store = getStore();
  const reasons = reviewReasons({ layers: parsed.data.layers, clayBody: parsed.data.clayBody, approvedPosts: await store.approvedCount(user.id) });
  // Admins skip review for their own posts.
  const status = reasons.length && !user.isAdmin ? "pending" : "published";
  const file = new File([await photo.arrayBuffer()], photo.name || "photo", { type });
  const glaze = await store.create(parsed.data, file, { id: user.id, name: user.name }, status, status === "pending" ? reasons.join(". ") : null);
  return NextResponse.json({ glaze }, { status: 201 });
}
