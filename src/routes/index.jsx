import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Hero from "@/components/home/Hero";
import QuestMap from "@/components/home/QuestMap";
import KitGrid from "@/components/home/KitGrid";
import { getSolved } from "@/lib/progress";
import { QUESTS } from "@/lib/quests";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Logic Quest — Digital Trainer Kit" },
      {
        name: "description",
        content:
          "LogicLab allows users to learn about various logic gates through guided quests and build and test their own circuits on the virtual IC trainer kit and sandbox bench.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const [solved, setSolved] = useState([]);

  useEffect(() => {
    setSolved(getSolved());
  }, []);

  const done = solved.length;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <Hero />

      <div className="border-y border-border/70 bg-secondary/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Progress · {done} / {QUESTS.length} quests solved
          </p>
          <div className="flex items-center gap-1.5">
            {QUESTS.map((q) => (
              <span
                key={q.id}
                title={q.title}
                className={
                  "h-1.5 w-6 rounded-full " +
                  (solved.includes(q.id) ? "bg-[hsl(152_45%_45%)]" : "bg-foreground/15")
                }
              />
            ))}
          </div>
        </div>
      </div>

      <QuestMap solved={solved} />
      <KitGrid />

      <section className="border-t border-border/70">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-14 text-primary-foreground sm:px-14">
            <div className="pointer-events-none absolute inset-0 opacity-[0.13]">
              <div className="h-full w-full bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-[length:22px_22px]" />
            </div>
            <div className="relative max-w-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] opacity-60">
                No quest, no goal
              </p>
              <h2 className="mt-4 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                Just you, a tray of parts, and an empty board.
              </h2>
              <p className="mt-4 text-sm leading-relaxed opacity-70">
                Build a 4-bit adder. Chain two counters. Make an eight-step sequencer. The bench
                doesn't grade you.
              </p>
              <Link
                to="/trainer"
                className="mt-8 inline-block rounded-full bg-primary-foreground px-6 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-primary transition hover:opacity-90"
              >
                Open the bench
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}