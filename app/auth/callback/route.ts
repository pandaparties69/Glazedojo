import { NextResponse } from "next/server";
import { supabaseAuthClient } from "../../../lib/auth";

/** Google and email-link sign-ins land here with a one-time code. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (code) {
    const { error } = await (await supabaseAuthClient()).auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/login?error=1", url.origin));
  }
  return NextResponse.redirect(new URL("/", url.origin));
}
