// Time response of circuits with capacitors (C) and inductors (H), by backward Euler.
// At each step a capacitor or inductor is replaced by a resistor in series with a source
// (its Thevenin companion), so the same MNA solver does the work. Pure and unit-tested.
import { analyzeCircuit, isResistive, isReactive } from "./circuit.js";

/* Backward Euler adds a little damping, so each stored step is computed in smaller substeps. */

/** A time window long enough to see the response settle (about five time constants). */
export function suggestDuration(elements) {
  const R = elements.filter(isResistive).map((e) => e.value);
  const total = R.reduce((s, r) => s + r, 0) || 1000;
  const least = R.length ? Math.min(...R) : 1000;
  const C = elements.filter((e) => e.type === "C").map((e) => e.value);
  const H = elements.filter((e) => e.type === "H").map((e) => e.value);
  const spans = [...C.map((c) => total * c), ...H.map((l) => l / least)];
  for (const c of C) for (const l of H) spans.push(2 * Math.PI * Math.sqrt(l * c));
  return spans.length ? 5 * Math.max(...spans) : 1;
}

/**
 * init: { [id]: capacitor volts or inductor amps } at t = 0 (default 0).
 * Returns { error } or { t: [], frames: [{ nodes, elements }] } shaped like analyzeCircuit results.
 */
export function simulate(elements, { tEnd = suggestDuration(elements), steps = 800, substeps = 10, init = {} } = {}) {
  const state = new Map(elements.filter(isReactive).map((e) => [e.id, init[e.id] || 0]));
  const expanded = [];
  const companions = [];
  let id = Math.max(0, ...elements.map((e) => e.id));
  elements.forEach((e) => {
    if (!isReactive(e)) return expanded.push(e);
    const mid = [-1 - companions.length, -1]; // off the drawing grid, so no wire can touch it
    const r = { id: ++id, type: "R", a: e.a, b: mid, value: 1 };
    const s = { id: ++id, type: "V", a: mid, b: e.b, value: 0 };
    expanded.push(r, s);
    companions.push({ e, r, s });
  });

  const step = (dt) => {
    for (const { e, r, s } of companions) {
      r.value = e.type === "C" ? dt / e.value : e.value / dt;
      s.value = e.type === "C" ? state.get(e.id) : -r.value * state.get(e.id);
    }
    const res = analyzeCircuit(expanded);
    if (res.error) return res;
    const out = { ...res.elements };
    for (const { e, r, s } of companions) {
      const floating = out[r.id].floating;
      const i = floating ? 0 : out[r.id].i;
      const v = floating ? (e.type === "C" ? state.get(e.id) : 0) : out[r.id].v + s.value;
      state.set(e.id, e.type === "C" ? v : i);
      out[e.id] = { floating, v, i, p: v * i };
      delete out[r.id];
      delete out[s.id];
    }
    let n = 0;
    const nodes = res.nodes
      .map((node) => ({ ...node, points: node.points.filter((p) => p[1] >= 0) }))
      .filter((node) => node.points.length)
      .map((node) => ({ ...node, n: node.n === 0 ? 0 : ++n }));
    return { nodes, elements: out };
  };

  const dt = tEnd / steps;
  const first = step(dt * 1e-3); // the instant just after t = 0
  if (first.error) return first;
  const t = [0];
  const frames = [first];
  for (let k = 1; k <= steps; k++) {
    let frame;
    for (let n = 0; n < substeps; n++) {
      frame = step(dt / substeps);
      if (frame.error) return frame;
    }
    t.push(k * dt);
    frames.push(frame);
  }
  return { t, frames };
}
