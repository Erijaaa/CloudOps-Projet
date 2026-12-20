/** Logo : piles de serveurs dans un nuage stylisé. */
export function LogoMark({ size = 40, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="12" fill={light ? "#ffffff" : "#4b38b3"} />
      <rect x="9" y="10" width="22" height="7" rx="3.5" fill={light ? "#4b38b3" : "#fff"} />
      <rect x="9" y="19" width="22" height="7" rx="3.5" fill={light ? "#4b38b3" : "#fff"} fillOpacity="0.55" />
      <circle cx="14" cy="13.5" r="1.6" fill="#f4572a" />
      <circle cx="14" cy="22.5" r="1.6" fill="#2fcfae" />
      <path d="M12 31h16" stroke="#ff9a6c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark light={light} />
      <div className="leading-tight">
        <p className={`text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-primary"}`}>CloudOps</p>
        <p className={`text-xs font-semibold ${light ? "text-white/70" : "text-coral"}`}>Supervision cloud</p>
      </div>
    </div>
  );
}
