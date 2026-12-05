import { MONO } from "./parts";

export default function ChipBody({ def }) {
  const { w, h, pins, name, sub } = def;
  return (
    <svg width={w} height={h} className="overflow-visible">
      <rect
        x="16"
        y="6"
        width={w - 32}
        height={h - 12}
        rx="9"
        fill="#101b18"
        stroke="hsl(40 30% 90% / 0.24)"
        strokeWidth="1.2"
      />
      <path
        d={`M${w / 2 - 15} 6 a15 10 0 0 0 30 0`}
        fill="#08100e"
        stroke="hsl(40 30% 90% / 0.2)"
        strokeWidth="1.2"
      />
      {pins.map((p) => {
        const left = p.x === 0;
        return (
          <g key={p.id}>
            <line
              x1={left ? 0 : w}
              y1={p.y}
              x2={left ? 16 : w - 16}
              y2={p.y}
              stroke="hsl(26 62% 60% / 0.45)"
              strokeWidth="2"
            />
            <rect
              x={left ? 0 : w - 7}
              y={p.y - 3.5}
              width="7"
              height="7"
              rx="1.5"
              fill="hsl(26 62% 60% / 0.7)"
            />
            {p.num && (
              <text
                x={left ? 11 : w - 11}
                y={p.y - 5}
                textAnchor="middle"
                fill="hsl(26 62% 62% / 0.6)"
                fontSize="6.5"
                style={{ fontFamily: MONO }}
              >
                {p.num}
              </text>
            )}
          </g>
        );
      })}
      <text
        x={w / 2}
        y={h / 2 - 3}
        textAnchor="middle"
        fill="hsl(40 30% 90% / 0.92)"
        fontSize="13"
        letterSpacing="1.6"
        style={{ fontFamily: MONO }}
      >
        {name}
      </text>
      <text
        x={w / 2}
        y={h / 2 + 12}
        textAnchor="middle"
        fill="hsl(40 30% 90% / 0.36)"
        fontSize="7.5"
        letterSpacing="1.2"
        style={{ fontFamily: MONO }}
      >
        {sub}
      </text>
      {pins.map((p) => {
        if (!p.label) return null;
        const left = p.x === 0;
        return (
          <text
            key={p.id + "-l"}
            x={left ? 23 : w - 23}
            y={p.y + 3.2}
            textAnchor={left ? "start" : "end"}
            fill="hsl(40 30% 90% / 0.6)"
            fontSize="8.5"
            style={{ fontFamily: MONO }}
          >
            {p.label}
          </text>
        );
      })}
    </svg>
  );
}