import GateBody from "./GateBody";
import ChipBody from "./ChipBody";
import IoBody from "./IoBody";

export default function PartView({ part, def, out, vals, selected, pending, onPointerDown, onPin, onDelete }) {
  const body =
    def.group === "gate" ? (
      <GateBody def={def} />
    ) : def.group === "chip" ? (
      <ChipBody def={def} />
    ) : (
      <IoBody def={def} part={part} value={part.value} lamp={vals.y} digit={out[part.id]?.v ?? 0} />
    );

  return (
    <div
      className="absolute select-none"
      data-part-type={part.type}
      data-part-id={part.id}
      style={{ left: part.x, top: part.y, width: def.w, height: def.h, touchAction: "none" }}
      onPointerDown={(e) => onPointerDown(e, part)}
    >
      <div
        className="h-full w-full rounded-xl transition-shadow"
        style={{
          boxShadow: selected ? "0 0 0 1.5px hsl(26 62% 60%), 0 12px 30px -18px rgba(0,0,0,0.9)" : "none",
        }}
      >
        {body}
      </div>

      {selected && (
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(part.id);
          }}
          className="absolute -right-2.5 -top-2.5 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold text-white shadow-md"
          style={{ background: "hsl(0 65% 48%)" }}
          aria-label="Remove part"
        >
          ×
        </button>
      )}

      {def.pins.map((pin) => {
        const isPending = pending && pending.part === part.id && pending.pin === pin.id;
        const v = vals[pin.id] ?? 0;
        if (pin.dir === "pwr") {
          return (
            <span
              key={pin.id}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: pin.x - 3,
                top: pin.y - 3,
                width: 6,
                height: 6,
                background: "hsl(26 62% 60% / 0.55)",
              }}
            />
          );
        }
        return (
          <button
            key={pin.id}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onPin(part, pin);
            }}
            title={`${pin.label || pin.id}${pin.num ? " · pin " + pin.num : ""}`}
            aria-label={`${def.name} ${pin.label || pin.id}`}
            className={"absolute grid place-items-center rounded-full " + (isPending ? "pin-pending" : "")}
            style={{
              left: pin.x - 8,
              top: pin.y - 8,
              width: 16,
              height: 16,
              cursor: "crosshair",
            }}
          >
            <span
              className="block rounded-full transition-transform hover:scale-125"
              style={{
                width: 11,
                height: 11,
                border: "2px solid hsl(170 24% 7%)",
                background: isPending
                  ? "hsl(26 62% 60%)"
                  : v
                    ? "hsl(152 62% 58%)"
                    : "hsl(200 12% 32%)",
                boxShadow: v ? "0 0 8px hsl(152 62% 58% / 0.6)" : "none",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}