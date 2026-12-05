import { MONO } from "./parts";

export default function GateBody({ def }) {
  const { w, h, shape, bubble } = def;
  const mid = h / 2;
  const tip =
    shape === "and" ? w * 0.52 + h * 0.46 : shape === "not" ? w * 0.7 : w * 0.72;

  const body =
    shape === "and"
      ? `M8 4 H${w * 0.52} A${h * 0.46} ${h * 0.46} 0 0 1 ${w * 0.52} ${h - 4} H8 Z`
      : shape === "not"
        ? `M10 6 L${w * 0.7} ${mid} L10 ${h - 6} Z`
        : `M8 4 Q${w * 0.46} 4 ${w * 0.72} ${mid} Q${w * 0.46} ${h - 4} 8 ${h - 4} Q${w * 0.26} ${mid} 8 4 Z`;

  const labelX = shape === "and" ? w * 0.3 : shape === "not" ? w * 0.34 : w * 0.3;

  return (
    <svg width={w} height={h} className="overflow-visible">
      {shape === "xor" && (
        <path
          d={`M-1 4 Q${w * 0.2} ${mid} -1 ${h - 4}`}
          fill="none"
          stroke="hsl(40 30% 90% / 0.5)"
          strokeWidth="1.8"
        />
      )}
      <path
        d={body}
        fill="hsl(40 30% 90% / 0.07)"
        stroke="hsl(40 30% 90% / 0.55)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {bubble && <circle cx={tip + 5} cy={mid} r="4.6" fill="hsl(var(--board))" stroke="hsl(40 30% 90% / 0.55)" strokeWidth="1.6" />}
      <line
        x1={bubble ? tip + 9.6 : tip}
        y1={mid}
        x2={w}
        y2={mid}
        stroke="hsl(40 30% 90% / 0.5)"
        strokeWidth="1.8"
      />
      <text
        x={labelX}
        y={mid + 3.5}
        fill="hsl(40 30% 90% / 0.42)"
        fontSize="9"
        letterSpacing="1.4"
        style={{ fontFamily: MONO }}
      >
        {def.name}
      </text>
    </svg>
  );
}