import ChipBody from "./ChipBody";
import IoBody from "./IoBody";

const CARD = "#fffdf7";
const EDGE = "#d9d4c6";
const MUTED = "#82887f";

export function Port({ x, y, dir, value, pending, title, onClick }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      title={title}
      aria-label={title}
      className={"absolute grid place-items-center rounded-full " + (pending ? "pin-pending" : "")}
      style={{ left: x - 9, top: y - 9, width: 18, height: 18, cursor: "crosshair" }}
    >
      <span
        className="block rounded-full"
        style={{
          width: 12,
          height: 12,
          border: "2px solid #232a26",
          background: pending ? "#d08a4e" : value ? "#4ade80" : dir === "out" ? "#e6e1d3" : "#cfcabb",
          boxShadow: value ? "0 0 8px rgba(74,222,128,0.8)" : "none",
        }}
      />
    </button>
  );
}

const cardStyle = (part, def) => ({
  position: "absolute",
  left: part.x,
  top: part.y,
  width: def.w,
  height: def.h,
  background: CARD,
  border: `1px solid ${EDGE}`,
  borderRadius: 7,
  boxShadow: "0 1px 2px rgba(28,34,31,0.07)",
  cursor: "pointer",
  userSelect: "none",
});

function Switch({ part, def, high, onBody }) {
  if (part.momentary) {
    return (
      <div onClick={() => onBody(part)} style={{ ...cardStyle(part, def), borderRadius: 999 }}>
        <span
          style={{
            position: "absolute",
            left: 9,
            top: 9,
            width: 22,
            height: 22,
            borderRadius: 11,
            background: high ? "#3aa76d" : "#ded9cb",
            border: "1px solid #c6c0b1",
            boxShadow: high ? "0 0 10px rgba(58,167,109,0.7)" : "none",
          }}
        />
        <span style={{ position: "absolute", left: 34, top: 15, fontFamily: "monospace", fontSize: 9, color: MUTED }}>
          {part.label}
        </span>
      </div>
    );
  }
  return (
    <div onClick={() => onBody(part)} style={cardStyle(part, def)}>
      <span style={{ position: "absolute", left: 5, top: 3, fontFamily: "monospace", fontSize: 9, color: MUTED }}>
        {part.label}
      </span>
      <span
        style={{
          position: "absolute",
          left: 5,
          bottom: 7,
          width: 22,
          height: 9,
          borderRadius: 5,
          background: high ? "#3aa76d" : "#ded9cb",
          border: "1px solid #c6c0b1",
        }}
      />
      <span
        style={{
          position: "absolute",
          left: high ? 16 : 7,
          bottom: 8,
          width: 7,
          height: 7,
          borderRadius: 4,
          background: "#fff",
          boxShadow: "0 1px 1px rgba(0,0,0,0.2)",
        }}
      />
    </div>
  );
}

function Lamp({ part, def, high }) {
  return (
    <div style={cardStyle(part, def)}>
      <span
        style={{
          position: "absolute",
          left: 17,
          top: 12,
          width: 15,
          height: 15,
          borderRadius: 8,
          background: high ? "#ef4444" : "#e7e1d3",
          border: "1px solid #d3ccbc",
          boxShadow: high ? "0 0 12px rgba(239,68,68,0.85)" : "none",
        }}
      />
      <span style={{ position: "absolute", right: 5, top: 3, fontFamily: "monospace", fontSize: 9, color: MUTED }}>
        {part.label}
      </span>
    </div>
  );
}

function Clock({ part, def, high, onBody }) {
  return (
    <div onClick={() => onBody(part)} style={{ ...cardStyle(part, def), background: "#f2f0e7" }}>
      <svg width={def.w} height={def.h} style={{ position: "absolute", left: 0, top: 0 }}>
        <path
          d="M10 32 h7 v-16 h8 v16 h8 v-16 h8 v16 h7"
          fill="none"
          stroke={high ? "#c4703a" : "#b9b3a2"}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span style={{ position: "absolute", left: 8, top: 3, fontFamily: "monospace", fontSize: 8.5, color: MUTED }}>
        {part.label}
      </span>
    </div>
  );
}

export default function PanelNode({ part, def, socket, out, pending, valueOf, onPin, onBody }) {
  const ports = def.pins.map((pin) => (
    <Port
      key={pin.id}
      x={part.x + pin.x}
      y={part.y + pin.y}
      dir={pin.dir}
      value={valueOf(part, pin)}
      pending={pending && pending.part === part.id && pending.pin === pin.id}
      title={`${socket ? socket.label : part.label || def.name} ${pin.label || pin.id}`}
      onClick={() => onPin(part, pin)}
    />
  ));

  let body = null;
  if (socket) {
    body = (
      <div className="absolute" style={{ left: part.x, top: part.y }}>
        <ChipBody def={def} />
      </div>
    );
  } else if (part.type === "PANEL_IN") {
    body = <Switch part={part} def={def} high={part.value ? 1 : 0} onBody={onBody} />;
  } else if (part.type === "PANEL_OUT") {
    body = <Lamp part={part} def={def} high={(out[part.id] ? out[part.id].y : 0) === 1} />;
  } else if (part.type === "PANEL_CLK") {
    body = <Clock part={part} def={def} high={part.value ? 1 : 0} onBody={onBody} />;
  } else {
    body = (
      <div className="absolute" style={{ left: part.x, top: part.y }}>
        <IoBody def={def} digit={out[part.id] ? out[part.id].v ?? 0 : 0} />
      </div>
    );
  }

  return (
    <>
      {body}
      {ports}
    </>
  );
}