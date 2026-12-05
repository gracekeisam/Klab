const KIT = [
  { name: "AND · OR · NOT", note: "Discrete gates", tag: "gate" },
  { name: "NAND · NOR", note: "Universal gates", tag: "gate" },
  { name: "XOR · XNOR", note: "Comparison gates", tag: "gate" },
  { name: "74LS00", note: "Quad NAND", tag: "chip" },
  { name: "74LS08 / 32 / 86", note: "Quad AND, OR, XOR", tag: "chip" },
  { name: "74LS04", note: "Hex inverter", tag: "chip" },
  { name: "74LS74", note: "Dual D flip-flop", tag: "chip" },
  { name: "CNT4", note: "Decade counter", tag: "chip" },
  { name: "SR4", note: "4-bit shift register", tag: "chip" },
  { name: "CLOCK", note: "1–8 Hz square wave", tag: "io" },
  { name: "Switches", note: "Logic inputs", tag: "io" },
  { name: "Lamps & display", note: "Hex readout", tag: "io" },
];

export default function KitGrid() {
  return (
    <section className="border-t border-border/70 bg-secondary/40">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              In the box
            </p>
            <h2 className="mt-4 font-display text-3xl tracking-tight sm:text-4xl">
              Every part, already on the bench.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Nothing is locked in the free bench. Experiment, blow up a truth table, rebuild it.
          </p>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {KIT.map((part) => (
            <div key={part.name} className="flex items-center gap-4 bg-card px-5 py-4">
              <span
                className={
                  "h-2 w-2 shrink-0 rounded-full " +
                  (part.tag === "chip"
                    ? "bg-accent"
                    : part.tag === "gate"
                      ? "bg-[hsl(152_45%_45%)]"
                      : "bg-foreground/30")
                }
              />
              <div className="min-w-0">
                <p className="truncate font-mono text-[12px] tracking-tight">{part.name}</p>
                <p className="truncate text-[12px] text-muted-foreground">{part.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}