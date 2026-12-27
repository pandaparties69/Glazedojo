import type { Glaze } from "../lib/types";
import { timeAgo } from "../lib/format";
import { PhotoZoom } from "./PhotoZoom";
import { Pot } from "./Pot";

export function GlazeDetail({ glaze, actions }: { glaze: Glaze; actions?: React.ReactNode }) {
  return (
    <div className="dg">
      {glaze.photoUrl ? <PhotoZoom src={glaze.photoUrl} title={glaze.title} /> : <span className="pic"><Pot glaze={glaze} /></span>}
      <div className="db">
        <h2>{glaze.title}</h2>
        <div className="layers">Shared by {glaze.author} · {timeAgo(glaze.createdAt)}{glaze.editedAt && <span title={`Edited ${timeAgo(glaze.editedAt)}`}> · edited</span>} · ▲ {glaze.votes} · {glaze.kind}</div>
        <div>
          <strong>Layers, bottom coat first</strong>
          <ol>{glaze.layers.map((l, i) => <li key={i}>{l.brand} {l.name}, {l.coats} coat{l.coats === 1 ? "" : "s"}</li>)}</ol>
        </div>
        <dl>
          <dt>{glaze.clays.length > 1 ? "Mixed clays" : "Clay body"}</dt><dd>{glaze.clays.join(" + ")}</dd>
          <dt>Cone</dt><dd>{glaze.cone}, {glaze.atmosphere.toLowerCase()}</dd>
          <dt>Modifiers</dt><dd>{glaze.modifiers.join(", ") || "None"}</dd>
          <dt>Colors</dt><dd>{glaze.colors.join(", ") || "Not set"}</dd>
        </dl>
        {glaze.notes && <p style={{ margin: 0 }}>{glaze.notes}</p>}
        {actions}
      </div>
    </div>
  );
}
