import { useCallback, useEffect, useRef, useState } from "react";
import { apply } from "./sim";

let seq = 0;
const uid = () => `n${Date.now().toString(36)}${(seq++).toString(36)}`;

export function useCircuit(starter = [], starterWires = []) {
  const [state, setState] = useState(() => {
    const parts = starter.map((p, i) => ({
      value: 0,
      st: {},
      ...p,
      id: p.id || `s${i}`,
    }));
    const result = apply(parts, starterWires);
    return { parts: result.parts, wires: starterWires, out: result.out };
  });

  const ref = useRef(state);
  ref.current = state;
  const pulseTimersRef = useRef(new Map());

  const clearPulseTimers = useCallback(() => {
    for (const timerId of pulseTimersRef.current.values()) clearTimeout(timerId);
    pulseTimersRef.current.clear();
  }, []);

  useEffect(() => clearPulseTimers, [clearPulseTimers]);

  const commit = useCallback((parts, wires) => {
    const result = apply(parts, wires);
    setState({ parts: result.parts, wires, out: result.out });
  }, []);

  const addPart = useCallback(
    (type, x, y) => {
      const { parts, wires } = ref.current;
      const part = { id: uid(), type, x, y, value: 0, st: {} };
      commit([...parts, part], wires);
      return part.id;
    },
    [commit],
  );

  const movePart = useCallback((id, x, y) => {
    setState((s) => ({
      ...s,
      parts: s.parts.map((p) => (p.id === id ? { ...p, x, y } : p)),
    }));
  }, []);

  const connect = useCallback(
    (from, to) => {
      const { parts, wires } = ref.current;
      const kept = wires.filter((w) => !(w.to.part === to.part && w.to.pin === to.pin));
      const wire = { id: uid(), from: { part: from.part, pin: from.pin }, to: { part: to.part, pin: to.pin } };
      commit(parts, [...kept, wire]);
    },
    [commit],
  );

  const removePart = useCallback(
    (id) => {
      const existing = pulseTimersRef.current.get(id);
      if (existing) {
        clearTimeout(existing);
        pulseTimersRef.current.delete(id);
      }
      const { parts, wires } = ref.current;
      commit(
        parts.filter((p) => p.id !== id),
        wires.filter((w) => w.from.part !== id && w.to.part !== id),
      );
    },
    [commit],
  );

  const removeWire = useCallback(
    (id) => {
      const { parts, wires } = ref.current;
      commit(parts, wires.filter((w) => w.id !== id));
    },
    [commit],
  );

  const setValue = useCallback(
    (id, value) => {
      const { parts, wires } = ref.current;
      commit(
        parts.map((p) => (p.id === id ? { ...p, value } : p)),
        wires,
      );
    },
    [commit],
  );

  const pulse = useCallback(
    (id) => {
      const existing = pulseTimersRef.current.get(id);
      if (existing) clearTimeout(existing);
      const { parts, wires } = ref.current;
      commit(
        parts.map((p) => (p.id === id ? { ...p, value: 1 } : p)),
        wires,
      );
      const timerId = setTimeout(() => {
        pulseTimersRef.current.delete(id);
        const cur = ref.current;
        commit(
          cur.parts.map((p) => (p.id === id ? { ...p, value: 0 } : p)),
          cur.wires,
        );
      }, 240);
      pulseTimersRef.current.set(id, timerId);
    },
    [commit],
  );

  const toggleClocks = useCallback(() => {
    const { parts, wires } = ref.current;
    if (!parts.some((p) => p.type === "CLOCK")) return;
    commit(
      parts.map((p) => (p.type === "CLOCK" ? { ...p, value: p.value ? 0 : 1 } : p)),
      wires,
    );
  }, [commit]);

  const resetState = useCallback(() => {
    clearPulseTimers();
    const { parts } = ref.current;
    commit(
      parts.map((p) => ({ ...p, value: 0, st: {} })),
      [],
    );
  }, [clearPulseTimers, commit]);

  const clear = useCallback(() => {
    clearPulseTimers();
    commit([], []);
  }, [clearPulseTimers, commit]);

  const load = useCallback(
    (parts, wires) => {
      clearPulseTimers();
      commit(parts, wires);
    },
    [clearPulseTimers, commit],
  );

  const replacePart = useCallback(
    (id, spec) => {
      const { parts, wires } = ref.current;
      const next = parts.filter((p) => p.id !== id);
      if (spec) next.push({ id, ...spec });
      commit(
        next,
        wires.filter((w) => w.from.part !== id && w.to.part !== id),
      );
    },
    [commit],
  );

  const flip = useCallback(
    (ids) => {
      const set = new Set(ids);
      const { parts, wires } = ref.current;
      if (!parts.some((p) => set.has(p.id))) return;
      commit(
        parts.map((p) => (set.has(p.id) ? { ...p, value: p.value ? 0 : 1 } : p)),
        wires,
      );
    },
    [commit],
  );

  return {
    ...state,
    addPart,
    movePart,
    connect,
    removePart,
    removeWire,
    setValue,
    pulse,
    toggleClocks,
    resetState,
    clear,
    load,
    replacePart,
    flip,
  };
}