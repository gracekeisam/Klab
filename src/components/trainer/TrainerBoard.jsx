import { useEffect, useRef, useState } from "react";
import { CANVAS, PARTS } from "./parts";
import PartView from "./PartView";

function pinPos(part, pinId) {
  const def = PARTS[part.type];
  const pin = def.pins.find((p) => p.id === pinId);
  if (!pin) return { x: part.x, y: part.y, side: 1 };
  return { x: part.x + pin.x, y: part.y + pin.y, side: pin.x <= def.w / 2 ? -1 : 1 };
}

function wireRoute(a, b) {
  const dx = Math.max(46, Math.abs(b.x - a.x) * 0.45);
  const c1x = a.x + a.side * dx;
  const c2x = b.x + b.side * dx;
  return {
    d: `M ${a.x} ${a.y} C ${c1x} ${a.y} ${c2x} ${b.y} ${b.x} ${b.y}`,
    mx: 0.125 * a.x + 0.375 * c1x + 0.375 * c2x + 0.125 * b.x,
    my: 0.5 * (a.y + b.y),
  };
}

function wirePath(a, b) {
  return wireRoute(a, b).d;
}

export default function TrainerBoard({ circuit, selected, setSelected, pending, setPending }) {
  const { parts, wires, out } = circuit;
  const canvasRef = useRef(null);
  const [cursor, setCursor] = useState(null);
  const [drag, setDrag] = useState(null);
  const [hoverWire, setHoverWire] = useState(null);
  const movedRef = useRef(false);

  useEffect(() => {
    if (!drag) return;
    const move = (e) => {
      if (!canvasRef.current) return;
      if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 4) {
        movedRef.current = true;
      }
      const rect = canvasRef.current.getBoundingClientRect();
      const x = Math.round(e.clientX - rect.left - drag.offX);
      const y = Math.round(e.clientY - rect.top - drag.offY);
      circuit.movePart(
        drag.id,
        Math.max(0, Math.min(CANVAS.w - 60, x)),
        Math.max(0, Math.min(CANVAS.h - 60, y)),
      );
    };
    const up = () => setDrag(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [drag, circuit.movePart]);

  const handlePartDown = (e, part) => {
    if (e.button !== 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    movedRef.current = false;
    setSelected({ kind: "part", id: part.id });
    setDrag({
      id: part.id,
      offX: e.clientX - rect.left - part.x,
      offY: e.clientY - rect.top - part.y,
      startX: e.clientX,
      startY: e.clientY,
    });
  };

  const handlePartClick = (part) => {
    if (movedRef.current) return;
    if (part.type === "INPUT") circuit.setValue(part.id, part.value ? 0 : 1);
    else if (part.type === "CLOCK") circuit.pulse(part.id);
  };

  const handlePin = (part, pin) => {
    if (!pending) {
      if (pin.dir === "in" || pin.dir === "out") setPending({ part: part.id, pin: pin.id, dir: pin.dir });
      return;
    }
    if (pending.part === part.id && pending.pin === pin.id) {
      setPending(null);
      return;
    }
    if (pending.dir === pin.dir) {
      if (pending.dir === "in") {
        const pendingSrc = wires.find((w) => w.to.part === pending.part && w.to.pin === pending.pin);
        if (pendingSrc) {
          circuit.connect(pendingSrc.from, { part: part.id, pin: pin.id });
          setPending(null);
          return;
        }
        const targetSrc = wires.find((w) => w.to.part === part.id && w.to.pin === pin.id);
        if (targetSrc) {
          circuit.connect(targetSrc.from, { part: pending.part, pin: pending.pin });
          setPending(null);
          return;
        }
        circuit.connect({ part: pending.part, pin: pending.pin }, { part: part.id, pin: pin.id });
        setPending(null);
        return;
      }
      setPending({ part: part.id, pin: pin.id, dir: pin.dir });
      return;
    }
    const from = pending.dir === "out" ? pending : { part: part.id, pin: pin.id };
    const to = pending.dir === "out" ? { part: part.id, pin: pin.id } : pending;
    circuit.connect(from, to);
    setPending(null);
  };

  const valuesFor = (part) => {
    const def = PARTS[part.type];
    const res = {};
    for (const pin of def.pins) {
      if (pin.dir === "out") {
        res[pin.id] = out[part.id] ? out[part.id][pin.id] : 0;
      } else {
        const wire = wires.find((w) => w.to.part === part.id && w.to.pin === pin.id);
        res[pin.id] = wire
          ? out[wire.from.part]
            ? out[wire.from.part][wire.from.pin] ?? 0
            : 0
          : pin.def ?? 0;
      }
    }
    return res;
  };

  const pendingPart = pending ? parts.find((p) => p.id === pending.part) : null;

  return (
    <div
      ref={canvasRef}
      className="relative"
      style={{ width: CANVAS.w, height: CANVAS.h }}
      onPointerMove={(e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onPointerDown={(e) => {
        if (e.target === canvasRef.current) {
          setSelected(null);
          setPending(null);
        }
      }}
    >
      <svg width={CANVAS.w} height={CANVAS.h} className="absolute inset-0">
        {wires.map((wire) => {
          const from = parts.find((p) => p.id === wire.from.part);
          const to = parts.find((p) => p.id === wire.to.part);
          if (!from || !to) return null;
          const a = pinPos(from, wire.from.pin);
          const b = pinPos(to, wire.to.pin);
          const { d, mx, my } = wireRoute(a, b);
          const high = (out[from.id] ? out[from.id][wire.from.pin] : 0) === 1;
          const isSel = selected && selected.kind === "wire" && selected.id === wire.id;
          const showDelete = hoverWire === wire.id || isSel;
          return (
            <g
              key={wire.id}
              onMouseEnter={() => setHoverWire(wire.id)}
              onMouseLeave={() => setHoverWire(null)}
            >
              <path
                d={d}
                fill="none"
                stroke="transparent"
                strokeWidth="18"
                style={{ pointerEvents: "stroke", cursor: "pointer" }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelected({ kind: "wire", id: wire.id });
                }}
              />
              <path
                d={d}
                fill="none"
                stroke={high ? "hsl(152 62% 56%)" : "hsl(40 30% 90% / 0.3)"}
                strokeWidth={isSel ? 3.4 : 2.2}
                strokeLinecap="round"
                style={{ pointerEvents: "none" }}
              />
              {showDelete && (
                <g
                  style={{ cursor: "pointer" }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    circuit.removeWire(wire.id);
                    setHoverWire(null);
                    setSelected(null);
                  }}
                >
                  <circle cx={mx} cy={my} r="10" fill="hsl(0 65% 46%)" />
                  <path
                    d={`M${mx - 3.5} ${my - 3.5} l7 7 M${mx + 3.5} ${my - 3.5} l-7 7`}
                    stroke="white"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          );
        })}

        {pending && cursor && pendingPart && (
          <path
            d={wirePath(pinPos(pendingPart, pending.pin), {
              x: cursor.x,
              y: cursor.y,
              side: pinPos(pendingPart, pending.pin).side === 1 ? -1 : 1,
            })}
            fill="none"
            stroke="hsl(26 62% 60%)"
            strokeWidth="2"
            strokeDasharray="5 6"
          />
        )}
      </svg>

      {parts.map((part) => {
        const def = PARTS[part.type];
        if (!def) return null;
        return (
          <div key={part.id} onClick={() => handlePartClick(part)}>
            <PartView
              part={part}
              def={def}
              out={out}
              vals={valuesFor(part)}
              selected={selected && selected.kind === "part" && selected.id === part.id}
              pending={pending}
              onPointerDown={handlePartDown}
              onPin={handlePin}
              onDelete={(id) => {
                circuit.removePart(id);
                setPending((cur) => (cur && cur.part === id ? null : cur));
                setSelected(null);
              }}
            />
          </div>
        );
      })}
    </div>
  );
}