import { MONO } from "./parts";

const SEGMENTS = {
  0: "abcdef",
  1: "bc",
  2: "abdeg",
  3: "abcdg",
  4: "bcfg",
  5: "acdfg",
  6: "acdefg",
  7: "abc",
  8: "abcdefg",
  9: "abcdfg",
  10: "abcefg",
  11: "cdefg",
  12: "adef",
  13: "bcdeg",
  14: "adefg",
  15: "aefg",
};

const LINES = {
  a: [26, 24, 82, 24],
  b: [86, 28, 86, 60],
  c: [86, 68, 86, 100],
  d: [26, 104, 82, 104],
  e: [22, 68, 22, 100],
  f: [22, 28, 22, 60],
  g: [26, 64, 82, 64],
};

function Switch({ value }) {
  return (
    <svg width="78" height="46" className="overflow-visible">
      <rect x="1" y="1" width="76" height="44" rx="12" fill="#16241f" stroke="hsl(40 30% 90% / 0.2)" />
      <text x="12" y="30" fill="hsl(40 30% 90% / 0.95)" fontSize="16" style={{ fontFamily: MONO }}>
        {value ? "1" : "0"}
      </text>
      <rect x="38" y="14" width="28" height="18" rx="9" fill={value ? "hsl(152 62% 52%)" : "#243430"} />
      <circle cx={value ? 58 : 46} cy="23" r="6" fill="#0b1412" />
      <text x="66" y="11" textAnchor="middle" fill="hsl(40 30% 90% / 0.3)" fontSize="6.5" style={{ fontFamily: MONO }}>
        SW
      </text>
    </svg>
  );
}

function Lamp({ on }) {
  return (
    <svg width="78" height="46" className="overflow-visible">
      <rect x="1" y="1" width="76" height="44" rx="12" fill="#16241f" stroke="hsl(40 30% 90% / 0.2)" />
      {on ? <circle cx="26" cy="23" r="19" fill="hsl(152 62% 60% / 0.16)" /> : null}
      <circle
        cx="26"
        cy="23"
        r="9"
        fill={on ? "hsl(152 62% 62%)" : "#1b2a26"}
        stroke="hsl(40 30% 90% / 0.28)"
        strokeWidth="1.2"
      />
      <text x="46" y="27" fill="hsl(40 30% 90% / 0.5)" fontSize="8" letterSpacing="1" style={{ fontFamily: MONO }}>
        OUT
      </text>
    </svg>
  );
}

function Clock({ value }) {
  return (
    <svg width="106" height="60" className="overflow-visible">
      <rect x="1" y="1" width="104" height="58" rx="12" fill="#16241f" stroke="hsl(40 30% 90% / 0.2)" />
      <path
        d="M16 42 h10 v-20 h13 v20 h13 v-20 h13 v20 h13"
        fill="none"
        stroke={value ? "hsl(26 66% 62%)" : "hsl(26 40% 45% / 0.55)"}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <text x="10" y="15" fill="hsl(40 30% 90% / 0.4)" fontSize="7" letterSpacing="1.4" style={{ fontFamily: MONO }}>
        CLOCK
      </text>
    </svg>
  );
}

function Display({ digit }) {
  const lit = SEGMENTS[digit] || "";
  return (
    <svg width="108" height="130" className="overflow-visible">
      <rect x="1" y="1" width="106" height="128" rx="12" fill="#120d0c" stroke="hsl(40 30% 90% / 0.2)" />
      <g strokeLinecap="round" strokeWidth="6">
        {Object.entries(LINES).map(([key, [x1, y1, x2, y2]]) => (
          <line
            key={key}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={lit.includes(key) ? "hsl(18 78% 58%)" : "hsl(18 30% 20%)"}
          />
        ))}
      </g>
      <text x="54" y="124" textAnchor="middle" fill="hsl(40 30% 90% / 0.28)" fontSize="7" letterSpacing="1.4" style={{ fontFamily: MONO }}>
        HEX
      </text>
    </svg>
  );
}

export default function IoBody({ def, value, lamp, digit }) {
  if (def.type === "INPUT") return <Switch value={value} />;
  if (def.type === "OUTPUT") return <Lamp on={lamp} />;
  if (def.type === "CLOCK") return <Clock value={value} />;
  return <Display digit={digit} />;
}