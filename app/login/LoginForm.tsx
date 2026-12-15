"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

export function LoginForm({ mode, supabaseUrl, supabaseAnonKey }: { mode: "supabase" | "demo" | "off"; supabaseUrl: string; supabaseAnonKey: string }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [admin, setAdmin] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = () => createBrowserClient(supabaseUrl, supabaseAnonKey);
  const redirectTo = () => `${location.origin}/auth/callback`;

  if (mode === "off") return <p>Sign-in isn&apos;t set up on this server yet.</p>;

  if (mode === "demo") return (
    <form className="up" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setMsg("");
      const res = await fetch("/api/auth/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, admin }) });
      setBusy(false);
      if (res.ok) location.href = "/"; else setMsg((await res.json()).error ?? "Could not sign in.");
    }}>
      <p className="note" style={{ marginTop: 0 }}>Demo sign-in for trying GlazeDojo locally. Connect Supabase to turn on Google and email sign-in.</p>
      <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} placeholder="e.g. kiln_kate" /></label>
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}><input type="checkbox" checked={admin} onChange={(e) => setAdmin(e.target.checked)} /> Sign in as an admin, to see the review queue</label>
      <div className="row" style={{ alignItems: "center" }}><button className="btn pri" type="submit" disabled={busy}>Sign in</button>{msg && <span className="err" role="alert">{msg}</span>}</div>
    </form>
  );

  return (
    <div className="up" style={{ display: "grid", gap: 16 }}>
      <button className="btn pri" type="button" onClick={async () => {
        const { error } = await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
        if (error) setMsg(error.message);
      }}>Continue with Google</button>
      <form onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setMsg("");
        const { error } = await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
        setBusy(false);
        setMsg(error ? error.message : "Check your email for a sign-in link.");
      }} style={{ display: "grid", gap: 8 }}>
        <label style={{ display: "grid", gap: 4, fontWeight: 600, fontSize: 14 }}>Or get a sign-in link by email
          <input className="fsearch" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
        </label>
        <button className="btn" type="submit" disabled={busy}>Email me a link</button>
      </form>
      {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
    </div>
  );
}
