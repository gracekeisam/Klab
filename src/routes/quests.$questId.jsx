import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import SiteHeader from "@/components/SiteHeader";
import Bench from "@/components/trainer/Bench";
import KitShowcase from "@/components/trainer/KitShowcase";
import { useCircuit } from "@/components/trainer/useCircuit";
import { PARTS } from "@/components/trainer/parts";
import { getQuest, nextQuest, QUESTS, CHAPTERS } from "@/lib/quests";
import { checkQuest } from "@/lib/checkQuest";
import { markSolved, isSolved } from "@/lib/progress";

export const Route = createFileRoute("/quests/$questId")({
  head: ({ params }) => {
    const quest = getQuest(params.questId);
    return {
      meta: [
        { title: `${quest ? quest.title : "Quest"} — Logic Quest` },
        { name: "description", content: quest ? quest.brief : "A digital logic quest." },
      ],
    };
  },
  component: QuestPage,
});

function QuestPage() {
  const { questId } = Route.useParams();
  const quest = getQuest(questId);

  if (!quest) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <div className="mx-auto max-w-lg px-6 py-32 text-center">
          <h1 className="font-display text-3xl">No such quest</h1>
          <Link to="/" className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            ← Back to the map
          </Link>
        </div>
      </div>
    );
  }

  return <QuestRunner key={quest.id} quest={quest} />;
}

function TruthTable({ goal }) {
  const labels = "ABCD".slice(0, goal.inputs).split("");
  return (
    <table className="w-full font-mono text-[11px]">
      <thead>
        <tr className="text-muted-foreground">
          {labels.map((l) => (
            <th key={l} className="pb-1.5 text-left font-normal">
              {l}
            </th>
          ))}
          <th className="pb-1.5 text-left font-normal text-accent">
            {goal.outputs > 1 ? "Y3 Y2 Y1 Y0" : "Y"}
          </th>
        </tr>
      </thead>
      <tbody>
        {goal.table.map((row, i) => (
          <tr key={i} className="border-t border-border/60">
            {row.slice(0, goal.inputs).map((v, j) => (
              <td key={j} className="py-1 text-foreground/80">
                {v}
              </td>
            ))}
            <td className="py-1 tracking-[0.2em] text-accent">{row.slice(goal.inputs).join(" ")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function QuestRunner({ quest }) {
  const circuit = useCircuit(quest.starter || [], []);
  const [result, setResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedBefore, setSolvedBefore] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const next = nextQuest(quest.id);

  useEffect(() => {
    setSolvedBefore(isSolved(quest.id));
  }, [quest.id]);
  const chapter = CHAPTERS.find((c) => c.id === quest.chapter);

  const check = () => {
    const r = checkQuest(quest, circuit.parts, circuit.wires);
    setResult(r);
    if (r.ok) {
      markSolved(quest.id);
      setSolvedBefore(true);
    }
  };

  const resetAll = () => {
    circuit.load(
      (quest.starter || []).map((p, i) => ({ id: `s${i}`, type: p.type, x: p.x, y: p.y, value: 0, st: {} })),
      [],
    );
    setResult(null);
    setResetTick((n) => n + 1);
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground"
          >
            ← All quests
          </Link>
          <div className="flex items-center gap-3">
            {solvedBefore && (
              <span className="rounded-full bg-[hsl(152_45%_45%/0.14)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[hsl(152_45%_30%)]">
                Solved
              </span>
            )}
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Quest {String(quest.n).padStart(2, "0")} / {QUESTS.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
          <aside className="flex min-w-0 flex-col gap-5">
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-accent">
                {chapter ? `${chapter.label} · ${chapter.title}` : "Quest"}
              </p>
              <h1 className="mt-2.5 font-display text-3xl leading-none tracking-tight">{quest.title}</h1>
              <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">{quest.brief}</p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {quest.parts.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground"
                  >
                    {PARTS[t] ? PARTS[t].name : t}
                  </span>
                ))}
              </div>
            </div>

            {quest.goal.kind === "truth" && (
              <div className="rounded-2xl border border-border bg-card p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
                  Target
                </p>
                <div className="mt-3">
                  <TruthTable goal={quest.goal} />
                </div>
              </div>
            )}

            {quest.goal.kind === "ticks" && (
              <div className="rounded-2xl border border-border bg-card p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">
                  Target
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                  {quest.goal.ticks.length} clock pulse{quest.goal.ticks.length > 1 ? "s" : ""}, checked
                  lamp by lamp at each edge.
                </p>
              </div>
            )}

            <button
              onClick={() => setShowHint((s) => !s)}
              className="rounded-xl border border-dashed border-border px-4 py-2.5 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:border-foreground/30 hover:text-foreground"
            >
              {showHint ? quest.hint : "Show a hint"}
            </button>

            <div className="flex gap-2">
              <button
                onClick={check}
                className="flex-1 rounded-xl bg-primary px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90"
              >
                Check circuit
              </button>
              <button
                onClick={resetAll}
                className="rounded-xl border border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
              >
                Reset
              </button>
            </div>

            {result && (
              <div
                className={
                  "rounded-2xl border p-5 " +
                  (result.ok
                    ? "border-[hsl(152_45%_45%/0.4)] bg-[hsl(152_45%_45%/0.08)]"
                    : "border-[hsl(26_62%_50%/0.35)] bg-[hsl(26_62%_50%/0.07)]")
                }
              >
                <p
                  className={
                    "font-mono text-[9px] uppercase tracking-[0.24em] " +
                    (result.ok ? "text-[hsl(152_45%_32%)]" : "text-accent")
                  }
                >
                  {result.ok ? "Passed" : "Not yet"}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-foreground/80">{result.message}</p>
                {result.ok && next && (
                  <Link
                    to="/quests/$questId"
                    params={{ questId: next.id }}
                    className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground"
                  >
                    Next: {next.title} →
                  </Link>
                )}
                {result.ok && !next && (
                  <Link
                    to="/trainer"
                    className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground"
                  >
                    Open the free bench →
                  </Link>
                )}
              </div>
            )}
          </aside>

          <div className="min-w-0">
            <Bench
              circuit={circuit}
              palette={quest.parts}
              heightClass="h-[520px] lg:h-[calc(100vh-232px)]"
              onReset={resetAll}
              resetTick={resetTick}
            />
            <KitShowcase />
          </div>
        </div>
      </div>
    </div>
  );
}