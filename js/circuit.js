// Circuit Builder model: turns a drawn schematic into a netlist and solves it with the MNA solver (pure, unit-tested).
// Elements: { id, type: "R" | "L" | "V" | "S" | "W" | "G", a: [x, y], b: [x, y], value }
// C is a capacitor (F) and H an inductor (H); they are simulated in time by dynamics.js.
// G uses only `a`; V has + on `a`; L is a lamp (resistance in Ω); S is a switch (value 1 = closed, 0 = open).
import { solveDCNodal } from "./solver.js";

export const GRID = { cols: 24, rows: 14 };
const key = (p) => `${p[0]},${p[1]}`;

function onSegment(p, a, b) {
  const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  return cross === 0 &&
    p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) &&
    p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
}

const TYPES = ["R", "L", "C", "H", "V", "S", "W", "G"];
export const isResistive = (e) => e.type === "R" || e.type === "L";
export const isReactive = (e) => e.type === "C" || e.type === "H";
export const isPart = (e) => isResistive(e) || isReactive(e) || e.type === "V";
const LIMITS = { R: [1e-3, 1e9], L: [1e-3, 1e9], C: [1e-12, 1], H: [1e-9, 1e3], V: [-1e6, 1e6] };
export const terminals = (e) => (e.type === "G" ? [e.a] : [e.a, e.b]);

/** Returns { error } or { nodes: [{ points, voltage }], elements: { [id]: { v, i, p, floating } } } */
export function analyzeCircuit(elements) {
  const parent = new Map();
  const find = (k) => {
    if (!parent.has(k)) parent.set(k, k);
    while (parent.get(k) !== k) {
      parent.set(k, parent.get(parent.get(k)));
      k = parent.get(k);
    }
    return k;
  };
  const union = (x, y) => parent.set(find(x), find(y));

  const points = elements.flatMap(terminals);
  points.forEach((p) => find(key(p)));
  // A wire connects its two ends and every terminal lying on it
  for (const w of elements.filter((e) => e.type === "W")) {
    for (const p of points) if (onSegment(p, w.a, w.b)) union(key(p), key(w.a));
  }
  const grounds = elements.filter((e) => e.type === "G");
  if (!grounds.length) return { error: "noGround" };
  for (const s of elements.filter((e) => e.type === "S" && e.value)) union(key(s.a), key(s.b));
  grounds.forEach((g) => union(key(g.a), key(grounds[0].a)));

  const parts = elements.filter((e) => isResistive(e) || e.type === "V"); // C and H are ignored here
  if (!parts.some((e) => e.type === "V")) return { error: "noSource" };

  const gnd = find(key(grounds[0].a));
  const reached = new Set([gnd]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const e of parts) {
      const x = find(key(e.a)), y = find(key(e.b));
      if (reached.has(x) !== reached.has(y)) {
        reached.add(x).add(y);
        grew = true;
      }
    }
  }
  const live = parts.filter((e) => reached.has(find(key(e.a))));
  if (!live.some((e) => e.type === "V")) return { error: "notGrounded" };
  if (live.some((e) => e.type === "V" && find(key(e.a)) === find(key(e.b)))) return { error: "shortedSource" };

  const index = new Map([[gnd, 0]]);
  [...reached].forEach((r) => { if (r !== gnd) index.set(r, index.size); });
  const node = (p) => index.get(find(key(p)));
  const resistors = live.filter(isResistive);
  const sources = live.filter((e) => e.type === "V");

  let sol;
  try {
    sol = solveDCNodal(
      index.size - 1,
      resistors.map((e) => ({ a: node(e.a), b: node(e.b), value: e.value })),
      sources.map((e) => ({ pos: node(e.a), neg: node(e.b), value: e.value }))
    );
  } catch {
    return { error: "conflict" };
  }

  const out = {};
  parts.forEach((e) => { out[e.id] = { floating: true, v: 0, i: 0, p: 0 }; });
  resistors.forEach((e, k) => {
    const i = sol.branchCurrents[k];
    const v = i * e.value;
    out[e.id] = { floating: false, v, i, p: v * i };
  });
  sources.forEach((e, k) => {
    const i = -sol.sourceCurrents[k]; // current delivered out of the + terminal
    out[e.id] = { floating: false, v: e.value, i, p: e.value * i };
  });

  const nodes = [...index].map(([root, n]) => ({
    n,
    voltage: sol.nodeVoltages[n],
    points: points.filter((p) => find(key(p)) === root)
  }));
  return { nodes, elements: out };
}

