// Brand mark synced with roroRathod/financial-dashboard
export function RoroLogo() {
  return (
    <span className="roro-logo">
      <span className="roro-emblem" aria-hidden="true">
        <svg viewBox="0 0 100 100" width="18" height="18" fill="none">
          <rect x="18" y="52" width="16" height="34" rx="4" fill="#10b981" />
          <rect x="42" y="34" width="16" height="52" rx="4" fill="var(--accent)" opacity="0.82" />
          <rect x="66" y="18" width="16" height="68" rx="4" fill="var(--accent)" />
          <circle cx="74" cy="8" r="5" fill="var(--accent)" />
        </svg>
      </span>
      <span className="roro-wordmark">
        roro
        <span className="roro-dot" aria-hidden="true" />
      </span>
    </span>
  )
}
