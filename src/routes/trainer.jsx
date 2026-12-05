import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import SiteHeader from "@/components/SiteHeader";
import Bench from "@/components/trainer/Bench";
import KitShowcase from "@/components/trainer/KitShowcase";
import { useCircuit } from "@/components/trainer/useCircuit";
import { ALL_TYPES, PARTS } from "@/components/trainer/parts";

const KEY = "logicquest.bench.v1";

export const Route = createFileRoute("/trainer")({
  head: () => ({
    meta: [
      { title: "The Bench — Logic Quest" },
      {
        name: "description",
        content: "A free digital logic sandbox: every gate, every chip, clocks, counters and a hex display.",
      },
    ],
  }),
  component: TrainerPage,
});

function TrainerPage() {
  const circuit = useCircuit([], []);
  const [ready, setReady] = useState(false);
  const { load } = circuit;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data.parts)) {
          const validParts = data.parts.filter((p) => p && typeof p.id === "string" && PARTS[p.type]);
          const partIds = new Set(validParts.map((p) => p.id));
          const validWires = Array.isArray(data.wires)
            ? data.wires.filter((w) => w && w.from && w.to && partIds.has(w.from.part) && partIds.has(w.to.part))
            : [];
          load(validParts, validWires);
        }
      }
    } catch {
      /* ignore a corrupt save */
    }
    setReady(true);
  }, [load]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      try {
        window.localStorage.setItem(
          KEY,
          JSON.stringify({ parts: circuit.parts, wires: circuit.wires }),
        );
      } catch {
        /* storage full — the bench still works in memory */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [circuit.parts, circuit.wires, ready]);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-accent">
              Free bench · no goal
            </p>
            <h1 className="mt-2 font-display text-3xl leading-none tracking-tight">The Bench</h1>
          </div>
          <p className="max-w-md text-[13px] leading-relaxed text-muted-foreground">
            Click a part to drop it on the board. Click one pin then another to run a wire. Click a
            switch to flip it, or a clock to pulse it. Your circuit is saved here automatically.
          </p>
        </div>

        <Bench circuit={circuit} palette={ALL_TYPES} heightClass="h-[calc(100vh-250px)] min-h-[480px]" />

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <span>Drag a part to move it</span>
          <span>Delete removes the selection</span>
          <span>Run toggles every clock</span>
          <Link to="/" className="text-accent">
            Quests →
          </Link>
        </div>

        <KitShowcase />
      </div>
    </div>
  );
}