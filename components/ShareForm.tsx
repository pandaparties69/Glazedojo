"use client";
import { GLAZE_LINES } from "../lib/catalog";
import { useState } from "react";
import { CLAY_BODIES, GLAZE_CATALOG, OTHER, RECIPE_BRAND, isListedClay } from "../lib/catalog";
import { offListReasons } from "../lib/moderation";
import { shrinkPhoto } from "../lib/shrinkPhoto";
import { COLORS, COLOR_NAMES, CONES, MAX_CLAYS, MODIFIERS, MODIFIER_LABELS, type Glaze, type Layer } from "../lib/types";

type LayerDraft = { brand: string; name: string; customBrand: string; customName: string; coats: number | "" };
type ClayDraft = { pick: string; custom: string };
const BRANDS = [...Object.keys(GLAZE_CATALOG), RECIPE_BRAND];
const blank = (brand = ""): LayerDraft => ({ brand, name: "", customBrand: "", customName: "", coats: 2 });

/** The final brand and glaze name for a layer, using the typed-in value when "Other" is picked. */
function resolve(l: LayerDraft) {
  const brand = l.brand === OTHER ? l.customBrand.trim() : l.brand;
  const free = l.brand === OTHER || l.brand === RECIPE_BRAND || l.name === OTHER;
  return { brand, name: free ? l.customName.trim() : l.name, coats: Number(l.coats) };
}

const resolveClay = (c: ClayDraft) => (c.pick === OTHER ? c.custom.trim() : c.pick);
const toClayDraft = (c: string): ClayDraft => (isListedClay(c) ? { pick: c, custom: "" } : { pick: OTHER, custom: c });

/** The reverse of resolve: fills the pickers from a saved layer, using "Other" for anything that isn't on the lists. */
function toDraft({ brand, name, coats }: Layer): LayerDraft {
  if (brand === RECIPE_BRAND) return { ...blank(brand), customName: name, coats };
  const names = GLAZE_CATALOG[brand];
  if (!names) return { ...blank(OTHER), customBrand: brand, customName: name, coats };
  return names.includes(name) ? { ...blank(brand), name, coats } : { ...blank(brand), name: OTHER, customName: name, coats };
}

