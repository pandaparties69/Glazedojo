"use client";
import { useState } from "react";
import { COLORS, COLOR_NAMES, CONES, MODIFIERS, MODIFIER_LABELS, type Glaze } from "../lib/types";

type LayerDraft = { brand: string; name: string; coats: number };

export function ShareForm({ glazes, onDone }: { glazes: Glaze[]; onDone: (g: Glaze) => void }) {
  const [layers, setLayers] = useState<LayerDraft[]>([{ brand: "AMACO", name: "", coats: 3 }, { brand: "", name: "", coats: 2 }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const uniq = (xs: string[]) => [...new Set(xs)].sort();
  const clays = uniq(glazes.map((g) => g.clayBody));
  const brands = uniq(glazes.flatMap((g) => g.layers.map((l) => l.brand)));
  const names = uniq(glazes.flatMap((g) => g.layers.map((l) => l.name)));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = {
      title: f.get("title"), author: f.get("author") || "potter", kind: f.get("kind"),
      layers: layers.filter((l) => l.brand.trim() && l.name.trim()),
      clayBody: f.get("clayBody"), cone: f.get("cone"), atmosphere: f.get("atmosphere"),
      modifiers: f.getAll("modifiers"), colors: f.getAll("colors"), notes: f.get("notes"),
      baseColor: f.get("baseColor"), topColor: f.get("topColor"),
    };
    if (!data.layers.length) return setError("Add at least one glaze layer with a brand and name.");
    const body = new FormData();
    body.set("data", JSON.stringify(data));
    const photo = f.get("photo");
    if (photo instanceof File && photo.size) body.set("photo", photo);
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/glazes", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not post the glaze.");
      onDone(json.glaze);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not post the glaze."); }
    finally { setBusy(false); }
  }

  const setLayer = (i: number, patch: Partial<LayerDraft>) => setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <form className="up" onSubmit={submit}>
      <h2>Share a glaze</h2>
      <div className="two">
        <label>Title<input name="title" required maxLength={80} placeholder="e.g. Blue Rutile over Arctic Blue" /></label>
        <label>Your name<input name="author" maxLength={40} placeholder="potter" /></label>
        <label>Post type<select name="kind" defaultValue="piece"><option value="piece">Finished piece</option><option value="test tile">Test tile</option></select></label>
      </div>
      <fieldset>
        <legend>Glaze layers, bottom coat first</legend>
        <div style={{ display: "grid", gap: 8 }}>
          {layers.map((l, i) => (
            <div className="lrow" key={i}>
              <input list="dl-brand" placeholder="Brand" aria-label={`Layer ${i + 1} brand`} value={l.brand} onChange={(e) => setLayer(i, { brand: e.target.value })} />
              <input list="dl-glaze" placeholder="Glaze name" aria-label={`Layer ${i + 1} glaze`} value={l.name} onChange={(e) => setLayer(i, { name: e.target.value })} />
              <input type="number" min={1} max={6} aria-label={`Layer ${i + 1} coats`} value={l.coats} onChange={(e) => setLayer(i, { coats: Number(e.target.value) || 1 })} />
              <button type="button" aria-label={`Remove layer ${i + 1}`} onClick={() => setLayers((ls) => (ls.length > 1 ? ls.filter((_, j) => j !== i) : ls))}>×</button>
            </div>
          ))}
        </div>
        {layers.length < 6 && <button className="link" type="button" onClick={() => setLayers((ls) => [...ls, { brand: "", name: "", coats: 2 }])}>+ Add layer</button>}
      </fieldset>
      <div className="two">
        <label>Clay body<input name="clayBody" list="dl-clay" required placeholder="B-Mix 5" /></label>
        <label>Cone<select name="cone" defaultValue="6">{CONES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Atmosphere<select name="atmosphere"><option>Oxidation</option><option>Reduction</option></select></label>
      </div>
      <fieldset><legend>Modifiers</legend><div className="checks">
        {MODIFIERS.map((m) => <label key={m}><input type="checkbox" name="modifiers" value={m} />{MODIFIER_LABELS[m] ?? m}</label>)}
      </div></fieldset>
      <fieldset><legend>Colors</legend><div className="checks">
        {COLOR_NAMES.map((c) => <label key={c}><input type="checkbox" name="colors" value={c} /><i className="dot" style={{ background: COLORS[c] }} />{c}</label>)}
      </div></fieldset>
      <div className="two">
        <label>Photo of the fired piece<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <label>No photo? Pick colors for the preview
          <span className="row"><input name="baseColor" type="color" defaultValue="#1f5f8b" aria-label="Base glaze color" /><input name="topColor" type="color" defaultValue="#bfe0e6" aria-label="Top glaze color" /></span>
        </label>
      </div>
      <label>Notes<textarea name="notes" rows={3} maxLength={600} placeholder="Application, thickness, what surprised you" /></label>
      <div className="row" style={{ alignItems: "center" }}>
        <button className="btn pri" type="submit" disabled={busy}>{busy ? "Posting…" : "Post glaze"}</button>
        {error && <span className="err" role="alert">{error}</span>}
      </div>
      <datalist id="dl-clay">{clays.map((v) => <option key={v} value={v} />)}</datalist>
      <datalist id="dl-brand">{brands.map((v) => <option key={v} value={v} />)}</datalist>
      <datalist id="dl-glaze">{names.map((v) => <option key={v} value={v} />)}</datalist>
    </form>
  );
}
