import { useEffect, useRef, useState } from "react";
import PartTray from "./PartTray";
import TrainerBoard from "./TrainerBoard";
import { PARTS } from "./parts";

const SPEEDS = [1, 2, 4, 8];

export default function Bench({ circuit, palette, heightClass = "h-[560px]", onReset, resetTick = 0 }) {
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState(null);
  const scrollRef = useRef(null);

  const { toggleClocks, removePart, removeWire, clear, resetState } = circuit;

  useEffect(() => {
    if (!resetTick) return;
    setRunning(false);
    setSelected(null);
    setPending(null);
  }, [resetTick]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => toggleClocks(), Math.round(1000 / speed));
    return () => clearInterval(id);
  }, [running, speed, toggleClocks]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSelected(null);
        setPending(null);
        return;
      }
      if (!selected) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        if (selected.kind === "part") {
          removePart(selected.id);
          setPending((cur) => (cur && cur.part === selected.id ? null : cur));
        } else {
          removeWire(selected.id);
        }
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, removePart, removeWire]);

  const addPart = (type) => {
    const el = scrollRef.current;
    const ox = (el ? el.scrollLeft : 0) + 40;
    const oy = (el ? el.scrollTop : 0) + 40;
    const def = PARTS[type];
    const boxes = circuit.parts
      .filter((p) => PARTS[p.type])
      .map((p) => ({ x: p.x, y: p.y, w: PARTS[p.type].w, h: PARTS[p.type].h }));
    const free = (x, y) =>
      !boxes.some((o) => x < o.x + o.w + 14 && x + def.w + 14 > o.x && y < o.y + o.h + 14 && y + def.h + 14 > o.y);

    const stepX = def.w + 70;
    const stepY = def.h + 80;
    const maxCols = Math.max(1, Math.floor(((el ? el.clientWidth : 900) - 80) / stepX));
    const spots = [];
    for (let row = 0; row <= 5; row++) {
      for (let col = 0; col < maxCols; col++) spots.push([col, row]);
    }

    let x = Math.max(16, Math.round(ox));
    let y = Math.max(16, Math.round(oy));
    for (const [col, row] of spots) {
      const nx = Math.max(16, Math.round(ox + col * stepX));
      const ny = Math.max(16, Math.round(oy + row * stepY));
      if (free(nx, ny)) {
        x = nx;
        y = ny;
        break;
      }
    }
    circuit.addPart(type, x, y);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[hsl(var(--board))] shadow-[0_30px_70px_-50px_rgba(10,20,18,0.9)]">
      <div className="border-b border-white/10 px-3 pb-2 pt-2.5">
        <PartTray palette={palette} onAdd={addPart} />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-white/[0.07] bg-black/20 px-3 py-1.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
          {pending
            ? "Now click a pin of the opposite kind"
            : selected
              ? selected.kind === "part"
                ? "Drag to move · Delete to remove"
                : "Wire selected · Delete to remove"
              : "Click a pin, then another pin, to run a wire"}
        </span>
        <span className="font-mono text-[9px] text-white/25">
          {circuit.parts.length} parts · {circuit.wires.length} wires
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 rounded-lg border border-white/10 p-0.5">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={
                  "rounded px-1.5 py-1 font-mono text-[9px] transition " +
                  (speed === s ? "bg-white/15 text-white" : "text-white/45 hover:text-white/80")
                }
              >
                {s}×
              </button>
            ))}
          </div>
          <button
            onClick={() => setRunning((r) => !r)}
            className={
              "rounded-lg px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] transition " +
              (running
                ? "bg-[hsl(152_62%_45%)] text-[#08130f]"
                : "border border-white/15 text-white/70 hover:text-white")
            }
          >
            {running ? "Running" : "Run"}
          </button>
          <button
            onClick={() => {
              if (onReset) onReset();
              else resetState();
              setRunning(false);
              setSelected(null);
              setPending(null);
            }}
            className="rounded-lg border border-white/15 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/60 transition hover:text-white"
          >
            Reset
          </button>
          <button
            onClick={() => {
              clear();
              setSelected(null);
              setPending(null);
            }}
            className="rounded-lg border border-white/15 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/60 transition hover:border-[hsl(0_65%_50%/0.6)] hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      <div ref={scrollRef} className={"overflow-auto board-surface no-scrollbar " + heightClass}>
        <TrainerBoard
          circuit={circuit}
          selected={selected}
          setSelected={setSelected}
          pending={pending}
          setPending={setPending}
        />
      </div>
    </div>
  );
}