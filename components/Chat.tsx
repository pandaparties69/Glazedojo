"use client";
import { useEffect, useRef, useState } from "react";
import type { Filters, Glaze } from "../lib/types";

type Turn = { role: "user" | "assistant"; content: string; error?: boolean };
export type FeedUpdate = { query: string; filters: Filters };

const STARTERS = [
  "Moody ocean blues for mugs on B-Mix, cone 6",
  "Something that breaks nicely over carved texture",
  "Earthy combos for speckled buff",
  "How do I use flux without ruining my kiln shelf?",
];

/** Renders Claude's text, turning [[id]] references into buttons that open the glaze. */
function Reply({ text, byId, onOpen }: { text: string; byId: (id: string) => Glaze | undefined; onOpen: (id: string) => void }) {
  const parts = text.split(/(\[\[[\w-]{1,64}\]\])/g);
  return <>{parts.map((p, i) => {
    const m = p.match(/^\[\[([\w-]+)\]\]$/);
    if (!m) return <span key={i}>{p.replace(/\*\*(.+?)\*\*/g, "$1")}</span>;
    const g = byId(m[1]);
    if (!g) return null;
    return <button key={i} type="button" className="gref" onClick={() => onOpen(g.id)}>
      <i style={{ background: `linear-gradient(135deg, ${g.palette.top}, ${g.palette.base})` }} />{g.title}
    </button>;
  })}</>;
}

export function Chat({ open, onClose, glazes, onOpenGlaze, onFeed, seed }: {
  open: boolean; onClose: () => void; glazes: Glaze[]; onOpenGlaze: (id: string) => void; onFeed: (f: FeedUpdate) => void;
  /** A message to send right away, e.g. from "Ask Claude about this". */
  seed: { text: string; n: number } | null;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const byId = (id: string) => glazes.find((g) => g.id === id);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, busy]);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); }, [open]);
  useEffect(() => { if (seed) void send(seed.text); }, [seed?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(text: string) {
    text = text.trim();
    if (!text || busy) return;
    const history = [...turns.filter((t) => !t.error), { role: "user" as const, content: text }];
    setTurns((t) => [...t, { role: "user", content: text }]);
    setDraft("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setTurns((t) => [...t, { role: "assistant", content: data.text }]);
      if (data.feed) onFeed(data.feed);
    } catch (e) {
      setTurns((t) => [...t, { role: "assistant", content: e instanceof Error ? e.message : "Something went wrong.", error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <aside className={`chat${open ? " open" : ""}`} aria-label="Glaze chat with Claude" aria-hidden={!open}>
      <div className="ch"><h2>Glaze inspo with Claude</h2><button type="button" onClick={onClose} aria-label="Close chat">×</button></div>
      <div className="log" ref={log} aria-live="polite">
        <div className="m a">Tell me what you&apos;re making, your clay and cone, and the mood you want. I&apos;ll dig through the GlazeDojo library and suggest combinations you can tap to see.</div>
        {turns.map((t, i) => (
          <div key={i} className={`m ${t.role === "user" ? "u" : "a"}${t.error ? " err" : ""}`}>
            {t.role === "assistant" && !t.error ? <Reply text={t.content} byId={byId} onOpen={onOpenGlaze} /> : t.content}
          </div>
        ))}
        {busy && <div className="m a">Thinking…</div>}
      </div>
      {turns.length === 0 && <div className="starters">{STARTERS.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}</div>}
      <form className="cf" onSubmit={(e) => { e.preventDefault(); void send(draft); }}>
        <textarea ref={input} rows={1} value={draft} placeholder="Describe the look you want…" aria-label="Message Claude"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(draft); } }} />
        <button type="submit" disabled={busy || !draft.trim()}>Send</button>
      </form>
    </aside>
  );
}
