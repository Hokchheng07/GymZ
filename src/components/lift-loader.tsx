/**
 * A figure pressing a barbell overhead, on a loop. Pure SVG + CSS, colours follow the theme.
 * With reduced motion it holds the lockout pose instead of moving.
 */
export function LiftLoader({ size = 96, label = "Loading" }: { size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label} className="lift-loader">
      {/* floor shadow */}
      <ellipse cx="60" cy="110" rx="26" ry="3.5" fill="var(--fg)" opacity="0.08" className="lift-shadow" />
      <g stroke="var(--fg)" strokeWidth="5" strokeLinecap="round" fill="none">
        {/* legs */}
        <path d="M60 82 L51 108" />
        <path d="M60 82 L69 108" />
        {/* torso */}
        <path d="M60 54 L60 84" />
        {/* shoulders */}
        <path d="M50 55 L70 55" />
      </g>
      {/* head */}
      <circle cx="60" cy="40" r="7.5" fill="var(--fg)" className="lift-head" />
      {/* arms: grow from the shoulders as the bar goes up */}
      <g stroke="var(--fg)" strokeWidth="4.5" strokeLinecap="round">
        <line x1="49" y1="55" x2="47" y2="25" className="lift-arm" />
        <line x1="71" y1="55" x2="73" y2="25" className="lift-arm" />
      </g>
      {/* barbell */}
      <g className="lift-bar">
        <rect x="26" y="22.5" width="68" height="4" rx="2" fill="var(--fg)" />
        <rect x="24" y="14" width="7" height="21" rx="2.5" fill="var(--primary)" />
        <rect x="18" y="16.5" width="5" height="16" rx="2" fill="var(--primary)" opacity="0.75" />
        <rect x="89" y="14" width="7" height="21" rx="2.5" fill="var(--primary)" />
        <rect x="97" y="16.5" width="5" height="16" rx="2" fill="var(--primary)" opacity="0.75" />
      </g>
    </svg>
  );
}

/** Full-area loading state: the lifter plus a short line of text. */
export function LiftLoading({ text = "Warming up…" }: { text?: string }) {
  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3" aria-busy="true">
      <LiftLoader size={88} />
      <p className="text-sm font-medium text-muted">{text}</p>
    </div>
  );
}
