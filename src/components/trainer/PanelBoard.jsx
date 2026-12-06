import { useRef, useState } from "react";
import { PARTS } from "./parts";
import PanelNode from "./PanelNode";
import { PANEL, SECTIONS, SOCKETS, CHIP_TYPES } from "./panel";

const LINE = "#d9d4c6";
const FACE = "#f8f6ef";
const MUTED = "#8a8f86";
const INK = "#2f3632";

function pinPos(part, pinId) {
  const def = PARTS[part.type];
  const pin = def.pins.find((p) => p.id === pinId);
  if (!pin) return { x: part.x, y: part.y, side: 1 };
  return { x: part.x + pin.x, y: part.y + pin.y, side: pin.x <= def.w / 2 ? -1 : 1 };
}

function wireRoute(a, b, cards = []) {
  const stub = 16;
  const ax = a.x + a.side * stub;
  const dy = b.y - a.y;

  const sampleLine = (pts, pFrom, pTo) => {
    const dist = Math.hypot(pTo[0] - pFrom[0], pTo[1] - pFrom[1]);
    const steps = Math.max(1, Math.ceil(dist / 8));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      pts.push([pFrom[0] + (pTo[0] - pFrom[0]) * t, pFrom[1] + (pTo[1] - pFrom[1]) * t]);
    }
  };

  let d;
  const pts = [[a.x, a.y]];

  if (Math.abs(dy) < 1.5) {
    d = `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
    sampleLine(pts, [a.x, a.y], [b.x, b.y]);
  } else {
    const sx = b.x > ax ? 1 : -1;
    const sy = dy > 0 ? 1 : -1;
    const r = Math.min(11, Math.abs(b.x - ax) / 2, Math.abs(dy) / 2);

    const p0 = [a.x, a.y];
    const p1 = [ax - a.side * r, a.y];
    const c1 = [ax, a.y];
    const p2 = [ax, a.y + sy * r];
    const p3 = [ax, b.y - sy * r];
    const c2 = [ax, b.y];
    const p4 = [ax + sx * r, b.y];
    const p5 = [b.x, b.y];

    d = [
      `M ${p0[0]} ${p0[1]}`,
      `L ${p1[0]} ${p1[1]}`,
      `Q ${c1[0]} ${c1[1]} ${p2[0]} ${p2[1]}`,
      `L ${p3[0]} ${p3[1]}`,
      `Q ${c2[0]} ${c2[1]} ${p4[0]} ${p4[1]}`,
      `L ${p5[0]} ${p5[1]}`,
    ].join(" ");

    const pushQuad = (q0, qc, q1) => {
      for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const u = 1 - t;
        pts.push([
          u * u * q0[0] + 2 * u * t * qc[0] + t * t * q1[0],
          u * u * q0[1] + 2 * u * t * qc[1] + t * t * q1[1],
        ]);
      }
    };

    sampleLine(pts, p0, p1);
    pushQuad(p1, c1, p2);
    sampleLine(pts, p2, p3);
    pushQuad(p3, c2, p4);
    sampleLine(pts, p4, p5);
  }

  let total = 0;
  const dists = [0];
  for (let i = 0; i < pts.length - 1; i++) {
    total += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    dists.push(total);
  }

  const isCovered = (x, y) =>
    cards.some((c) => x >= c.x - 4 && x <= c.x + c.w + 4 && y >= c.y - 4 && y <= c.y + c.h + 4);

  const half = total / 2;
  let best = null;
  let bestScore = Infinity;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    if (isCovered(x, y)) continue;
    const score = Math.abs(dists[i] - half);
    if (score < bestScore) {
      bestScore = score;
      best = pts[i];
    }
  }

  if (!best) {
    let idx = 0;
    for (let i = 0; i < dists.length; i++) {
      if (Math.abs(dists[i] - half) < Math.abs(dists[idx] - half)) idx = i;
    }
    best = pts[idx];
  }

  return { d, mx: best[0], my: best[1] };
}

function wirePath(a, b) {
  return wireRoute(a, b).d;
}

export default function PanelBoard({ circuit, onInsert, pending, setPending }) {
  const { parts, wires, out } = circuit;
  const canvasRef = useRef(null);
  const [cursor, setCursor] = useState(null);
  const [hoverWire, setHoverWire] = useState(null);

  const byId = new Map(parts.map((p) => [p.id, p]));

  const valueOf = (part, pin) => {
    if (pin.dir === "out") return out[part.id] ? out[part.id][pin.id] ?? 0 : 0;
    const wire = wires.find((w) => w.to.part === part.id && w.to.pin === pin.id);
    return wire ? (out[wire.from.part] ? out[wire.from.part][wire.from.pin] ?? 0 : 0) : pin.def ?? 0;
  };

  const handlePin = (part, pin) => {
    if (!pending) {
      setPending({ part: part.id, pin: pin.id, dir: pin.dir });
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

  const handleBody = (part) => {
    if (part.momentary || part.type === "PANEL_CLK") circuit.pulse(part.id);
    else circuit.setValue(part.id, part.value ? 0 : 1);
  };

  const pendingPart = pending ? byId.get(pending.part) : null;

  const cards = parts
    .filter((p) => PARTS[p.type])
    .map((p) => ({ x: p.x, y: p.y, w: PARTS[p.type].w, h: PARTS[p.type].h }));

  const routed = wires
    .map((wire) => {
      const from = byId.get(wire.from.part);
      const to = byId.get(wire.to.part);
      if (!from || !to) return null;
      const a = pinPos(from, wire.from.pin);
      const b = pinPos(to, wire.to.pin);
      const { d, mx, my } = wireRoute(a, b, cards);
      return {
        id: wire.id,
        d,
        high: (out[from.id] ? out[from.id][wire.from.pin] : 0) === 1,
        mx,
        my,
      };
    })
    .filter(Boolean)
    .sort((p, q) => Number(p.high) - Number(q.high));

  const pendingFrom = pendingPart ? pinPos(pendingPart, pending.pin) : null;
  const pendingPath =
    pendingFrom && cursor
      ? wirePath(pendingFrom, { x: cursor.x, y: cursor.y, side: pendingFrom.side })
      : null;

  return (
    <div
      ref={canvasRef}
      className="relative"
      style={{ width: PANEL.w, height: PANEL.h }}
      onPointerMove={(e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onPointerDown={(e) => {
        if (e.target === canvasRef.current) setPending(null);
      }}
    >
      <svg width={PANEL.w} height={PANEL.h} className="absolute inset-0">
        <rect width={PANEL.w} height={PANEL.h} rx="18" fill="#e9e5d9" />
        <rect x="10" y="10" width={PANEL.w - 20} height={PANEL.h - 20} rx="12" fill="#f2efe6" stroke="#d5cfc0" />

        <text x="40" y="46" fill={INK} fontSize="17" letterSpacing="4" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          DIGITAL IC TRAINER
        </text>
        <text x="40" y="64" fill={MUTED} fontSize="8" letterSpacing="3" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          LOGIC GATES · FLIP-FLOPS · COUNTERS · SHIFT REGISTERS
        </text>
        <circle cx={PANEL.w - 52} cy="40" r="6" fill="#3aa76d" />
        <text x={PANEL.w - 66} y="44" textAnchor="end" fill={MUTED} fontSize="8" letterSpacing="2.5" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          POWER
        </text>

        {SECTIONS.map((s) => (
          <g key={s.label}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="10" fill={FACE} stroke={LINE} />
            <text
              x={s.x + 14}
              y={s.y + 17}
              fill={MUTED}
              fontSize="8"
              letterSpacing="2.2"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {s.label}
            </text>
          </g>
        ))}

        <text x="1424" y="150" fill={INK} fontSize="10" letterSpacing="2" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          +5V / GND
        </text>
        <text x="1424" y="172" fill={MUTED} fontSize="8" letterSpacing="1.6" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          SUPPLIED INTERNALLY
        </text>
        <text x="1424" y="206" fill={MUTED} fontSize="8" letterSpacing="1.6" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          PATCH WIRES: CLICK
        </text>
        <text x="1424" y="220" fill={MUTED} fontSize="8" letterSpacing="1.6" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          A PORT, THEN ANOTHER
        </text>

        {routed.map((wire) => {
          const showDelete = hoverWire === wire.id;
          return (
            <g
              key={wire.id}
              onMouseEnter={() => setHoverWire(wire.id)}
              onMouseLeave={() => setHoverWire(null)}
              opacity={hoverWire && !showDelete ? 0.2 : 1}
            >
              <path
                d={wire.d}
                fill="none"
                stroke="transparent"
                strokeWidth="18"
                style={{ pointerEvents: "stroke", cursor: "pointer" }}
              />
              <path
                d={wire.d}
                fill="none"
                stroke="#f7f4ec"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pointerEvents: "none" }}
              />
              <path
                d={wire.d}
                fill="none"
                stroke={wire.high ? "#2f9e63" : "#c3bdac"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ pointerEvents: "none" }}
              />
              {showDelete && (
                <g
                  style={{ cursor: "pointer" }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    circuit.removeWire(wire.id);
                    setHoverWire(null);
                  }}
                >
                  <circle cx={wire.mx} cy={wire.my} r="9" fill="#dc4b3e" />
                  <path
                    d={`M${wire.mx - 3} ${wire.my - 3} l6 6 M${wire.mx + 3} ${wire.my - 3} l-6 6`}
                    stroke="white"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          );
        })}

        {pendingPath && (
          <path
            d={pendingPath}
            fill="none"
            stroke="#c4703a"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 4"
          />
        )}
      </svg>

      {SOCKETS.map((s) => {
        const chip = byId.get(s.id);
        return (
          <div key={s.id}>
            <div
              className="absolute rounded-xl"
              style={{
                left: s.frame.x,
                top: s.frame.y,
                width: s.frame.w,
                height: s.frame.h,
                background: "#313a35",
                border: "1px solid #1d2420",
                boxShadow: "inset 0 2px 8px rgba(0,0,0,0.35)",
              }}
            >
              <div
                className="absolute rounded-lg"
                style={{
                  left: 8,
                  top: 8,
                  right: 8,
                  bottom: 8,
                  background: "#272f2a",
                  border: "1px solid #3d463f",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 12,
                  bottom: 8,
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 8,
                  letterSpacing: 2,
                  color: "#8b938c",
                }}
              >
                {s.label} · ZIF
              </span>
              {!chip && (
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "grid",
                    placeItems: "center",
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 10,
                    letterSpacing: 3,
                    color: "#79817a",
                  }}
                >
                  EMPTY
                </span>
              )}
            </div>

            {chip && (
              <PanelNode
                part={chip}
                def={PARTS[chip.type]}
                socket={s}
                out={out}
                pending={pending}
                valueOf={valueOf}
                onPin={handlePin}
                onBody={handleBody}
              />
            )}

            <select
              value={chip ? chip.type : ""}
              onChange={(e) => onInsert(s.index, e.target.value)}
              aria-label={`Insert IC in ${s.label}`}
              className="absolute rounded-md bg-white px-2 py-1 font-mono text-[10px] shadow-sm outline-none"
              style={{
                left: s.frame.x,
                top: s.frame.y + s.frame.h + 8,
                width: s.frame.w,
                border: "1px solid #cfc9ba",
                color: INK,
              }}
            >
              <option value="">— insert an IC —</option>
              {CHIP_TYPES.map((t) => (
                <option key={t} value={t}>
                  {PARTS[t].name} · {PARTS[t].sub}
                </option>
              ))}
            </select>
          </div>
        );
      })}

      {parts
        .filter((p) => !SOCKETS.some((s) => s.id === p.id))
        .map((part) => {
          const def = PARTS[part.type];
          if (!def) return null;
          return (
            <PanelNode
              key={part.id}
              part={part}
              def={def}
              out={out}
              pending={pending}
              valueOf={valueOf}
              onPin={handlePin}
              onBody={handleBody}
            />
          );
        })}
    </div>
  );
}