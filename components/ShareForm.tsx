"use client";
import { GLAZE_LINES } from "../lib/catalog";
import { useState } from "react";
import { CLAY_BODIES, GLAZE_CATALOG, OTHER, RECIPE_BRAND } from "../lib/catalog";
import { COLORS, COLOR_NAMES, CONES, MODIFIERS, MODIFIER_LABELS, type Glaze } from "../lib/types";

type LayerDraft = { brand: string; name: string; customBrand: string; customName: string; coats: number | "" };
const BRANDS = [...Object.keys(GLAZE_CATALOG), RECIPE_BRAND];
const blank = (brand = ""): LayerDraft => ({ brand, name: "", customBrand: "", customName: "", coats: 2 });

/** The final brand and glaze name for a layer, using the typed-in value when "Other" is picked. */
function resolve(l: LayerDraft) {
  const brand = l.brand === OTHER ? l.customBrand.trim() : l.brand;
  const free = l.brand === OTHER || l.brand === RECIPE_BRAND || l.name === OTHER;
  return { brand, name: free ? l.customName.trim() : l.name, coats: Number(l.coats) };
}

export function ShareForm({ onDone }: { onDone: (g: Glaze) => void }) {
  const [layers, setLayers] = useState<LayerDraft[]>([{ ...blank("AMACO"), coats: 3 }]);
  const [clay, setClay] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const offList = layers.some((l) => l.brand === OTHER || l.name === OTHER) || clay === OTHER;
  const setLayer = (i: number, patch: Partial<LayerDraft>) => setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const resolved = layers.map(resolve);
    if (resolved.some((l) => !l.brand || !l.name)) return setError("Pick a brand and glaze for every layer.");
    const colors = f.getAll("colors");
    if (!colors.length) return setError("Pick at least one color.");
    const data = {
      title: f.get("title"), kind: f.get("kind"), layers: resolved,
      clayBody: clay === OTHER ? String(f.get("customClay") ?? "").trim() : clay,
      cone: f.get("cone"), atmosphere: f.get("atmosphere"), modifiers: f.getAll("modifiers"), colors, notes: f.get("notes"),
      baseColor: f.get("baseColor"), topColor: f.get("topColor"),
    };
    const body = new FormData();
    body.set("data", JSON.stringify(data));
    body.set("photo", f.get("photo") as File);
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/glazes", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not post the glaze.");
      onDone(json.glaze);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not post the glaze."); }
    finally { setBusy(false); }
  }

  return (
    <form className="up" onSubmit={submit}>
      <h2>Share a glaze</h2>
      <div className="two">
        <label>Title<input name="title" required minLength={4} maxLength={80} placeholder="e.g. Blue Rutile over Arctic Blue" /></label>
        <label>Post type<select name="kind" defaultValue="piece"><option value="piece">Finished piece</option><option value="test tile">Test tile</option></select></label>
      </div>
      <label>Photo of the fired glaze<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
      <fieldset>
        <legend>Glaze layers, bottom coat first</legend>
        <div style={{ display: "grid", gap: 10 }}>
          {layers.map((l, i) => {
            const names = GLAZE_CATALOG[l.brand];
            const typedName = l.brand === OTHER || l.brand === RECIPE_BRAND || l.name === OTHER;
            return (
              <div key={i} style={{ display: "grid", gap: 6 }}>
                <div className="lrow">
                  <select aria-label={`Layer ${i + 1} brand`} value={l.brand} required onChange={(e) => setLayer(i, { brand: e.target.value, name: "" })}>
                    <option value="" disabled>Brand</option>
                    {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                    <option value={OTHER}>Other brand…</option>
                  </select>
                  {names ? (
                    <select aria-label={`Layer ${i + 1} glaze`} value={l.name} required onChange={(e) => setLayer(i, { name: e.target.value })}>
                      <option value="" disabled>Glaze</option>
                      {GLAZE_LINES[l.brand]
                        ? Object.entries(GLAZE_LINES[l.brand]).map(([line, ns]) => <optgroup key={line} label={line}>{ns.map((n) => <option key={n} value={n}>{n}</option>)}</optgroup>)
                        : names.map((n) => <option key={n} value={n}>{n}</option>)}
                      <option value={OTHER}>Not listed…</option>
                    </select>
                  ) : <span className="layers">{l.brand === RECIPE_BRAND ? "Name your recipe below" : l.brand === OTHER ? "Type the brand and glaze below" : ""}</span>}
                  <input type="number" min={1} max={6} required aria-label={`Layer ${i + 1} coats`} title="Coats" value={l.coats} onChange={(e) => setLayer(i, { coats: e.target.value === "" ? "" : Number(e.target.value) })} />
                  <button type="button" aria-label={`Remove layer ${i + 1}`} onClick={() => setLayers((ls) => (ls.length > 1 ? ls.filter((_, j) => j !== i) : ls))}>×</button>
                </div>
                {typedName && (
                  <div className="two">
                    {l.brand === OTHER && <input aria-label={`Layer ${i + 1} brand name`} placeholder="Brand" required value={l.customBrand} onChange={(e) => setLayer(i, { customBrand: e.target.value })} />}
                    <input aria-label={`Layer ${i + 1} glaze name`} placeholder={l.brand === RECIPE_BRAND ? "Recipe name, e.g. Leach 4321 Celadon" : "Glaze name"} required value={l.customName} onChange={(e) => setLayer(i, { customName: e.target.value })} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {layers.length < 6 && <button className="link" type="button" onClick={() => setLayers((ls) => [...ls, blank()])}>+ Add layer</button>}
      </fieldset>
      <div className="two">
        <label>Clay body
          <select required value={clay} onChange={(e) => setClay(e.target.value)}>
            <option value="" disabled>Pick a clay</option>
            {CLAY_BODIES.map((c) => <option key={c}>{c}</option>)}
            <option value={OTHER}>Other clay…</option>
          </select>
        </label>
        {clay === OTHER && <label>Clay name<input name="customClay" required minLength={2} maxLength={60} placeholder="e.g. Standard 266" /></label>}
        <label>Cone<select name="cone" defaultValue="6">{CONES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Atmosphere<select name="atmosphere"><option>Oxidation</option><option>Reduction</option></select></label>
      </div>
      {offList && <p className="banner">Glazes or clay that aren&apos;t on the list are welcome, but the post waits for a quick review before it shows in the feed.</p>}
      <fieldset><legend>Colors (pick at least one)</legend><div className="checks">
        {COLOR_NAMES.map((c) => <label key={c}><input type="checkbox" name="colors" value={c} /><i className="dot" style={{ background: COLORS[c] }} />{c}</label>)}
      </div></fieldset>
      <fieldset><legend>Modifiers</legend><div className="checks">
        {MODIFIERS.map((m) => <label key={m}><input type="checkbox" name="modifiers" value={m} />{MODIFIER_LABELS[m] ?? m}</label>)}
      </div></fieldset>
      <label>Swatch colors for chips and previews
        <span className="row"><input name="baseColor" type="color" defaultValue="#1f5f8b" aria-label="Base glaze color" /><input name="topColor" type="color" defaultValue="#bfe0e6" aria-label="Top glaze color" /></span>
      </label>
      <label>Notes<textarea name="notes" rows={3} maxLength={600} placeholder="Application, thickness, firing schedule, what surprised you" /></label>
      <div className="row" style={{ alignItems: "center" }}>
        <button className="btn pri" type="submit" disabled={busy}>{busy ? "Posting…" : "Post glaze"}</button>
        {error && <span className="err" role="alert">{error}</span>}
      </div>
    </form>
  );
}
