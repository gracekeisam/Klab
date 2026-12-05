export const CANVAS = { w: 2400, h: 1500 };

const b = (v) => (v ? 1 : 0);
const AND = (a, c) => b(a) & b(c);
const OR = (a, c) => b(a) | b(c);
const XOR = (a, c) => b(a) ^ b(c);
const NOT = (a) => (b(a) ? 0 : 1);
const NAND = (a, c) => (AND(a, c) ? 0 : 1);
const NOR = (a, c) => (OR(a, c) ? 0 : 1);
const XNOR = (a, c) => (XOR(a, c) ? 0 : 1);

function gate({ type, name, w, h, shape, bubble, fn, unary }) {
  const pins = unary
    ? [
        { id: "a", label: "A", dir: "in", x: 0, y: h / 2, def: 0 },
        { id: "y", label: "Y", dir: "out", x: w, y: h / 2 },
      ]
    : [
        { id: "a", label: "A", dir: "in", x: 0, y: Math.round(h * 0.3), def: 0 },
        { id: "b", label: "B", dir: "in", x: 0, y: Math.round(h * 0.7), def: 0 },
        { id: "y", label: "Y", dir: "out", x: w, y: h / 2 },
      ];
  return {
    type,
    name,
    group: "gate",
    w,
    h,
    shape,
    bubble: !!bubble,
    pins,
    eval: ({ get }) => ({ y: fn(get("a"), get("b")) }),
  };
}

function dipChip({ type, name, sub, specs }) {
  const perSide = specs.length / 2;
  const W = 216;
  const H = 30 + perSide * 26;
  const pins = specs.map((s) => {
    const left = s.n <= perSide;
    const idx = left ? s.n - 1 : s.n - perSide - 1;
    return {
      id: "p" + s.n,
      label: s.label,
      dir: s.dir,
      def: s.def ?? 0,
      num: s.n,
      x: left ? 0 : W,
      y: 30 + (left ? idx : perSide - 1 - idx) * 26,
    };
  });
  return { type, name, sub, group: "chip", w: W, h: H, pins };
}

function moduleChip({ type, name, sub, ins, outs }) {
  const W = 196;
  const rows = Math.max(ins.length, outs.length);
  const H = 40 + rows * 30;
  const pins = [];
  ins.forEach((s, i) =>
    pins.push({ id: s.id, label: s.label, dir: "in", def: s.def ?? 0, x: 0, y: 34 + i * 30 }),
  );
  outs.forEach((s, i) =>
    pins.push({ id: s.id, label: s.label, dir: "out", x: W, y: 34 + i * 30 }),
  );
  return { type, name, sub, group: "chip", w: W, h: H, pins };
}

const QUAD = [
  { n: 1, label: "1A", dir: "in" },
  { n: 2, label: "1B", dir: "in" },
  { n: 3, label: "1Y", dir: "out" },
  { n: 4, label: "2A", dir: "in" },
  { n: 5, label: "2B", dir: "in" },
  { n: 6, label: "2Y", dir: "out" },
  { n: 7, label: "GND", dir: "pwr" },
  { n: 8, label: "3Y", dir: "out" },
  { n: 9, label: "3A", dir: "in" },
  { n: 10, label: "3B", dir: "in" },
  { n: 11, label: "4Y", dir: "out" },
  { n: 12, label: "4A", dir: "in" },
  { n: 13, label: "4B", dir: "in" },
  { n: 14, label: "VCC", dir: "pwr" },
];

function quadEval(fn) {
  return ({ get }) => ({
    p3: fn(get("p1"), get("p2")),
    p6: fn(get("p4"), get("p5")),
    p8: fn(get("p9"), get("p10")),
    p11: fn(get("p12"), get("p13")),
  });
}