/** Shares a new glaze or, when given `glaze`, edits that post. The photo can't be changed in an edit. */
export function ShareForm({ glaze, skipsReview = false, onDone, onCancel }: { glaze?: Glaze; skipsReview?: boolean; onDone: (g: Glaze) => void; onCancel?: () => void }) {
  const [layers, setLayers] = useState<LayerDraft[]>(() => glaze?.layers.map(toDraft) ?? [{ ...blank("AMACO"), coats: 3 }]);
  const [clays, setClays] = useState<ClayDraft[]>(() => glaze?.clays.map(toClayDraft) ?? [{ pick: "", custom: "" }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const offList = !skipsReview && (glaze
    ? glaze.status === "published" && offListReasons({ layers: layers.map(resolve).filter((l) => l.brand && l.name), clays: clays.map(resolveClay).filter(Boolean) }, glaze).length > 0
    : layers.some((l) => l.brand === OTHER || l.name === OTHER) || clays.some((c) => c.pick === OTHER));
  const setLayer = (i: number, patch: Partial<LayerDraft>) => setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const setClay = (i: number, patch: Partial<ClayDraft>) => setClays((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const resolved = layers.map(resolve);
    if (resolved.some((l) => !l.brand || !l.name)) return setError("Pick a brand and glaze for every layer.");
    const clayNames = clays.map(resolveClay);
    if (new Set(clayNames).size < clayNames.length) return setError("The same clay is listed twice.");
    const colors = f.getAll("colors");
    if (!colors.length) return setError("Pick at least one color.");
    const data = {
      title: f.get("title"), kind: f.get("kind"), layers: resolved,
      clays: clayNames, cone: f.get("cone"), atmosphere: f.get("atmosphere"), modifiers: f.getAll("modifiers"), colors, notes: f.get("notes"),
      baseColor: f.get("baseColor"), topColor: f.get("topColor"),
    };
    const failed = glaze ? "Could not save your changes." : "Could not post the glaze.";
    setBusy(true); setError("");
    try {
      let res: Response;
      if (glaze) {
        res = await fetch(`/api/glazes/${encodeURIComponent(glaze.id)}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      } else {
        const body = new FormData();
        body.set("data", JSON.stringify(data));
        body.set("photo", await shrinkPhoto(f.get("photo") as File));
        res = await fetch("/api/glazes", { method: "POST", body });
      }
      const json = await res.json().catch(() => ({}));
      if (res.status === 413) throw new Error("That photo is too large to upload. Try a smaller one.");
      if (!res.ok || !json.glaze) throw new Error(json.error ?? failed);
      onDone(json.glaze);
    } catch (err) { setError(err instanceof Error ? err.message : failed); }
    finally { setBusy(false); }
  }

  return (
    <form className="up" onSubmit={submit}>
      <h2>{glaze ? "Edit post" : "Share a glaze"}</h2>
      <div className="two">
        <label>Title<input name="title" defaultValue={glaze?.title} required minLength={4} maxLength={80} placeholder="e.g. Blue Rutile over Arctic Blue" /></label>
        <label>Post type<select name="kind" defaultValue={glaze?.kind ?? "piece"}><option value="piece">Finished piece</option><option value="test tile">Test tile</option></select></label>
      </div>
      {glaze
        ? <p className="layers" style={{ margin: 0 }}>The photo stays the same. For a new firing or a new photo, share a new post.</p>
        : <label>Photo of the fired glaze<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /></label>}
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
      <fieldset>
        <legend>Clay body</legend>
        <div style={{ display: "grid", gap: 10 }}>
          {clays.map((c, i) => (
            <div key={i} style={{ display: "grid", gap: 6 }}>
              <div className="crow">
                <select aria-label={`Clay ${i + 1}`} required value={c.pick} onChange={(e) => setClay(i, { pick: e.target.value })}>
                  <option value="" disabled>Pick a clay</option>
                  {CLAY_BODIES.map((name) => <option key={name} disabled={clays.some((o, j) => j !== i && o.pick === name)}>{name}</option>)}
                  <option value={OTHER}>Other clay…</option>
                </select>
                {clays.length > 1 && <button type="button" aria-label={`Remove clay ${i + 1}`} onClick={() => setClays((cs) => cs.filter((_, j) => j !== i))}>×</button>}
              </div>
              {c.pick === OTHER && <input aria-label={`Clay ${i + 1} name`} value={c.custom} onChange={(e) => setClay(i, { custom: e.target.value })} required minLength={2} maxLength={60} placeholder="Clay name, e.g. Standard 266" />}
            </div>
          ))}
        </div>
        {clays.length < MAX_CLAYS && <button className="link" type="button" onClick={() => setClays((cs) => [...cs, { pick: "", custom: "" }])}>+ Mixed or layered with another clay</button>}
      </fieldset>
      <div className="two">
        <label>Cone<select name="cone" defaultValue={glaze?.cone ?? "6"}>{CONES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Atmosphere<select name="atmosphere" defaultValue={glaze?.atmosphere}><option>Oxidation</option><option>Reduction</option></select></label>
      </div>
      {offList && <p className="banner">Glazes or clay that aren&apos;t on the list are welcome, but the post {glaze ? "leaves the feed until it has had a quick review" : "waits for a quick review before it shows in the feed"}.</p>}
      <fieldset><legend>Colors (pick at least one)</legend><div className="checks">
        {COLOR_NAMES.map((c) => <label key={c}><input type="checkbox" name="colors" value={c} defaultChecked={glaze?.colors.includes(c)} /><i className="dot" style={{ background: COLORS[c] }} />{c}</label>)}
      </div></fieldset>
      <fieldset><legend>Modifiers</legend><div className="checks">
        {MODIFIERS.map((m) => <label key={m}><input type="checkbox" name="modifiers" value={m} defaultChecked={glaze?.modifiers.includes(m)} />{MODIFIER_LABELS[m] ?? m}</label>)}
      </div></fieldset>
      <label>Swatch colors for chips and previews
        <span className="row"><input name="baseColor" type="color" defaultValue={glaze?.palette.base ?? "#1f5f8b"} aria-label="Base glaze color" /><input name="topColor" type="color" defaultValue={glaze?.palette.top ?? "#bfe0e6"} aria-label="Top glaze color" /></span>
      </label>
      <label>Notes<textarea name="notes" defaultValue={glaze?.notes} rows={3} maxLength={600} placeholder="Application, thickness, firing schedule, what surprised you" /></label>
      <div className="row" style={{ alignItems: "center" }}>
        <button className="btn pri" type="submit" disabled={busy}>{glaze ? (busy ? "Saving…" : "Save changes") : busy ? "Posting…" : "Post glaze"}</button>
        {onCancel && <button className="btn" type="button" onClick={onCancel}>Cancel</button>}
        {error && <span className="err" role="alert">{error}</span>}
      </div>
    </form>
  );
}
