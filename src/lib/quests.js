export const CHAPTERS = [
  {
    id: "signals",
    label: "I",
    title: "Signals",
    blurb: "A wire carries a 1 or a 0. Gates decide which ones get through.",
  },
  {
    id: "chips",
    label: "II",
    title: "Chips",
    blurb: "Real logic hides inside a black plastic package. Same rules, more pins.",
  },
  {
    id: "time",
    label: "III",
    title: "Time",
    blurb: "Add a clock and wires become sequences: blink, count, shift.",
  },
];

const AND_TABLE = [
  [0, 0, 0],
  [0, 1, 0],
  [1, 0, 0],
  [1, 1, 1],
];

export const QUESTS = [
  {
    id: "first-light",
    n: 1,
    chapter: "signals",
    title: "First Light",
    tagline: "One switch, one lamp, one wire.",
    brief:
      "Every circuit is a path for a signal. Click the output pin on the right of the switch, then the input pin on the left of the lamp. Flip the switch — the lamp should follow it exactly.",
    hint: "Pins are the small circles on the edge of a part. Start on an output, finish on an input.",
    parts: ["INPUT", "OUTPUT"],
    starter: [
      { type: "INPUT", x: 300, y: 300 },
      { type: "OUTPUT", x: 560, y: 300 },
    ],
    goal: { kind: "truth", inputs: 1, outputs: 1, table: [[0, 0], [1, 1]] },
  },
  {
    id: "and-gate",
    n: 2,
    chapter: "signals",
    title: "Both at Once",
    tagline: "Build an AND.",
    brief:
      "An AND gate only lights when both of its inputs are 1. Wire two switches into A and B, and take Y to the lamp.",
    hint: "Switch A goes to the top input, switch B to the bottom. Y is the point on the right.",
    parts: ["INPUT", "OUTPUT", "AND"],
    goal: { kind: "truth", inputs: 2, outputs: 1, table: AND_TABLE },
  },
  {
    id: "or-gate",
    n: 3,
    chapter: "signals",
    title: "Either Way",
    tagline: "Build an OR.",
    brief:
      "OR is generous: one input is enough. Wire two switches through an OR gate and prove the truth table.",
    hint: "Only the A=0, B=0 row should leave the lamp dark.",
    parts: ["INPUT", "OUTPUT", "OR"],
    goal: {
      kind: "truth",
      inputs: 2,
      outputs: 1,
      table: [
        [0, 0, 0],
        [0, 1, 1],
        [1, 0, 1],
        [1, 1, 1],
      ],
    },
  },
  {
    id: "not-gate",
    n: 4,
    chapter: "signals",
    title: "The Inverter",
    tagline: "Flip the signal.",
    brief:
      "The NOT gate turns 1 into 0 and 0 into 1. One switch in, the opposite out. This is the first brick of almost every circuit you will ever build.",
    hint: "A single wire in, a single wire out. Nothing else needed.",
    parts: ["INPUT", "OUTPUT", "NOT"],
    goal: { kind: "truth", inputs: 1, outputs: 1, table: [[0, 1], [1, 0]] },
  },
  {
    id: "xor-gate",
    n: 5,
    chapter: "signals",
    title: "One or the Other",
    tagline: "Exclusive OR.",
    brief:
      "XOR lights when the inputs disagree — and only then. Two 1s cancel out. This is the gate that adds binary numbers, and the heart of the XNOR you will meet next.",
    hint: "The middle two rows light the lamp; the all-0 and all-1 rows do not.",
    parts: ["INPUT", "OUTPUT", "XOR"],
    goal: {
      kind: "truth",
      inputs: 2,
      outputs: 1,
      table: [
        [0, 0, 0],
        [0, 1, 1],
        [1, 0, 1],
        [1, 1, 0],
      ],
    },
  },
  {
    id: "nand-only",
    n: 6,
    chapter: "chips",
    title: "NAND Is Enough",
    tagline: "An inverter from a 7400.",
    brief:
      "The 74LS00 holds four NAND gates in one package. A NAND with its two inputs tied together behaves as a NOT. Use gate 1 (pins 1A, 1B in — 1Y out) to invert a single switch.",
    hint: "Tie pins 1A and 1B to the same switch, then take 1Y to the lamp.",
    parts: ["INPUT", "OUTPUT", "7400"],
    goal: { kind: "truth", inputs: 1, outputs: 1, table: [[0, 1], [1, 0]] },
  },
  {
    id: "and-from-nand",
    n: 7,
    chapter: "chips",
    title: "AND, Rebuilt",
    tagline: "Two NANDs make an AND.",
    brief:
      "NAND is universal — every other gate can be built from it. Feed two switches into gate 1, then run 1Y into a second gate wired as an inverter to get a true AND.",
    hint: "Gate 1: pins 1A and 1B. Invert its output with gate 2 (pins 4, 5 in — 6 out), tying those two inputs together.",
    parts: ["INPUT", "OUTPUT", "7400"],
    goal: { kind: "truth", inputs: 2, outputs: 1, table: AND_TABLE },
  },
  {
    id: "blink",
    n: 8,
    chapter: "time",
    title: "Make It Blink",
    tagline: "Your first clock.",
    brief:
      "A clock is a wire that flips itself high and low forever. Wire the CLK output to the lamp, then press the clock to step it by hand — or hit play and watch it run.",
    hint: "One wire from CLK to the lamp. Then click the clock part to pulse it.",
    parts: ["CLOCK", "OUTPUT"],
    goal: { kind: "ticks", inputs: 0, outputs: 1, ticks: [{ expectHigh: [1], expectLow: [0] }] },
  },
  {
    id: "counter",
    n: 9,
    chapter: "time",
    title: "Count to Four",
    tagline: "A ripple you can see.",
    brief:
      "The CNT4 counts 0 to 9 in binary, one step per rising clock edge. Wire CLK to the clock and QA–QD to four lamps, left to right, with QA on the far left.",
    hint: "Lamps left to right: QA, QB, QC, QD. Each clock edge adds one.",
    parts: ["CLOCK", "OUTPUT", "CNT4"],
    goal: {
      kind: "ticks",
      inputs: 0,
      outputs: 4,
      ticks: [
        { expectHigh: [1, 0, 0, 0] },
        { expectHigh: [0, 1, 0, 0] },
        { expectHigh: [1, 1, 0, 0] },
        { expectHigh: [0, 0, 1, 0] },
      ],
    },
  },
  {
    id: "shift",
    n: 10,
    chapter: "time",
    title: "Pass It Along",
    tagline: "A shift register.",
    brief:
      "The SR4 stores four bits and moves them one stage right on every clock. Hold SER at 1 for one tick, drop it to 0, and watch the single 1 travel down the line of lamps.",
    hint: "SER from the switch, CLK from the clock, and QA–QD to lamps left to right.",
    parts: ["CLOCK", "INPUT", "OUTPUT", "SR4"],
    goal: {
      kind: "ticks",
      inputs: 1,
      outputs: 4,
      ticks: [
        { set: [1], expectHigh: [1, 0, 0, 0] },
        { set: [0], expectHigh: [0, 1, 0, 0] },
        { set: [0], expectHigh: [0, 0, 1, 0] },
        { set: [0], expectHigh: [0, 0, 0, 1] },
      ],
    },
  },
];

export function getQuest(id) {
  return QUESTS.find((q) => q.id === id) || null;
}

export function nextQuest(id) {
  const i = QUESTS.findIndex((q) => q.id === id);
  return i >= 0 ? QUESTS[i + 1] || null : null;
}