import { useId } from "react";
import type { Glaze } from "../lib/types";

function rng(seed: string) {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
}
const VASE = "M72 34Q72 24 82 24L118 24Q128 24 128 34L126 52Q170 82 168 138Q166 188 132 200L68 200Q34 188 32 138Q30 82 74 52Z";

/** Illustrated test pot drawn from the glaze's palette, used when there is no photo. */
export function Pot({ glaze }: { glaze: Glaze }) {
  const uid = useId().replace(/:/g, "");
  const { base, top, clay, speckle, crackle, drip } = glaze.palette;
  const r = rng(glaze.id);
  const y0 = 62 + r() * 14;
  let edge = "M20 0L180 0L180 70";
  for (let x = 180; x > 20; ) {
    const nx = Math.max(20, x - 10 - r() * 14);
    const d = r() < 0.45 ? drip * (0.4 + r()) : r() * 10;
    edge += `Q${(x + nx) / 2} ${y0 + d + 8} ${nx} ${y0 + r() * 8}`;
    x = nx;
  }
  edge += "Z";
  const specks = speckle ? Array.from({ length: 70 }, () => [30 + r() * 140, 30 + r() * 165, 0.6 + r() * 1.3]) : [];
  let cracks = "";
  if (crackle) for (let k = 0; k < 26; k++) {
    let px = 34 + r() * 132, py = 40 + r() * 150;
    cracks += `M${px.toFixed(1)} ${py.toFixed(1)}`;
    for (let s = 0; s < 4; s++) { px += r() * 22 - 11; py += r() * 22 - 11; cracks += `L${px.toFixed(1)} ${py.toFixed(1)}`; }
  }
  const id = (s: string) => `${uid}${s}`;
  return (
    <svg viewBox="0 0 200 210" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Illustrated test pot: ${glaze.title}`}>
      <defs>
        <linearGradient id={id("bg")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(top, 0.82)} /><stop offset="1" stopColor={shade(base, 0.7)} /></linearGradient>
        <linearGradient id={id("b")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(base, 0.18)} /><stop offset="1" stopColor={shade(base, -0.18)} /></linearGradient>
        <linearGradient id={id("t")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(top, 0.1)} /><stop offset="1" stopColor={top} /></linearGradient>
        <linearGradient id={id("s")} x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".38" /></linearGradient>
        <clipPath id={id("c")}><path d={VASE} /></clipPath>
      </defs>
      <rect width="200" height="210" fill={`url(#${id("bg")})`} />
      <rect y="176" width="200" height="34" fill={shade(base, 0.55)} opacity=".6" />
      <ellipse cx="104" cy="201" rx="70" ry="7" fill="#000" opacity=".18" />
      <g clipPath={`url(#${id("c")})`}>
        <rect width="200" height="210" fill={`url(#${id("b")})`} />
        <path d={edge} fill={`url(#${id("t")})`} opacity=".93" />
        {specks.map(([cx, cy, rr], i) => <circle key={i} cx={cx} cy={cy} r={rr} fill={shade(clay, -0.55)} opacity=".7" />)}
        {cracks && <path d={cracks} stroke={shade(base, -0.6)} strokeWidth=".7" fill="none" opacity=".55" />}
        <rect y="186" width="200" height="20" fill={clay} />
        <path d="M0 186Q50 185 100 186T200 186" stroke={shade(base, -0.35)} strokeWidth="2" fill="none" />
        <rect width="200" height="210" fill={`url(#${id("s")})`} />
        <ellipse cx="66" cy="112" rx="10" ry="46" fill="#fff" opacity=".22" />
        <ellipse cx="62" cy="100" rx="3" ry="22" fill="#fff" opacity=".45" />
      </g>
      <ellipse cx="100" cy="27" rx="25" ry="4" fill={shade(top, -0.45)} />
    </svg>
  );
}

export function GlazePicture({ glaze }: { glaze: Glaze }) {
  // eslint-disable-next-line @next/next/no-img-element
  return glaze.photoUrl ? <img src={glaze.photoUrl} alt={`Photo: ${glaze.title}`} /> : <Pot glaze={glaze} />;
}
