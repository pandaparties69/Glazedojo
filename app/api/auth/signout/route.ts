import { NextResponse } from "next/server";
import { authMode, DEMO_COOKIE, supabaseAuthClient } from "../../../../lib/auth";

export async function POST(req: Request) {
  if (authMode() === "supabase") await (await supabaseAuthClient()).auth.signOut();
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  res.cookies.delete(DEMO_COOKIE);
  return res;
}
