import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" className="fill-forest" />
      <circle cx="32" cy="32" r="18" fill="none" className="stroke-mint" strokeWidth="5" />
      <path d="M32 32V20M32 32l9 6" className="stroke-primary" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-lg font-bold tracking-[0.18em] text-forest">DEYORA</span>
    </Link>
  );
}
