import { Link } from "@tanstack/react-router";
import HeroBoard from "./HeroBoard";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:pt-20">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Digital trainer kit · 10 quests
        </p>
        <h1 className="mt-6 font-display text-[2.75rem] leading-[0.94] tracking-[-0.03em] sm:text-6xl">
          Wire up the logic.
          <br />
          <span className="text-accent">Watch it think.</span>
        </h1>
        <p className="mt-7 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          A working bench for digital electronics. Drop in AND, OR, XOR, XNOR and NOT gates, patch
          real 74-series chips, feed them a clock, and watch counters count and shift registers
          shift — all live.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            to="/quests/$questId"
            params={{ questId: "first-light" }}
            className="rounded-full bg-primary px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90"
          >
            Start quest 01
          </Link>
          <Link
            to="/trainer"
            className="rounded-full border border-border px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] transition hover:border-foreground/40 hover:bg-secondary/60"
          >
            Open the bench
          </Link>
        </div>
        <dl className="mt-12 flex gap-9 border-t border-border/70 pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <div>
            <dt className="text-foreground">7</dt>
            <dd className="mt-1">gates</dd>
          </div>
          <div>
            <dt className="text-foreground">6</dt>
            <dd className="mt-1">chips</dd>
          </div>
          <div>
            <dt className="text-foreground">4</dt>
            <dd className="mt-1">instruments</dd>
          </div>
        </dl>
      </div>
      <HeroBoard />
    </section>
  );
}