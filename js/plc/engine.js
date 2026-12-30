// Ladder logic scan engine (pure, unit-tested).
// Rung: { branches: [[{ v, nc }]], out: { type: "coil"|"set"|"reset"|"ton"|"ctu", v, preset } }
// Branches are in parallel (OR); contacts inside a branch are in series (AND).

export const newState = () => ({ bits: {}, timers: {}, counters: {} });

export const contactPasses = (c, bits) => Boolean(bits[c.v]) !== Boolean(c.nc);

/** One scan: rungs run top to bottom and later rungs see what earlier ones wrote. Mutates `state`. */
export function scan(program, state, inputs, dt = 0.1) {
  const bits = state.bits;
  Object.assign(bits, inputs);
  const flow = program.map((rung) => {
    const branches = rung.branches.map((b) => b.every((c) => contactPasses(c, bits)));
    const power = branches.some(Boolean);
    const { type, v, preset } = rung.out;
    if (type === "coil") bits[v] = power ? 1 : 0;
    else if (type === "set") { if (power) bits[v] = 1; }
    else if (type === "reset") {
      if (power) {
        bits[v] = 0;
        if (state.timers[v]) state.timers[v].acc = 0;
        if (state.counters[v]) state.counters[v].count = 0;
      }
    } else if (type === "ton") {
      const tm = (state.timers[v] ||= { acc: 0 });
      // rounded so that ten steps of 0.1 s make exactly 1 s
      tm.acc = power ? Math.min(preset, Math.round((tm.acc + dt) * 1000) / 1000) : 0;
      bits[v] = power && tm.acc >= preset ? 1 : 0;
    } else if (type === "ctu") {
      const ct = (state.counters[v] ||= { count: 0, last: false });
      if (power && !ct.last) ct.count++;
      ct.last = power;
      bits[v] = ct.count >= preset ? 1 : 0;
    }
    return { branches, power };
  });
  return flow;
}
