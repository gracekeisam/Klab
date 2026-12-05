const mono = { fontFamily: "'IBM Plex Mono', monospace" };

function Switch({ x, y, label, on }) {
  return (
    <g>
      <rect x={x} y={y} width="60" height="32" rx="9" fill="#16241f" stroke="rgba(232,240,236,0.18)" />
      <text x={x + 12} y={y + 21} fill="#e8f0ec" fontSize="12" style={mono} opacity="0.9">
        {label}
      </text>
      <circle cx={x + 44} cy={y + 16} r="7" fill={on ? "#7fe3a3" : "#26362f"} />
      <circle cx={x + 60} cy={y + 16} r="2.4" fill="#d08a4e" />
    </g>
  );
}

export default function HeroBoard() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 rounded-[32px] bg-primary/[0.06] blur-2xl" />
      <svg viewBox="0 0 520 380" className="relative w-full" role="img" aria-label="A breadboard with switches, gates, a counter and a display">
        <defs>
          <pattern id="lq-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.2" fill="rgba(232,240,236,0.10)" />
          </pattern>
          <linearGradient id="lq-board" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#13211d" />
            <stop offset="100%" stopColor="#0a1210" />
          </linearGradient>
          <radialGradient id="lq-glow">
            <stop offset="0%" stopColor="#8ff0b4" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8ff0b4" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="520" height="380" rx="22" fill="url(#lq-board)" />
        <rect width="520" height="380" rx="22" fill="url(#lq-dots)" />
        <rect x="0.5" y="0.5" width="519" height="379" rx="22" fill="none" stroke="rgba(232,240,236,0.10)" />

        <text x="26" y="38" fill="#d08a4e" fontSize="9" letterSpacing="3" style={mono}>
          BENCH 01
        </text>
        <text x="494" y="38" fill="rgba(232,240,236,0.35)" fontSize="9" letterSpacing="2" textAnchor="end" style={mono}>
          XOR
        </text>

        {/* traces */}
        <path d="M94 90 C120 90 118 106 152 106" stroke="#7fe3a3" strokeWidth="2" fill="none" className="flow-line" opacity="0.85" />
        <path d="M94 152 C120 152 118 128 152 128" stroke="#7fe3a3" strokeWidth="2" fill="none" className="flow-line" opacity="0.85" />
        <path d="M238 117 C272 117 300 117 340 117" stroke="#7fe3a3" strokeWidth="2" fill="none" className="flow-line" opacity="0.85" />
        <path d="M98 278 C122 278 126 278 152 278" stroke="#d08a4e" strokeWidth="2" fill="none" className="flow-line" opacity="0.7" />
        <path d="M272 278 C300 278 306 278 332 278" stroke="#d08a4e" strokeWidth="2" fill="none" className="flow-line" opacity="0.7" />

        <Switch x={34} y={74} label="A" on />
        <Switch x={34} y={136} label="B" on={false} />

        {/* XOR gate */}
        <g transform="translate(158 84)">
          <path d="M6 0 Q44 0 78 33 Q44 66 6 66 Q26 33 6 0 Z" fill="#182620" stroke="#e8f0ec" strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M-2 0 Q18 33 -2 66" fill="none" stroke="#e8f0ec" strokeOpacity="0.45" strokeWidth="1.6" />
          <text x="30" y="38" fill="rgba(232,240,236,0.55)" fontSize="9" letterSpacing="1.5" style={mono}>
            XOR
          </text>
        </g>

        {/* lamp */}
        <circle cx="366" cy="117" r="34" fill="url(#lq-glow)" />
        <circle cx="366" cy="117" r="15" fill="#8ff0b4" />
        <circle cx="366" cy="117" r="15" fill="none" stroke="#0a1210" strokeOpacity="0.4" />
        <text x="366" y="152" fill="rgba(232,240,236,0.5)" fontSize="9" letterSpacing="2" textAnchor="middle" style={mono}>
          Y
        </text>

        {/* clock */}
        <g>
          <rect x="34" y="256" width="64" height="44" rx="9" fill="#16241f" stroke="rgba(232,240,236,0.18)" />
          <path d="M44 288 h8 v-16 h10 v16 h10 v-16 h10" fill="none" stroke="#d08a4e" strokeWidth="2" strokeLinejoin="round" />
          <text x="34" y="318" fill="rgba(232,240,236,0.42)" fontSize="9" letterSpacing="1.6" style={mono}>
            1 Hz
          </text>
        </g>

        {/* counter chip */}
        <g>
          <rect x="152" y="234" width="120" height="92" rx="10" fill="#101c18" stroke="rgba(232,240,236,0.22)" />
          <path d="M196 234 a16 10 0 0 0 32 0" fill="#0a1210" stroke="rgba(232,240,236,0.22)" />
          <text x="212" y="278" fill="#e8f0ec" fontSize="13" letterSpacing="2" textAnchor="middle" style={mono}>
            CNT4
          </text>
          <text x="212" y="296" fill="rgba(232,240,236,0.42)" fontSize="8" letterSpacing="2" textAnchor="middle" style={mono}>
            0 — 9
          </text>
          <circle cx="152" cy="278" r="2.6" fill="#d08a4e" />
          <circle cx="272" cy="278" r="2.6" fill="#d08a4e" />
        </g>

        {/* display */}
        <g>
          <rect x="332" y="240" width="72" height="80" rx="9" fill="#120d0c" stroke="rgba(232,240,236,0.18)" />
          <g stroke="#e0653f" strokeWidth="4" strokeLinecap="round">
            <line x1="346" y1="256" x2="390" y2="256" />
            <line x1="392" y1="260" x2="392" y2="278" />
            <line x1="392" y1="288" x2="392" y2="306" />
            <line x1="346" y1="312" x2="390" y2="312" />
            <line x1="346" y1="284" x2="390" y2="284" />
          </g>
        </g>

        <circle cx="120" cy="90" r="3" fill="#7fe3a3" />
        <circle cx="120" cy="152" r="3" fill="#7fe3a3" />
      </svg>
    </div>
  );
}