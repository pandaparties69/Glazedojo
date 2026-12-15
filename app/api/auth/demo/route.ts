import { NextResponse } from "next/server";
import { z } from "zod";
import { authMode, DEMO_COOKIE, demoUserId } from "../../../../lib/auth";

const Body = z.object({ name: z.string().trim().min(2).max(40), admin: z.boolean().default(false) });

export async function POST(req: Request) {
  if (authMode() !== "demo") return NextResponse.json({ error: "Demo sign-in is off." }, { status: 404 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a name of at least 2 letters." }, { status: 400 });
  const { name, admin } = parsed.data;
  const res = NextResponse.json({ ok: true });
  const value = Buffer.from(JSON.stringify({ id: demoUserId(name), name, admin })).toString("base64url");
  res.cookies.set(DEMO_COOKIE, value, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