/**
 * Current in every stretch of wire (and closed switch), found by KCL from the part currents.
 * Returns [{ id, a, b, i }] with i positive from a to b. Parallel wire paths share by length.
 */
export function wireCurrents(elements, results) {
  const points = elements.flatMap(terminals);
  const edges = [];
  for (const w of elements) {
    if (w.type === "W") {
      const along = (p) => (p[0] - w.a[0]) * (w.b[0] - w.a[0]) + (p[1] - w.a[1]) * (w.b[1] - w.a[1]);
      const on = [...new Map(points.filter((p) => onSegment(p, w.a, w.b)).map((p) => [key(p), p])).values()]
        .sort((p, q) => along(p) - along(q));
      for (let k = 1; k < on.length; k++) edges.push({ id: w.id, a: on[k - 1], b: on[k] });
    } else if (w.type === "S" && w.value) edges.push({ id: w.id, a: w.a, b: w.b });
  }

  const inject = new Map();
  const add = (p, i) => inject.set(key(p), (inject.get(key(p)) || 0) + i);
  for (const e of elements.filter(isPart)) {
    const r = results[e.id];
    if (!r || r.floating) continue;
    const out = e.type === "V" ? r.i : -r.i; // current leaving the part into terminal a
    add(e.a, out);
    add(e.b, -out);
  }

  const links = new Map();
  const link = (x, y, g) => {
    if (!links.has(x)) links.set(x, []);
    if (!links.has(y)) links.set(y, []);
    links.get(x).push([y, g]);
    links.get(y).push([x, g]);
  };
  const conductance = (e) => 1 / Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
  edges.forEach((e) => link(key(e.a), key(e.b), conductance(e)));
  elements.filter((e) => e.type === "G").forEach((g) => link(key(g.a), "gnd", 1));

  const phi = new Map();
  for (const start of links.keys()) {
    if (phi.has(start)) continue;
    const group = [start];
    phi.set(start, 0); // reference node of this wire network
    for (let k = 0; k < group.length; k++) {
      for (const [n] of links.get(group[k])) if (!phi.has(n)) { phi.set(n, 0); group.push(n); }
    }
    const unknown = group.slice(1);
    const col = new Map(unknown.map((n, k) => [n, k]));
    const m = unknown.map((n) => {
      const row = new Array(unknown.length + 1).fill(0);
      for (const [o, g] of links.get(n)) {
        row[col.get(n)] += g;
        if (col.has(o)) row[col.get(o)] -= g;
      }
      row[unknown.length] = inject.get(n) || 0;
      return row;
    });
    // Gaussian elimination: a grounded Laplacian is positive definite, so pivots stay non-zero
    for (let p = 0; p < m.length; p++) {
      for (let r = p + 1; r < m.length; r++) {
        const f = m[r][p] / m[p][p];
        if (f) for (let q = p; q <= m.length; q++) m[r][q] -= f * m[p][q];
      }
    }
    for (let p = m.length - 1; p >= 0; p--) {
      let v = m[p][m.length];
      for (let q = p + 1; q < m.length; q++) v -= m[p][q] * phi.get(unknown[q]);
      phi.set(unknown[p], v / m[p][p]);
    }
  }
  return edges.map((e) => ({ ...e, i: (phi.get(key(e.a)) - phi.get(key(e.b))) * conductance(e) }));
}

