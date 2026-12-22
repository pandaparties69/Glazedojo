import Link from "next/link";
import { authMode } from "../../lib/auth";
import { chatEnabled } from "../../lib/chatConfig";
import { supabaseAnonKey, supabaseUrl } from "../../lib/supabaseConfig";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in · GlazeDojo" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const failed = (await searchParams).error;
  return (
    <main className="page" style={{ maxWidth: 520 }}>
      <p><Link href="/">← Back to GlazeDojo</Link></p>
      <h1 style={{ fontSize: 36, margin: "12px 0" }}>Sign in to share glazes</h1>
      <p>You need an account to post, vote and report. {chatEnabled() ? "Browsing and the glaze chat stay" : "Browsing stays"} open to everyone.</p>
      {failed && <p className="err">That sign-in link didn&apos;t work. Try again.</p>}
      <LoginForm mode={authMode()} supabaseUrl={supabaseUrl()} supabaseAnonKey={supabaseAnonKey()} />
    </main>
  );
}
