import { Link } from "@tanstack/react-router";
import { CHAPTERS, QUESTS } from "@/lib/quests";

function QuestCard({ quest, index, solved }) {
  const unlocked = index === 0 || solved[index - 1];

  const inner = (
    <>
      <div className="flex items-start justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {String(quest.n).padStart(2, "0")}
        </span>
        <span
          className={
            "rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] " +
            (solved[index]
              ? "bg-[hsl(152_45%_45%/0.14)] text-[hsl(152_45%_32%)]"
              : unlocked
                ? "bg-secondary text-muted-foreground"
                : "text-muted-foreground/60")
          }
        >
          {solved[index] ? "Solved" : unlocked ? "Open" : "Locked"}
        </span>
      </div>
      <h4 className="mt-5 font-display text-xl tracking-tight">{quest.title}</h4>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{quest.tagline}</p>
    </>
  );

  if (!unlocked) {
    return (
      <div className="cursor-not-allowed rounded-2xl border border-border/60 bg-card/40 p-5 opacity-55">
        {inner}
      </div>
    );
  }

  return (
    <Link
      to="/quests/$questId"
      params={{ questId: quest.id }}
      className="group rounded-2xl border border-border bg-card p-5 transition duration-300 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[0_18px_40px_-28px_rgba(15,30,26,0.55)]"
    >
      {inner}
      <span className="mt-5 inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-accent opacity-0 transition group-hover:opacity-100">
        Open →
      </span>
    </Link>
  );
}

export default function QuestMap({ solved = [] }) {
  const isSolved = (q) => solved.includes(q.id);

  return (
    <section id="quests" className="border-t border-border/70">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              The quest map
            </p>
            <h2 className="mt-4 font-display text-3xl tracking-tight sm:text-4xl">
              Ten builds, one bench.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Each quest hands you a goal and the parts to reach it. Your circuit is checked against
            the real truth table — no shortcuts.
          </p>
        </div>

        <div className="mt-14 space-y-14">
          {CHAPTERS.map((chapter) => {
            const list = QUESTS.filter((q) => q.chapter === chapter.id);
            return (
              <div key={chapter.id}>
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-border/70 pb-4">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-accent">
                    {chapter.label}
                  </span>
                  <h3 className="font-display text-xl tracking-tight">{chapter.title}</h3>
                  <p className="text-[13px] text-muted-foreground">{chapter.blurb}</p>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((quest) => (
                    <QuestCard
                      key={quest.id}
                      quest={quest}
                      index={QUESTS.indexOf(quest)}
                      solved={QUESTS.map(isSolved)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}