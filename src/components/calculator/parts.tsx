"use client";

import { useId } from "react";
import { fmt, type Kind, type Material } from "@/lib/calculator";

/* ---------- Mostre de material ---------- */

export function Swatch({ id, className = "h-10 w-14" }: { id: Material; className?: string }) {
  const brown = "#5b3326";
  const light = "#7a4a38";
  return (
    <svg viewBox="0 0 48 32" className={`${className} shrink-0 rounded-[8px]`} aria-hidden="true">
      <rect width="48" height="32" fill={id === "nu-stiu" ? "#efd3ba" : brown} />
      {id === "tigla-metalica" &&
        [4, 14, 24].map((y) => (
          <path key={y} d={`M0 ${y + 6} q6 -7 12 0 t12 0 t12 0 t12 0`} fill="none" stroke={light} strokeWidth="3" />
        ))}
      {id === "tabla-cutata" && (
        <path d="M0 26 l4 -20 h4 l4 20 h4 l4 -20 h4 l4 20 h4 l4 -20 h4 l4 20 h4" fill="none" stroke={light} strokeWidth="2.4" />
      )}
      {id === "tabla-faltuita" &&
        [8, 20, 32, 44].map((x) => <rect key={x} x={x - 1} y="0" width="2" height="32" fill={light} />)}
      {id === "sindrila-bituminoasa" &&
        [0, 1, 2].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect key={`${r}-${c}`} x={c * 11 - (r % 2) * 5.5 + 1} y={r * 11 + 1} width="9.5" height="9" rx="1.5" fill={light} />
          )),
        )}
      {id === "nu-stiu" && (
        <text x="24" y="23" textAnchor="middle" fontSize="20" fontWeight="800" fill="#4a002a">?</text>
      )}
    </svg>
  );
}

export function GazeboIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10 12 4l10 6" />
      <path d="M5 10v10M19 10v10M12 10v10" />
      <path d="M5 15h14" />
    </svg>
  );
}

/* ---------- Schița tehnică, văzută de sus ---------- */

export function Sketch({ kind, l, w }: { kind: Kind | null; l: number; w: number }) {
  const uid = useId().replace(/:/g, "");
  const ready = l > 0 && w > 0;
  const L = ready ? l : 12;
  const W = ready ? w : 9;
  const gazebo = kind === "foisoare";

  const s = Math.min(290 / L, 180 / W);
  const rw = L * s;
  const rh = W * s;
  const x = 200 - rw / 2;
  const y = 130 - rh / 2;
  const o = gazebo ? 0.3 * s : 0.5 * s; // streașina, la scară
  const cy = y + rh / 2;
  const cx = x + rw / 2;

  // Acoperiș în 4 ape (casă) sau în 2 ape (foișor)
  let lines: string;
  if (gazebo) {
    lines = rw >= rh ? `M${x - o} ${cy}H${x + rw + o}` : `M${cx} ${y - o}V${y + rh + o}`;
  } else if (rw >= rh) {
    const h = rh / 2;
    lines = `M${x} ${y}L${x + h} ${cy}L${x} ${y + rh}M${x + rw} ${y}L${x + rw - h} ${cy}L${x + rw} ${y + rh}M${x + h} ${cy}H${x + rw - h}`;
  } else {
    const h = rw / 2;
    lines = `M${x} ${y}L${cx} ${y + h}L${x + rw} ${y}M${x} ${y + rh}L${cx} ${y + rh - h}L${x + rw} ${y + rh}M${cx} ${y + h}V${y + rh - h}`;
  }

  const posts = gazebo ? [0, 0.5, 1].flatMap((fx) => [0, 1].map((fy) => [x + fx * rw, y + fy * rh])) : [];
  const by = y + rh + o + 22;
  const rx = x + rw + o + 22;

  return (
    <svg viewBox="0 0 400 270" className={`w-full transition-opacity duration-300 ${ready ? "" : "opacity-40"}`} role="img"
      aria-label={ready ? `Schiță văzută de sus: ${fmt(l, 2)} pe ${fmt(w, 2)} metri` : "Schiță exemplu, completează dimensiunile"}>
      <defs>
        <pattern id={`${uid}g`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#fff3e4" strokeOpacity="0.07" />
        </pattern>
        <marker id={`${uid}t`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M2 8 8 2" stroke="#fff3e4" strokeWidth="1.5" />
        </marker>
      </defs>
      <rect width="400" height="270" fill={`url(#${uid}g)`} />
      <rect x={x - o} y={y - o} width={rw + 2 * o} height={rh + 2 * o} fill="#fff3e4" fillOpacity="0.06"
        stroke="#fff3e4" strokeOpacity="0.55" strokeDasharray="5 5" />
      <rect x={x} y={y} width={rw} height={rh} fill="none" stroke="#fff3e4" strokeWidth="2.5" />
      <path d={lines} fill="none" stroke="#f00037" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {posts.map(([px, py], i) => (
        <rect key={i} x={px - 5} y={py - 5} width="10" height="10" fill="#fff3e4" />
      ))}
      <line x1={x} y1={by} x2={x + rw} y2={by} stroke="#fff3e4" markerStart={`url(#${uid}t)`} markerEnd={`url(#${uid}t)`} />
      <text x={cx} y={by - 8} textAnchor="middle" fill="#fff3e4" fontSize="19" fontWeight="700">
        {ready ? `${fmt(l, 2)} m` : "lungime"}
      </text>
      <line x1={rx} y1={y} x2={rx} y2={y + rh} stroke="#fff3e4" markerStart={`url(#${uid}t)`} markerEnd={`url(#${uid}t)`} />
      <text x={rx + 10} y={cy} fill="#fff3e4" fontSize="19" fontWeight="700" dominantBaseline="middle"
        transform={`rotate(90 ${rx + 10} ${cy})`} textAnchor="middle">
        {ready ? `${fmt(w, 2)} m` : "lățime"}
      </text>
    </svg>
  );
}

/* Suprafața afișată mare: „≈ 228 m²” */
export function AreaFigure({ value, className = "" }: { value: number | null; className?: string }) {
  return (
    <p className={`display leading-none tabular-nums ${className}`}>
      {value ? <>≈ {fmt(value)}</> : <span className="text-cream/35">—</span>}
      <span className="ml-2 text-[0.55em] normal-case">m²</span>
    </p>
  );
}
