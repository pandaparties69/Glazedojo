"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FACETS, facetCounts, filterGlazes, sortGlazes } from "../lib/ranking";
import { COLORS, MODIFIER_LABELS, type FacetKey, type Filters, type Glaze, type Modifier, type SortMode } from "../lib/types";
import { timeAgo } from "../lib/format";
import { feedStateToSearch, type FeedState } from "../lib/urlState";
import { Chat, type FeedUpdate } from "./Chat";
import { GlazeDetail } from "./GlazeDetail";
import { GlazePicture } from "./Pot";
import { ShareForm } from "./ShareForm";

const TITLES: Record<SortMode, string> = { popular: "What potters are firing", rising: "Climbing right now", new: "Fresh out of the kiln" };

function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button className="x" type="button" onClick={onClose} aria-label="Close">×</button>
      {open && children}
    </dialog>
  );
}

export function Feed({ initialGlazes, initialVoted, initialState, sampleData }: { initialGlazes: Glaze[]; initialVoted: string[]; initialState: FeedState; sampleData: boolean }) {
  const [glazes, setGlazes] = useState(initialGlazes);
  const [voted, setVoted] = useState(() => new Set(initialVoted));
  const [sort, setSort] = useState<SortMode>(initialState.sort);
  const [query, setQuery] = useState(initialState.query);
  const [filters, setFilters] = useState<Filters>(initialState.filters);
  const [openId, setOpenId] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSeed, setChatSeed] = useState<{ text: string; n: number } | null>(null);
  const [facetsOpen, setFacetsOpen] = useState(false);
  const [glazeFind, setGlazeFind] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => { if (window.innerWidth >= 1280) setChatOpen(true); setNow(Date.now()); }, []);
  useEffect(() => { history.replaceState(null, "", location.pathname + feedStateToSearch({ sort, query, filters })); }, [sort, query, filters]);

  const list = useMemo(() => sortGlazes(filterGlazes(glazes, query, filters), sort, now), [glazes, query, filters, sort, now]);
  const counts = useMemo(() => facetCounts(glazes, query, filters), [glazes, query, filters]);
  const filtering = !!query || Object.values(filters).some((v) => v?.length);
  const open = glazes.find((g) => g.id === openId) ?? null;

  const toggle = (k: FacetKey, v: string) => setFilters((f) => {
    const cur = f[k] ?? [];
    return { ...f, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
  });
  const clearAll = () => { setFilters({}); setQuery(""); setGlazeFind(""); };

  async function vote(id: string) {
    const res = await fetch(`/api/glazes/${encodeURIComponent(id)}/vote`, { method: "POST" });
    if (!res.ok) return;
    const { votes, voted: on } = await res.json();
    setGlazes((gs) => gs.map((g) => (g.id === id ? { ...g, votes } : g)));
    setVoted((s) => { const n = new Set(s); on ? n.add(id) : n.delete(id); return n; });
  }

  const applyFeed = (u: FeedUpdate) => { setQuery(u.query); setFilters(u.filters); setSort("popular"); };
  const chips = (Object.entries(filters) as [FacetKey, string[]][]).flatMap(([k, vs]) => vs.map((v) => ({ k, v })));

  return (
    <>
      <div className={`shell${chatOpen ? " chatOpen" : ""}`}>
        <header>
          <div className="top">
            <Link className="logo" href="/">
              <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><path d="M13 6h14l-1 5c8 4 9 10 8 15-1 7-6 9-9 9H15c-3 0-8-2-9-9-1-5 0-11 8-15z" fill="#4fb3c9" /><path d="M6 21c3 3 6 1 8 4s4 0 6 2 4-1 6 1 5 0 8-3c0 3-1 5-2 7-2 2-4 3-7 3H15c-3 0-6-1-8-4-1-2-1-4-1-10z" fill="#e8743b" /></svg>
              GlazeDojo
            </Link>
            <label className="search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6770" strokeWidth="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search glazes, brands, clay, notes…" aria-label="Search glazes" />
            </label>
            <button className="hb" type="button" aria-label="Share a glaze" onClick={() => setSharing(true)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><span className="lbl">Share a glaze</span></button>
            <button className="hb pri" type="button" aria-label="Ask Claude" onClick={() => setChatOpen((o) => !o)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg><span className="lbl">Ask Claude</span></button>
          </div>
        </header>
        <section className="hero">
          <div className="in">
            <div>
              <h1>{filtering ? (query ? `Results for “${query}”` : "Filtered glazes") : TITLES[sort]}</h1>
              <p>Glaze combinations shared by the community. Tap a pot for layers, coats and firing notes.</p>
            </div>
            <div className="tabs" role="tablist" aria-label="Sort">
              {(["popular", "rising", "new"] as SortMode[]).map((s) => (
                <button key={s} className="tab" role="tab" aria-selected={sort === s} onClick={() => setSort(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
              ))}
            </div>
          </div>
        </section>
        <main className="wrap">
          <aside className={`facets${facetsOpen ? " open" : ""}`} aria-label="Filters">
            <div className="fhead"><h2>Filters</h2><span><button className="link" type="button" onClick={clearAll}>Clear all</button> <button className="link fbtn" type="button" onClick={() => setFacetsOpen(false)}>Done</button></span></div>
            {FACETS.map((f) => {
              let opts = counts[f.key];
              if (f.key === "glaze" && glazeFind) opts = opts.filter(([v]) => v.toLowerCase().includes(glazeFind.toLowerCase()));
              const sel = filters[f.key] ?? [];
              return (
                <details className="f" key={f.key} open={f.key !== "glaze" && f.key !== "atmosphere"}>
                  <summary>{f.label}{sel.length ? ` (${sel.length})` : ""}</summary>
                  {f.key === "glaze" && <input className="fsearch" value={glazeFind} onChange={(e) => setGlazeFind(e.target.value)} placeholder="Find a glaze…" aria-label="Find a specific glaze" />}
                  <div className={f.key === "glaze" || f.key === "clay" ? "olist" : undefined}>
                    {opts.map(([v, n]) => (
                      <label key={v} className={`opt${n || sel.includes(v) ? "" : " zero"}`}>
                        <input type="checkbox" checked={sel.includes(v)} onChange={() => toggle(f.key, v)} />
                        {f.key === "color" && <i className="dot" style={{ background: COLORS[v as keyof typeof COLORS] ?? "#999" }} />}
                        <span>{f.key === "modifier" ? MODIFIER_LABELS[v as Modifier] ?? v : f.key === "cone" ? `Cone ${v}` : v}</span>
                        <small>{n}</small>
                      </label>
                    ))}
                  </div>
                </details>
              );
            })}
          </aside>
          <section>
            <div className="bar">
              <span className="count">{list.length} glaze{list.length === 1 ? "" : "s"}</span>
              <button className="btn fbtn" type="button" onClick={() => setFacetsOpen(true)}>Filters</button>
              <span className="row">
                {query && <span className="chip">“{query}”<button type="button" onClick={() => setQuery("")} aria-label="Clear search">×</button></span>}
                {chips.map(({ k, v }) => <span className="chip" key={k + v}>{k === "cone" ? `Cone ${v}` : v}<button type="button" onClick={() => toggle(k, v)} aria-label={`Remove ${v}`}>×</button></span>)}
              </span>
            </div>
            <div className="grid">
              {list.length === 0 && <div className="empty">No glazes match yet. Try removing a filter, or ask Claude for ideas.</div>}
              {list.map((g) => (
                <article key={g.id} className="card" tabIndex={0} aria-label={g.title} onClick={() => setOpenId(g.id)} onKeyDown={(e) => { if (e.key === "Enter") setOpenId(g.id); }}>
                  <span className="pic"><GlazePicture glaze={g} /></span>
                  <div className="cb">
                    <h3>{g.title}</h3>
                    <div className="layers">{g.layers.map((l) => l.name).join(" → ")}</div>
                    <div className="meta"><span className="tag c">Cone {g.cone}</span><span className="tag">{g.clayBody}</span>{g.modifiers.slice(0, 2).map((m) => <span className="tag" key={m}>{m}</span>)}</div>
                  </div>
                  <div className="foot">
                    <span>{g.author} · {timeAgo(g.createdAt, now)}</span>
                    <button className="vote" type="button" aria-pressed={voted.has(g.id)} aria-label="Upvote" onClick={(e) => { e.stopPropagation(); void vote(g.id); }}>▲ {g.votes}</button>
                  </div>
                </article>
              ))}
            </div>
            {sampleData && <p className="note">Running on sample glazes kept in memory. Potters, notes and vote counts are made up. Connect Supabase to keep real posts.</p>}
          </section>
        </main>
      </div>

      <Modal open={!!open} onClose={() => setOpenId(null)}>
        {open && <GlazeDetail glaze={open} actions={
          <div className="row">
            <button className="btn pri" type="button" onClick={() => { setOpenId(null); setChatOpen(true); setChatSeed({ text: `I like "${open.title}" [[${open.id}]]. What else could I try that's similar, or how could I vary it?`, n: Date.now() }); }}>Ask Claude about this</button>
            <button className="btn" type="button" onClick={() => { setOpenId(null); setQuery(""); setFilters({ cone: [open.cone], color: open.colors.slice(0, 2) }); }}>Show similar</button>
            <Link className="btn" href={`/glaze/${encodeURIComponent(open.id)}`}>Open page</Link>
          </div>
        } />}
      </Modal>
      <Modal open={sharing} onClose={() => setSharing(false)}>
        <ShareForm glazes={glazes} onDone={(g) => { setGlazes((gs) => [g, ...gs]); setSharing(false); clearAll(); setSort("new"); }} />
      </Modal>
      <Chat open={chatOpen} onClose={() => setChatOpen(false)} glazes={glazes} onOpenGlaze={setOpenId} onFeed={applyFeed} seed={chatSeed} />
    </>
  );
}
