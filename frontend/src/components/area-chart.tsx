"use client";

import { useId, useRef, useState } from "react";

export interface ChartSeries { name: string; color: string; values: number[] }

const W = 720, H = 280, L = 44, R = 16, T = 16, B = 34;

/** Courbe lissée sans dépassement (interpolation monotone). */
function monotonePath(pts: [number, number][]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  if (n === 2) return `M${pts[0][0]},${pts[0][1]}L${pts[1][0]},${pts[1][1]}`;
  const dx: number[] = [], m: number[] = [], t: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = dx[i];
    d += `C${x0 + h / 3},${y0 + (t[i] * h) / 3},${x1 - h / 3},${y1 - (t[i + 1] * h) / 3},${x1},${y1}`;
  }
  return d;
}

/**
 * Graphique en courbes lissées (valeurs de 0 à 100 %), avec infobulle au survol.
 * La première série est remplie d'un dégradé.
 */
export function AreaChart({ series, labels, titles }: { series: ChartSeries[]; labels: string[]; titles?: string[] }) {
  const gid = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;

  if (n === 0) return null;
  const x = (i: number) => L + (n === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1));
  const y = (v: number) => T + (1 - Math.min(Math.max(v, 0), 100) / 100) * (H - T - B);
  const baseY = y(0);

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const idx = n === 1 ? 0 : Math.round(((px - L) / (W - L - R)) * (n - 1));
    setHover(Math.min(Math.max(idx, 0), n - 1));
  }

  // 5 repères maximum, répartis régulièrement sur l'axe du temps
  const count = Math.min(5, n);
  const ticks = Array.from(new Set(Array.from({ length: count }, (_, k) => (count === 1 ? 0 : Math.round((k * (n - 1)) / (count - 1))))));

  return (
    <div className="relative">
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-pan-y"
        role="img"
        aria-label={`Évolution de ${series.map((s) => s.name).join(" et ")}`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`${gid}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={series[0].color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={series[0].color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="#eceefb" strokeDasharray={g === 0 ? undefined : "3 5"} />
            <text x={L - 10} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#a9a9c0">{g}%</text>
          </g>
        ))}
        {ticks.map((i) => (
          <text key={i} x={x(i)} y={H - 10} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="11" fill="#a9a9c0">
            {labels[i]}
          </text>
        ))}

        {n > 1 && (
          <path
            d={`${monotonePath(series[0].values.map((v, i) => [x(i), y(v)]))}L${x(n - 1)},${baseY}L${x(0)},${baseY}Z`}
            fill={`url(#${gid}-fill)`}
          />
        )}
        {series.map((s) => (
          <g key={s.name}>
            <path d={monotonePath(s.values.map((v, i) => [x(i), y(v)]))} fill="none" stroke={s.color} strokeWidth="3" strokeLinecap="round" />
            {n === 1 && <circle cx={x(0)} cy={y(s.values[0])} r="5" fill={s.color} />}
          </g>
        ))}

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={baseY} stroke="#c9c6ea" strokeDasharray="4 4" />
            {series.map((s) => (
              <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r="6" fill="#fff" stroke={s.color} strokeWidth="3" />
            ))}
          </g>
        )}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 rounded-2xl bg-white px-4 py-3 text-sm shadow-pop"
          style={{ left: `clamp(80px, ${(x(hover) / W) * 100}%, calc(100% - 80px))`, transform: "translateX(-50%)" }}
        >
          <p className="mb-1.5 text-xs font-medium text-muted">{titles?.[hover] ?? labels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex items-center gap-2 font-bold text-ink">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              {s.name} <span className="ml-auto pl-3">{s.values[hover]}%</span>
            </p>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-5 text-xs font-medium text-muted">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} /> {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}
