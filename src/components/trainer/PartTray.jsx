import { PARTS } from "./parts";

const GROUPS = [
  { id: "io", label: "Instruments" },
  { id: "gate", label: "Gates" },
  { id: "chip", label: "Chips" },
];

export default function PartTray({ palette, onAdd }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {GROUPS.map((group) => {
        const types = palette.filter((t) => PARTS[t] && PARTS[t].group === group.id);
        if (!types.length) return null;
        return (
          <div key={group.id} className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 font-mono text-[8px] uppercase tracking-[0.18em] text-white/25">
              {group.label}
            </span>
            {types.map((type) => (
              <button
                key={type}
                onClick={() => onAdd(type)}
                className="shrink-0 rounded-lg border border-white/10 bg-white/[0.045] px-2.5 py-1.5 font-mono text-[10px] tracking-tight text-white/80 transition hover:border-[hsl(26_62%_60%/0.7)] hover:bg-white/[0.09] hover:text-white"
              >
                {PARTS[type].name}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}