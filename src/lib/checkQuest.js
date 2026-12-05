import { evaluate } from "@/components/trainer/sim";

const byPos = (a, b) => a.x - b.x || a.y - b.y;

function reset(parts) {
  return parts.map((p) => ({ ...p, st: {}, value: 0 }));
}

const withState = (parts, st) => parts.map((p) => ({ ...p, st: st[p.id] }));

const applyInputs = (parts, inputs, values) =>
  parts.map((p) => {
    const i = inputs.findIndex((inp) => inp.id === p.id);
    return i >= 0 ? { ...p, value: values[i] ?? 0 } : p;
  });

const setClocks = (parts, value) => parts.map((p) => (p.type === "CLOCK" ? { ...p, value } : p));

export function checkQuest(quest, parts, wires) {
  const goal = quest.goal;
  const inputs = parts.filter((p) => p.type === "INPUT").sort(byPos);
  const outputs = parts.filter((p) => p.type === "OUTPUT").sort(byPos);

  if (inputs.length !== goal.inputs) {
    return {
      ok: false,
      message:
        goal.inputs === 0
          ? `This build needs no input switches — remove the ${inputs.length} you placed.`
          : `Use exactly ${goal.inputs} input switch${goal.inputs > 1 ? "es" : ""}. You have ${inputs.length}.`,
    };
  }
  if (outputs.length !== goal.outputs) {
    return {
      ok: false,
      message: `Use exactly ${goal.outputs} output lamp${goal.outputs > 1 ? "s" : ""}. You have ${outputs.length}.`,
    };
  }

  if (goal.kind === "truth") {
    for (const row of goal.table) {
      const prepared = applyInputs(reset(parts), inputs, row);
      const { out } = evaluate(prepared, wires);
      const got = outputs.map((o) => (out[o.id] ? out[o.id].y ?? 0 : 0));
      const want = row.slice(goal.inputs);
      if (got.join() !== want.join()) {
        const labels = inputs.map((_, i) => `${"ABCD"[i]}=${row[i]}`).join(" · ");
        return {
          ok: false,
          message: `With ${labels} the output should be ${want.join(", ")} — it came out ${got.join(", ")}.`,
        };
      }
    }
    return { ok: true, message: "Truth table matched, line for line." };
  }

  if (goal.kind === "ticks") {
    if (!parts.some((p) => p.type === "CLOCK")) {
      return { ok: false, message: "Add a CLOCK and wire it to the clock input." };
    }
    let current = reset(parts);
    for (let t = 0; t < goal.ticks.length; t++) {
      const tick = goal.ticks[t];
      if (tick.set) current = applyInputs(current, inputs, tick.set);

      current = setClocks(current, 0);
      let r = evaluate(current, wires);
      current = withState(current, r.st);

      current = setClocks(current, 1);
      r = evaluate(current, wires);
      current = withState(current, r.st);

      let got = outputs.map((o) => (r.out[o.id] ? r.out[o.id].y ?? 0 : 0));
      if (got.join() !== tick.expectHigh.join()) {
        return {
          ok: false,
          message: `After clock pulse ${t + 1} the lamps should read ${tick.expectHigh.join(", ")} — they read ${got.join(", ")}.`,
        };
      }

      if (tick.expectLow) {
        current = setClocks(current, 0);
        r = evaluate(current, wires);
        current = withState(current, r.st);
        got = outputs.map((o) => (r.out[o.id] ? r.out[o.id].y ?? 0 : 0));
        if (got.join() !== tick.expectLow.join()) {
          return {
            ok: false,
            message: `With the clock low the lamps should read ${tick.expectLow.join(", ")} — they read ${got.join(", ")}.`,
          };
        }
      }
    }
    return { ok: true, message: "Sequence matched, edge for edge." };
  }

  return { ok: false, message: "This quest has no check yet." };
}