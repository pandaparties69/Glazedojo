import { NextResponse } from "next/server";
import { getStore } from "../../../lib/store";
import { MAX_PHOTO_BYTES, NewGlazeSchema, PHOTO_TYPES } from "../../../lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ glazes: await getStore().list() });
}

/** Multipart form: `data` is the glaze as JSON, `photo` is an optional image file. */
export async function POST(req: Request) {
  const form = await req.formData();
  let raw: unknown;
  try { raw = JSON.parse(String(form.get("data") ?? "")); } catch { return NextResponse.json({ error: "Missing glaze details." }, { status: 400 }); }
  const parsed = NewGlazeSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Some fields are missing or invalid.", issues: parsed.error.issues }, { status: 400 });

  const photo = form.get("photo");
  const file = photo instanceof File && photo.size > 0 ? photo : null;
  if (file && !PHOTO_TYPES.includes(file.type)) return NextResponse.json({ error: "Photos must be JPEG, PNG or WebP." }, { status: 400 });
  if (file && file.size > MAX_PHOTO_BYTES) return NextResponse.json({ error: "Photos must be under 5 MB." }, { status: 400 });

  const glaze = await getStore().create(parsed.data, file);
  return NextResponse.json({ glaze }, { status: 201 });
}
