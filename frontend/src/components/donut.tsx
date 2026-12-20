export interface DonutSegment { label: string; value: number; color: string }

/** Anneau de répartition avec extrémités arrondies et total au centre. */
export function Donut({ segments, centerLabel }: { segments: DonutSegment[]; centerLabel: string }) {
  const R = 70, STROKE = 20, C = 2 * Math.PI * R;
  const total = segments.reduce((s, x) => s + x.value, 0);
  const active = segments.filter((s) => s.value > 0);
  const GAP = active.length > 1 ? STROKE + 6 : 0;

  let offset = 0;
  return (
    <div className="relative mx-auto h-48 w-48">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" role="img" aria-label={`${total} ${centerLabel}`}>
        <circle cx="100" cy="100" r={R} fill="none" stroke="#f0f1fb" strokeWidth={STROKE} />
        {total > 0 &&
          active.map((s) => {
            const full = (s.value / total) * C;
            const len = Math.max(full - GAP, 0.01);
            const start = offset + GAP / 2;
            offset += full;
            return (
              <circle
                key={s.label}
                cx="100" cy="100" r={R} fill="none"
                stroke={s.color} strokeWidth={STROKE}
                strokeLinecap={active.length > 1 ? "round" : "butt"}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-start}
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold text-ink">{total}</span>
        <span className="text-xs font-medium text-muted">{centerLabel}</span>
      </div>
    </div>
  );
}
