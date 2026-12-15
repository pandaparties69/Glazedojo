import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseReady, supabaseUrl } from "./supabaseConfig";

export type User = { id: string; name: string; email: string | null; isAdmin: boolean };
export type AuthMode = "supabase" | "demo" | "off";

/**
 * supabase: Google or email-link sign-in through Supabase Auth.
 * demo: type any name to sign in, for trying the app locally without Supabase. Never on in production
 * unless ALLOW_DEMO_LOGIN=1, because anyone could sign in as anyone, admin included.
 */
export function authMode(): AuthMode {
  if (supabaseReady()) return "supabase";
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_LOGIN === "1") return "demo";
  return "off";
}

const adminEmails = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
export const DEMO_COOKIE = "gd_demo_user";

export async function supabaseAuthClient() {
  const jar = await cookies();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try { for (const { name, value, options } of list) jar.set(name, value, options); } catch { /* called from a server component; middleware refreshes */ }
      },
    },
  });
}

export async function currentUser(): Promise<User | null> {
  const mode = authMode();
  if (mode === "supabase") {
    const { data } = await (await supabaseAuthClient()).auth.getUser();
    const u = data.user;
    if (!u) return null;
    const meta = u.user_metadata ?? {};
    const email = u.email?.toLowerCase() ?? null;
    const name = String(meta.full_name || meta.name || email?.split("@")[0] || "potter").slice(0, 40);
    return { id: u.id, name, email, isAdmin: !!email && adminEmails().includes(email) };
  }
  if (mode === "demo") {
    const raw = (await cookies()).get(DEMO_COOKIE)?.value;
    if (!raw) return null;
    try {
      const v = JSON.parse(Buffer.from(raw, "base64url").toString());
      if (typeof v.id !== "string" || typeof v.name !== "string") return null;
      return { id: v.id, name: v.name.slice(0, 40), email: null, isAdmin: !!v.admin };
    } catch { return null; }
  }
  return null;
}

/** Turns a demo name into a stable fake user id, so signing in again as the same name keeps your posts. */
export function demoUserId(name: string): string {
  let h = 0n;
  for (const c of name.toLowerCase()) h = (h * 131n + BigInt(c.codePointAt(0)!)) % (1n << 120n);
  const hex = h.toString(16).padStart(32, "0").slice(-32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