export function cleanElements(list) {
  if (!Array.isArray(list)) return [];
  const pt = (p) => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) &&
    p[0] >= 0 && p[0] <= GRID.cols && p[1] >= 0 && p[1] <= GRID.rows;
  return list.slice(0, 300).flatMap((e, k) => {
    if (!e || !TYPES.includes(e.type) || !pt(e.a)) return [];
    if (e.type === "G") return [{ id: k + 1, type: "G", a: [...e.a] }];
    if (!pt(e.b) || key(e.a) === key(e.b)) return [];
    const clean = { id: k + 1, type: e.type, a: [...e.a], b: [...e.b] };
    if (e.type === "S") clean.value = e.value ? 1 : 0;
    else if (e.type !== "W") {
      const v = Number(e.value);
      if (!Number.isFinite(v)) return [];
      const [min, max] = LIMITS[e.type];
      clean.value = Math.min(max, Math.max(min, v));
    }
    return [clean];
  });
}

const W = (a, b) => ({ type: "W", a, b });
const R = (a, b, value) => ({ type: "R", a, b, value });
const V = (a, b, value) => ({ type: "V", a, b, value });
const G = (a) => ({ type: "G", a });
const L = (a, b, value) => ({ type: "L", a, b, value });
const S = (a, b, value) => ({ type: "S", a, b, value });
const C = (a, b, value) => ({ type: "C", a, b, value });
const H = (a, b, value) => ({ type: "H", a, b, value });

export const EXAMPLES = {
  divider: {
    en: "Voltage divider", fr: "Pont diviseur",
    elements: [V([4, 4], [4, 9], 5), W([4, 4], [10, 4]), R([10, 4], [10, 7], 10000), R([10, 7], [10, 9], 20000), W([10, 9], [4, 9]), G([4, 9])]
  },
  mixed: {
    en: "Series–parallel", fr: "Série–parallèle",
    elements: [V([4, 4], [4, 10], 24), R([4, 4], [9, 4], 10), R([9, 4], [9, 10], 20), W([9, 4], [14, 4]), R([14, 4], [14, 10], 30), W([14, 10], [4, 10]), G([4, 10])]
  },
  wheatstone: {
    en: "Wheatstone bridge", fr: "Pont de Wheatstone",
    elements: [
      V([3, 3], [3, 11], 12), W([3, 3], [14, 3]), W([3, 11], [14, 11]), G([3, 11]),
      R([8, 3], [8, 7], 100), R([8, 7], [8, 11], 200), R([14, 3], [14, 7], 150), R([14, 7], [14, 11], 300),
      R([8, 7], [14, 7], 1000)
    ]
  },
  lamps: {
    en: "Switch and lamps", fr: "Interrupteur et lampes",
    elements: [
      V([4, 4], [4, 10], 12), S([4, 4], [8, 4], 1), W([8, 4], [14, 4]), L([8, 4], [8, 10], 24),
      S([14, 4], [14, 7], 0), L([14, 7], [14, 10], 24), W([4, 10], [14, 10]), G([4, 10])
    ]
  },
  rc: {
    en: "RC charge / discharge", fr: "Charge / décharge RC",
    elements: [
      V([4, 4], [4, 10], 12), S([4, 4], [8, 4], 1), R([8, 4], [12, 4], 1000), C([12, 4], [12, 10], 100e-6),
      S([12, 4], [16, 4], 0), R([16, 4], [16, 10], 2000), W([4, 10], [16, 10]), G([4, 10])
    ]
  },
  rlc: {
    en: "RLC oscillation", fr: "Oscillation RLC",
    elements: [
      V([4, 4], [4, 10], 12), S([4, 4], [8, 4], 1), R([8, 4], [11, 4], 10), H([11, 4], [15, 4], 0.1),
      C([15, 4], [15, 10], 100e-6), W([4, 10], [15, 10]), G([4, 10])
    ]
  },
  twoSources: {
    en: "Two sources", fr: "Deux sources",
    elements: [V([4, 4], [4, 10], 12), R([4, 4], [10, 4], 4), R([10, 4], [10, 10], 6), R([10, 4], [16, 4], 2), V([16, 4], [16, 10], 6), W([4, 10], [16, 10]), G([10, 10])]
  }
};
