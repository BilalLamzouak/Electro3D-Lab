// Grafcet (IEC 60848) interpreter, pure and unit-tested.
// chart: { steps: [{ id, initial, actions: ["Q0.0"] }], transitions: [{ from: [ids], to: [ids], cond: "I0.0 . !I0.3" }] }

const TERM = /^(!?)([IQM]\d\.\d|X\d+)$/;
const DELAY = /^t\s*>=?\s*(\d+(?:[.,]\d+)?)\s*s?$/i;

/** "a . b + !c" → [[a, b], [!c]] (OR of ANDs). Returns null if the text is not understood. "1" is always true. */
export function parseCondition(text) {
  if (String(text).trim() === "1") return [[]];
  const groups = [];
  for (const group of String(text).split("+")) {
    const terms = [];
    for (const raw of group.split(/[.·&](?!\d)/)) {
      const s = raw.trim();
      const delay = s.match(DELAY), bit = s.match(TERM);
      if (delay) terms.push({ delay: Number(delay[1].replace(",", ".")) });
      else if (bit) terms.push({ v: bit[2], not: bit[1] === "!" });
      else return null;
    }
    groups.push(terms);
  }
  return groups;
}

export const newGrafcet = (chart) => ({ active: Object.fromEntries(chart.steps.filter((s) => s.initial).map((s) => [s.id, 0])) });

const holds = (groups, bits, time) => groups.some((g) => g.every((term) =>
  term.delay !== undefined ? time >= term.delay - 1e-9 : Boolean(bits[term.v]) !== term.not));

/**
 * One evolution: every enabled, true transition fires at once, and activation wins over deactivation.
 * Returns the outputs driven by the active steps.
 */
export function stepGrafcet(chart, state, inputs, dt = 0.1) {
  for (const id of Object.keys(state.active)) state.active[id] = Math.round((state.active[id] + dt) * 1000) / 1000;
  const bits = { ...inputs, ...Object.fromEntries(Object.keys(state.active).map((id) => [`X${id}`, 1])) };
  const off = new Set(), on = new Set(), fired = [];
  chart.transitions.forEach((tr, i) => {
    const groups = parseCondition(tr.cond);
    if (!groups || !tr.from.length || !tr.from.every((id) => id in state.active)) return;
    // the delay counts from the moment the last upstream step became active
    if (!holds(groups, bits, Math.min(...tr.from.map((id) => state.active[id])))) return;
    fired.push(i);
    tr.from.forEach((id) => off.add(String(id)));
    tr.to.forEach((id) => on.add(String(id)));
  });
  off.forEach((id) => { if (!on.has(id)) delete state.active[id]; });
  on.forEach((id) => { if (!(id in state.active)) state.active[id] = 0; });
  const out = {};
  chart.steps.forEach((s) => { if (String(s.id) in state.active) s.actions.forEach((a) => { out[a] = 1; }); });
  return { out, fired };
}

/** Problems a student should fix before the chart can make sense. */
export function checkChart(chart) {
  const ids = new Set(chart.steps.map((s) => String(s.id)));
  const errors = [];
  if (!chart.steps.some((s) => s.initial)) errors.push({ type: "initial" });
  chart.transitions.forEach((tr, i) => {
    if (!parseCondition(tr.cond)) errors.push({ type: "cond", at: i });
    if (!tr.from.length || !tr.to.length || [...tr.from, ...tr.to].some((id) => !ids.has(String(id)))) errors.push({ type: "link", at: i });
  });
  return errors;
}
