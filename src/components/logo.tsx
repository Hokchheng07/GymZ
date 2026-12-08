/**
 * GymZ mark: a dumbbell inside a progress ring, with three rising bars
 * underneath for progressive overload. Colours follow the theme.
 */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="GymZ">
      <rect width="64" height="64" rx="16" fill="var(--primary)" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="var(--primary-fg)" strokeOpacity=".28" strokeWidth="3" />
      <path d="M32 10A22 22 0 0 1 54 32" fill="none" stroke="var(--primary-fg)" strokeWidth="3" strokeLinecap="round" />
      <g fill="var(--primary-fg)">
      <rect x="23" y="25" width="18" height="4" rx="2" />
      <rect x="16.5" y="20" width="4.5" height="14" rx="2.25" />
      <rect x="21.5" y="22.5" width="3" height="9" rx="1.5" />
      <rect x="43" y="20" width="4.5" height="14" rx="2.25" />
      <rect x="39.5" y="22.5" width="3" height="9" rx="1.5" />
      <rect x="25" y="42" width="3.5" height="4" rx="1" fillOpacity=".55" />
      <rect x="30.25" y="39" width="3.5" height="7" rx="1" fillOpacity=".8" />
      <rect x="35.5" y="36" width="3.5" height="10" rx="1" />
      </g>
    </svg>
  );
}

export function Wordmark({ className, onPhoto }: { className?: string; onPhoto?: boolean }) {
  return (
    <span className={`font-semibold tracking-tight ${className ?? ""}`}>
      Gym<span className={onPhoto ? "text-white" : "text-primary"}>Z</span>
    </span>
  );
}
