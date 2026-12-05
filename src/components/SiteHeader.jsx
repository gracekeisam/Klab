import { Link } from "@tanstack/react-router";

function LogoMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="24" height="24" rx="7" fill="hsl(var(--primary))" />
      <path d="M7 9h3.2M7 17h3.2" stroke="hsl(var(--cream, 40 30% 90%))" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M10.2 9c2.6 0 3.2 1.6 4.4 3.2 1.2 1.6 1.8 3.2 4.4 3.2" stroke="hsl(152 62% 63%)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M10.2 17c2.6 0 3.2-1.6 4.4-3.2" stroke="hsl(26 62% 60%)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="group flex items-center gap-3">
          <LogoMark />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.26em]">
            Logic Quest
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className="hidden rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground sm:block"
          >
            Quests
          </Link>
          <Link
            to="/kit"
            className="hidden rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground sm:block"
          >
            Kit
          </Link>
          <Link
            to="/trainer"
            className="hidden rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground sm:block"
          >
            Bench
          </Link>
          <Link
            to="/kit"
            className="ml-2 rounded-full bg-primary px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90"
          >
            Open kit
          </Link>
        </nav>
      </div>
    </header>
  );
}