export const PARTS = {
  INPUT: {
    type: "INPUT",
    name: "Switch",
    group: "io",
    w: 78,
    h: 46,
    pins: [{ id: "y", label: "Y", dir: "out", x: 78, y: 23 }],
    eval: ({ part }) => ({ y: part.value ? 1 : 0 }),
  },
  CLOCK: {
    type: "CLOCK",
    name: "Clock",
    group: "io",
    w: 106,
    h: 60,
    pins: [{ id: "y", label: "Y", dir: "out", x: 106, y: 30 }],
    eval: ({ part }) => ({ y: part.value ? 1 : 0 }),
  },
  OUTPUT: {
    type: "OUTPUT",
    name: "Lamp",
    group: "io",
    w: 78,
    h: 46,
    pins: [{ id: "y", label: "Y", dir: "in", x: 0, y: 23, def: 0 }],
    eval: ({ get }) => ({ y: get("y") }),
  },
  DISPLAY: {
    type: "DISPLAY",
    name: "Display",
    group: "io",
    w: 108,
    h: 130,
    pins: [
      { id: "A", label: "A", dir: "in", x: 0, y: 28, def: 0 },
      { id: "B", label: "B", dir: "in", x: 0, y: 56, def: 0 },
      { id: "C", label: "C", dir: "in", x: 0, y: 84, def: 0 },
      { id: "D", label: "D", dir: "in", x: 0, y: 112, def: 0 },
    ],
    eval: ({ get }) => ({ v: get("A") + 2 * get("B") + 4 * get("C") + 8 * get("D") }),
  },

  PANEL_IN: {
    type: "PANEL_IN",
    name: "Input",
    group: "io",
    w: 50,
    h: 40,
    pins: [{ id: "y", label: "Y", dir: "out", x: 50, y: 20 }],
    eval: ({ part }) => ({ y: part.value ? 1 : 0 }),
  },
  PANEL_OUT: {
    type: "PANEL_OUT",
    name: "Output",
    group: "io",
    w: 50,
    h: 40,
    pins: [{ id: "y", label: "Y", dir: "in", x: 0, y: 20, def: 0 }],
    eval: ({ get }) => ({ y: get("y") }),
  },
  PANEL_CLK: {
    type: "PANEL_CLK",
    name: "Clock",
    group: "io",
    w: 56,
    h: 44,
    pins: [{ id: "y", label: "Y", dir: "out", x: 56, y: 22 }],
    eval: ({ part }) => ({ y: part.value ? 1 : 0 }),
  },

  AND: gate({ type: "AND", name: "AND", w: 104, h: 76, shape: "and", fn: AND }),
  OR: gate({ type: "OR", name: "OR", w: 104, h: 76, shape: "or", fn: OR }),
  NAND: gate({ type: "NAND", name: "NAND", w: 104, h: 76, shape: "and", bubble: true, fn: NAND }),
  NOR: gate({ type: "NOR", name: "NOR", w: 104, h: 76, shape: "or", bubble: true, fn: NOR }),
  XOR: gate({ type: "XOR", name: "XOR", w: 104, h: 76, shape: "xor", fn: XOR }),
  XNOR: gate({ type: "XNOR", name: "XNOR", w: 104, h: 76, shape: "xor", bubble: true, fn: XNOR }),
  NOT: gate({ type: "NOT", name: "NOT", w: 88, h: 64, shape: "not", bubble: true, fn: NOT, unary: true }),

  "7400": {
    ...dipChip({ type: "7400", name: "74LS00", sub: "QUAD NAND", specs: QUAD }),
    eval: quadEval(NAND),
  },
  "7408": {
    ...dipChip({ type: "7408", name: "74LS08", sub: "QUAD AND", specs: QUAD }),
    eval: quadEval(AND),
  },
  "7432": {
    ...dipChip({ type: "7432", name: "74LS32", sub: "QUAD OR", specs: QUAD }),
    eval: quadEval(OR),
  },
  "7486": {
    ...dipChip({ type: "7486", name: "74LS86", sub: "QUAD XOR", specs: QUAD }),
    eval: quadEval(XOR),
  },
  "7404": {
    ...dipChip({
      type: "7404",
      name: "74LS04",
      sub: "HEX INVERTER",
      specs: [
        { n: 1, label: "1A", dir: "in" },
        { n: 2, label: "1Y", dir: "out" },
        { n: 3, label: "2A", dir: "in" },
        { n: 4, label: "2Y", dir: "out" },
        { n: 5, label: "3A", dir: "in" },
        { n: 6, label: "3Y", dir: "out" },
        { n: 7, label: "GND", dir: "pwr" },
        { n: 8, label: "4Y", dir: "out" },
        { n: 9, label: "4A", dir: "in" },
        { n: 10, label: "5Y", dir: "out" },
        { n: 11, label: "5A", dir: "in" },
        { n: 12, label: "6Y", dir: "out" },
        { n: 13, label: "6A", dir: "in" },
        { n: 14, label: "VCC", dir: "pwr" },
      ],
    }),
    eval: ({ get }) => ({
      p2: NOT(get("p1")),
      p4: NOT(get("p3")),
      p6: NOT(get("p5")),
      p8: NOT(get("p9")),
      p10: NOT(get("p11")),
      p12: NOT(get("p13")),
    }),
  },
  "7474": {
    ...dipChip({
      type: "7474",
      name: "74LS74",
      sub: "DUAL D FLIP-FLOP",
      specs: [
        { n: 1, label: "1CLR", dir: "in", def: 1 },
        { n: 2, label: "1D", dir: "in" },
        { n: 3, label: "1CLK", dir: "in" },
        { n: 4, label: "1PRE", dir: "in", def: 1 },
        { n: 5, label: "1Q", dir: "out" },
        { n: 6, label: "1Q̅", dir: "out" },
        { n: 7, label: "GND", dir: "pwr" },
        { n: 8, label: "2Q̅", dir: "out" },
        { n: 9, label: "2Q", dir: "out" },
        { n: 10, label: "2PRE", dir: "in", def: 1 },
        { n: 11, label: "2CLK", dir: "in" },
        { n: 12, label: "2D", dir: "in" },
        { n: 13, label: "2CLR", dir: "in", def: 1 },
        { n: 14, label: "VCC", dir: "pwr" },
      ],
    }),
    eval: ({ get, state }) => {
      if (get("p1") === 0) state.q1 = 0;
      else if (get("p4") === 0) state.q1 = 1;
      if (get("p13") === 0) state.q2 = 0;
      else if (get("p10") === 0) state.q2 = 1;
      const q1 = state.q1 ?? 0;
      const q2 = state.q2 ?? 0;
      return { p5: q1, p6: q1 ? 0 : 1, p9: q2, p8: q2 ? 0 : 1 };
    },
    edges: ["p3", "p11"],
    edge: ({ get, state, pin }) => {
      if (pin === "p3") state.q1 = get("p2") ? 1 : 0;
      if (pin === "p11") state.q2 = get("p12") ? 1 : 0;
    },
  },
  CNT4: {
    ...moduleChip({
      type: "CNT4",
      name: "CNT4",
      sub: "DECADE COUNTER",
      ins: [
        { id: "CLK", label: "CLK" },
        { id: "RST", label: "RST" },
      ],
      outs: [
        { id: "QA", label: "QA" },
        { id: "QB", label: "QB" },
        { id: "QC", label: "QC" },
        { id: "QD", label: "QD" },
      ],
    }),
    eval: ({ state }) => {
      const c = state.c ?? 0;
      return { QA: c & 1, QB: (c >> 1) & 1, QC: (c >> 2) & 1, QD: (c >> 3) & 1 };
    },
    edges: ["CLK"],
    edge: ({ get, state }) => {
      state.c = get("RST") ? 0 : ((state.c ?? 0) + 1) % 10;
    },
  },
  SR4: {
    ...moduleChip({
      type: "SR4",
      name: "SR4",
      sub: "SHIFT REGISTER",
      ins: [
        { id: "CLK", label: "CLK" },
        { id: "SER", label: "SER" },
      ],
      outs: [
        { id: "QA", label: "QA" },
        { id: "QB", label: "QB" },
        { id: "QC", label: "QC" },
        { id: "QD", label: "QD" },
      ],
    }),
    eval: ({ state }) => {
      const v = state.b ?? 0;
      return { QA: v & 1, QB: (v >> 1) & 1, QC: (v >> 2) & 1, QD: (v >> 3) & 1 };
    },
    edges: ["CLK"],
    edge: ({ get, state }) => {
      state.b = (((state.b ?? 0) << 1) | (get("SER") ? 1 : 0)) & 0xf;
    },
  },
};

export const ALL_TYPES = [
  "INPUT",
  "CLOCK",
  "OUTPUT",
  "DISPLAY",
  "AND",
  "OR",
  "NOT",
  "NAND",
  "NOR",
  "XOR",
  "XNOR",
  "7400",
  "7408",
  "7432",
  "7486",
  "7404",
  "7474",
  "CNT4",
  "SR4",
];

const DEFAULTS = Object.fromEntries(
  Object.entries(PARTS).map(([type, def]) => [
    type,
    Object.fromEntries(def.pins.filter((p) => p.def !== undefined).map((p) => [p.id, p.def])),
  ]),
);

export function pinDefaults(type) {
  return DEFAULTS[type] || {};
}

export const MONO = "'IBM Plex Mono', monospace";