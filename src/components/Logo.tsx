export function BromoteMark({ className = "", color = "var(--accent)" }: { className?: string; color?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Abstract geometric B - two stacked lobes, flat left / rounded right, flat fill */}
      <path d="M4.5 3.5h8.2a4.9 4.9 0 0 1 0 9.8H4.5V3.5Z" fill={color} />
      <path d="M4.5 15.2h10.9a5.9 5.9 0 0 1 0 11.8H4.5v-11.8Z" fill={color} />
    </svg>
  );
}

export function BromoteLogo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#" aria-label="Bromote home" className="group flex items-center gap-2.5">
      <BromoteMark className="h-7 w-7" />
      {!compact && (
        <span className="text-[26px] font-bold tracking-tight text-[var(--ink)]">Bromote</span>
      )}
    </a>
  );
}

export function XLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93Z" />
    </svg>
  );
}
