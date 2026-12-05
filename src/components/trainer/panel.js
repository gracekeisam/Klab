export const PANEL = { w: 1720, h: 656 };

export const CHIP_TYPES = ["7400", "7408", "7432", "7486", "7404", "7474", "CNT4", "SR4"];

export const SOCKETS = [0, 1, 2, 3].map((i) => ({
  index: i,
  id: `sock${i}`,
  label: `IC${i + 1}`,
  frame: { x: 80 + i * 400, y: 326, w: 240, h: 236 },
}));

const IO_X = 372;
const OUT_Y = 112;
const IN_Y = 216;

export function panelStarter() {
  const parts = [];
  const wires = [];

  for (let i = 0; i < 8; i++) {
    parts.push({ id: `out${i}`, type: "PANEL_OUT", x: IO_X + i * 84, y: OUT_Y, label: `${i + 1}` });
    parts.push({ id: `in${i}`, type: "PANEL_IN", x: IO_X + i * 84, y: IN_Y, label: `${i + 1}` });
  }

  [
    { id: "clk1", hz: 1, label: "1 Hz" },
    { id: "clk4", hz: 4, label: "4 Hz" },
    { id: "clk16", hz: 16, label: "16 Hz" },
  ].forEach((c, i) =>
    parts.push({ id: c.id, type: "PANEL_CLK", x: 1072 + i * 100, y: 112, label: c.label, hz: c.hz }),
  );

  parts.push({ id: "pulse0", type: "PANEL_IN", x: 1092, y: 216, label: "S1", momentary: true });
  parts.push({ id: "pulse1", type: "PANEL_IN", x: 1186, y: 216, label: "S2", momentary: true });

  parts.push({ id: "disp", type: "DISPLAY", x: 190, y: 104 });

  ["A", "B", "C", "D"].forEach((l, i) => {
    parts.push({ id: `bcd${l}`, type: "PANEL_IN", x: 60, y: 100 + i * 42, label: l });
  });

  ["A", "B", "C", "D"].forEach((l) => {
    wires.push({ id: `w-bcd-${l}`, from: { part: `bcd${l}`, pin: "y" }, to: { part: "disp", pin: l } });
  });

  return { parts, wires };
}

export const SECTIONS = [
  { x: 40, y: 76, w: 290, h: 196, label: "BCD TO DECIMAL" },
  { x: 350, y: 76, w: 690, h: 92, label: "LOGIC OUTPUTS" },
  { x: 350, y: 180, w: 690, h: 92, label: "LOGIC INPUTS" },
  { x: 1050, y: 76, w: 330, h: 92, label: "TTL CLOCKS" },
  { x: 1050, y: 180, w: 330, h: 92, label: "MONO PULSE" },
  { x: 1400, y: 76, w: 280, h: 196, label: "POWER" },
  { x: 40, y: 290, w: 1640, h: 340, label: "IC SOCKETS" },
];