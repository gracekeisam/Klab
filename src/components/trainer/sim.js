import { PARTS, pinDefaults } from "./parts";

const MAX_PASSES = 80;

export function evaluate(parts, wires) {
  const out = {};
  const st = {};
  for (const p of parts) {
    out[p.id] = {};
    st[p.id] = { ...(p.st || {}) };
  }

  const byTarget = new Map();
  for (const w of wires) byTarget.set(w.to.part + ":" + w.to.pin, w);

  const byId = new Map(parts.map((p) => [p.id, p]));

  const get = (partId, pinId) => {
    const startKey = partId + ":" + pinId;
    const seen = new Set([startKey]);
    const queue = [startKey];
    while (queue.length) {
      const k = queue.shift();
      for (const w of wires) {
        const fromKey = w.from.part + ":" + w.from.pin;
        const toKey = w.to.part + ":" + w.to.pin;
        if (toKey === k) {
          const v = out[w.from.part] ? out[w.from.part][w.from.pin] : undefined;
          if (v !== undefined) return v;
          if (!seen.has(fromKey)) {
            seen.add(fromKey);
            queue.push(fromKey);
          }
        } else if (fromKey === k && !seen.has(toKey)) {
          const toPart = byId.get(w.to.part);
          const toDef = toPart ? PARTS[toPart.type] : null;
          const toPin = toDef ? toDef.pins.find((p) => p.id === w.to.pin) : null;
          if (toPin && toPin.dir === "in") {
            seen.add(toKey);
            queue.push(toKey);
          }
        }
      }
    }
    const part = byId.get(partId);
    const defaults = part ? pinDefaults(part.type) : null;
    return defaults && defaults[pinId] !== undefined ? defaults[pinId] : 0;
  };

  const settle = () => {
    for (let pass = 0; pass < MAX_PASSES; pass++) {
      let changed = false;
      for (const p of parts) {
        const def = PARTS[p.type];
        if (!def || !def.eval) continue;
        const next = def.eval({ get: (pin) => get(p.id, pin), state: st[p.id], part: p }) || {};
        for (const key in next) {
          if (out[p.id][key] !== next[key]) {
            out[p.id][key] = next[key];
            changed = true;
          }
        }
      }
      if (!changed) return;
    }
  };

  settle();

  for (let round = 0; round < 16; round++) {
    let edge = false;
    for (const p of parts) {
      const def = PARTS[p.type];
      if (!def || !def.edges) continue;
      for (const pinId of def.edges) {
        const level = get(p.id, pinId);
        const key = "_clk_" + pinId;
        const prev = st[p.id][key];
        if (prev !== undefined && level === 1 && prev === 0) {
          def.edge({ get: (pin) => get(p.id, pin), state: st[p.id], pin: pinId });
          edge = true;
        }
        st[p.id][key] = level;
      }
    }
    if (!edge) break;
    settle();
  }

  return { out, st };
}

export function apply(parts, wires) {
  const { out, st } = evaluate(parts, wires);
  return { out, parts: parts.map((p) => ({ ...p, st: st[p.id] })) };
}