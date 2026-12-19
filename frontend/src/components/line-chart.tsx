interface Series { name: string; color: string; values: number[] }

/** Petit graphique en lignes (SVG) pour des pourcentages de 0 à 100. */
export function LineChart({ series, labels }: { series: Series[]; labels: string[] }) {
  const W = 640, H = 220, L = 36, R = 12, T = 12, B = 28;
  const n = labels.length;
  if (n === 0) return <p className="py-10 text-center text-sm text-slate-400">Aucune mesure enregistrée</p>;
  const x = (i: number) => L + (n === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1));
  const y = (v: number) => T + (1 - Math.min(Math.max(v, 0), 100) / 100) * (H - T - B);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="#e2e8f0" />
            <text x={L - 6} y={y(g) + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{g}%</text>
          </g>
        ))}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth="2" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
            {s.values.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={s.color} />
            ))}
          </g>
        ))}
        <text x={L} y={H - 8} fontSize="10" fill="#94a3b8">{labels[0]}</text>
        {n > 1 && <text x={W - R} y={H - 8} textAnchor="end" fontSize="10" fill="#94a3b8">{labels[n - 1]}</text>}
      </svg>
      <div className="mt-2 flex gap-4 text-xs text-slate-600">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-4 rounded" style={{ background: s.color }} /> {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}
