import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import SiteHeader from "@/components/SiteHeader";
import PanelBoard from "@/components/trainer/PanelBoard";
import { useCircuit } from "@/components/trainer/useCircuit";
import { PARTS } from "@/components/trainer/parts";
import { SOCKETS, panelStarter } from "@/components/trainer/panel";

export const Route = createFileRoute("/kit")({
  head: () => ({
    meta: [
      { title: "IC Trainer — Logic Quest" },
      {
        name: "description",
        content:
          "A virtual digital IC trainer: load 74-series chips into four ZIF sockets, patch their legs to switches, lamps and clocks, and watch the logic run.",
      },
    ],
  }),
  component: KitPage,
});

function KitPage() {
  const starter = useMemo(() => panelStarter(), []);
  const circuit = useCircuit(starter.parts, starter.wires);
  const [running, setRunning] = useState(false);
  const [pending, setPending] = useState(null);

  const partsRef = useRef(circuit.parts);
  partsRef.current = circuit.parts;
  const lastRef = useRef({});
  const { flip } = circuit;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const now = Date.now();
      const due = [];
      for (const p of partsRef.current) {
        if (p.type !== "PANEL_CLK") continue;
        const period = 1000 / (p.hz || 1);
        if (now - (lastRef.current[p.id] || 0) >= period / 2) {
          lastRef.current[p.id] = now;
          due.push(p.id);
        }
      }
      if (due.length) flip(due);
    }, 40);
    return () => clearInterval(id);
  }, [running, flip]);

  const insert = (index, type) => {
    const socket = SOCKETS[index];
    setPending((cur) => (cur && cur.part === socket.id ? null : cur));
    if (!type) {
      circuit.replacePart(socket.id, null);
      return;
    }
    const def = PARTS[type];
    circuit.replacePart(socket.id, {
      type,
      x: socket.frame.x + Math.round((socket.frame.w - def.w) / 2),
      y: socket.frame.y + Math.round((socket.frame.h - def.h) / 2),
      value: 0,
      st: {},
    });
  };

  const resetAll = () => {
    const fresh = panelStarter();
    circuit.load(
      fresh.parts.map((p, i) => ({ value: 0, st: {}, ...p, id: p.id || `s${i}` })),
      fresh.wires,
    );
    lastRef.current = {};
    setPending(null);
    setRunning(false);
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-[1780px] px-4 py-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-accent">
              Virtual trainer · ML-222T
            </p>
            <h1 className="mt-2 font-display text-3xl leading-none tracking-tight">IC Trainer</h1>
          </div>
          <p className="max-w-lg text-[13px] leading-relaxed text-muted-foreground">
            Load a chip into any socket, then patch its legs to the switches, lamps, clocks or the
            BCD display. Click one port, then another, to run a wire. Everything runs live.
          </p>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className={
              "rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition " +
              (running
                ? "bg-[hsl(152_45%_40%)] text-white"
                : "bg-primary text-primary-foreground hover:opacity-90")
            }
          >
            {running ? "Stop clocks" : "Run clocks"}
          </button>
          <button
            onClick={resetAll}
            className="rounded-full border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
          >
            Reset
          </button>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {pending
              ? "Now click a port of the other kind"
              : `${circuit.parts.length} parts · ${circuit.wires.length} wires`}
          </span>
        </div>

        <div className="overflow-auto rounded-2xl border border-border bg-[#e9e5d9] no-scrollbar">
          <PanelBoard circuit={circuit} onInsert={insert} pending={pending} setPending={setPending} />
        </div>

        <div className="mt-4 grid gap-x-8 gap-y-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground sm:grid-cols-3">
          <span>Sockets take 74LS00 / 08 / 32 / 86 / 04, the 74LS74 flip-flop, CNT4 and SR4</span>
          <span>Green ports are outputs, red lamps are outputs — a leg can feed several ports</span>
          <span>Hover a wire and click the × to remove it</span>
        </div>
      </div>
    </div>
  );
}