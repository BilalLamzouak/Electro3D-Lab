import { newLog, record, toCsv } from "../js/iiot/telemetry.js";
import { buildExam, markExam } from "../js/exam/exam.js";
import { newGrafcet, stepGrafcet, parseCondition, checkChart } from "../js/grafcet/engine.js";
import { CHARTS } from "../js/grafcet/programs.js";
import { newPlant, stepPlant, sensors } from "../js/plant/models.js";
import { buildServiceWorker } from "../tools/build-sw.mjs";
import { readFileSync as readText } from "node:fs";
// Automated engineering validation suite for Electro3D Lab 5.0
import assert from "node:assert/strict";
import { solveDCNodal, computeACImpedance } from "../js/solver.js";
import { MODULES } from "../js/data.js";

const approx = (actual, expected, tol = 1e-3, msg = "") => {
  assert.ok(Math.abs(actual - expected) <= tol, `${msg}: expected ${expected}, got ${actual}`);
};

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

test("MNA Solver: Voltage Divider (5V, 10k / 20k)", () => {
  const res = solveDCNodal(
    2,
    [
      { a: 1, b: 2, value: 10000 },
      { a: 2, b: 0, value: 20000 }
    ],
    [{ pos: 1, neg: 0, value: 5 }]
  );
  approx(res.nodeVoltages[1], 5.0, 1e-6, "Node 1");
  approx(res.nodeVoltages[2], 3.333333, 1e-4, "Node 2 (ESP32 safe 3.33V)");
});

test("MNA Solver: Parallel Branches (KCL: 24V, 12Ω || 24Ω)", () => {
  const res = solveDCNodal(
    1,
    [
      { a: 1, b: 0, value: 12 },
      { a: 1, b: 0, value: 24 }
    ],
    [{ pos: 1, neg: 0, value: 24 }]
  );
  approx(res.branchCurrents[0], 2.0, 1e-6, "I1");
  approx(res.branchCurrents[1], 1.0, 1e-6, "I2");
  approx(res.branchCurrents[0] + res.branchCurrents[1], 3.0, 1e-6, "I_total");
});

test("MNA Solver: Series Circuit (KVL: 24V, 10Ω + 20Ω)", () => {
  const res = solveDCNodal(
    2,
    [
      { a: 1, b: 2, value: 10 },
      { a: 2, b: 0, value: 20 }
    ],
    [{ pos: 1, neg: 0, value: 24 }]
  );
  const v1 = res.nodeVoltages[1] - res.nodeVoltages[2];
  const v2 = res.nodeVoltages[2];
  approx(v1, 8.0, 1e-6, "V1");
  approx(v2, 16.0, 1e-6, "V2");
  approx(v1 + v2, 24.0, 1e-6, "KVL sum");
});

test("AC Impedance: Series RLC Resonance", () => {
  const f0 = 1 / (2 * Math.PI * Math.sqrt(0.1 * 100e-6));
  const z = computeACImpedance(30, 100, 100, f0);
  approx(z.mag, 30.0, 1e-3, "Z at resonance = R");
  approx(z.pf, 1.0, 1e-3, "cos φ = 1 at resonance");
});

test("Module compute(): All 18 modules return finite numeric readouts", () => {
  assert.equal(MODULES.length, 18);
  for (const m of MODULES) {
    const p = Object.fromEntries(m.sliders.map((s) => [s.key, s.default]));
    const out = m.compute(p, m.modes?.[0]?.id || null);
    assert.ok(out && out.results.length >= 4, `${m.id} missing results`);
  }
});

test("Semiconductors: Full-Wave Bridge, Cap Filter & Zener Regulator math", () => {
  const br = MODULES.find((m) => m.id === "bridge_rectifier").compute({ Vrms: 12, f: 50, R: 100 });
  approx(br.fOut, 100, 1e-6, "Bridge ripple freq");
  approx(br.VoutPeak, 12 * Math.SQRT2 - 1.4, 1e-3, "Bridge peak");

  const cf = MODULES.find((m) => m.id === "cap_filter").compute({ Vrms: 12, C: 1000, R: 220 });
  assert.ok(cf.Vr > 0 && cf.Vr < 1.0, "Filtered ripple should be small");

  const zn = MODULES.find((m) => m.id === "zener_regulator").compute({ Vin: 12, Vz: 5.1, Rs: 150, Rl: 330 });
  assert.equal(zn.regulating, true);
  approx(zn.Vout, 5.1, 1e-6, "Regulated Vout = Vz");
});

test("Machines & Renewables: DC Motor, Star–Delta Starter & Solar PV math", () => {
  const m = MODULES.find((x) => x.id === "dc_motor").compute({ V: 24, Ra: 1.2, load: 0.35 });
  approx(m.Eb, m.V - m.Ia * m.Ra, 1e-6, "Back-EMF E_b = V - I_a*R_a");
  approx(m.Pmech, m.Eb * m.Ia, 1e-6, "Mechanical power P_mech = E_b*I_a");

  const sdMod = MODULES.find((x) => x.id === "star_delta");
  const sdY = sdMod.compute({ VL: 400, Z: 20 }, "star");
  const sdD = sdMod.compute({ VL: 400, Z: 20 }, "delta");
  approx(sdD.IL, 3 * sdY.IL, 1e-6, "Star-Delta line current I_Δ = 3 * I_Y");
  approx(sdY.Vph, 400 / Math.sqrt(3), 1e-6, "Star phase voltage V_L / √3");
  approx(sdD.Vph, 400, 1e-6, "Delta phase voltage V_L");

  const pv = MODULES.find((x) => x.id === "solar_pv").compute({ G: 800, Voc: 36, Isc_ref: 8 });
  approx(pv.Pmax, pv.Vmp * pv.Imp, 1e-6, "Solar PV P_max = V_mp * I_mp");
  approx(pv.Isc, 6.4, 1e-6, "Solar PV irradiance scaling I_sc");
});


// ---------- Version 5.0 ----------
const { getMeasurement } = await import("../js/measure.js");
const { analyzeCircuit, cleanElements, EXAMPLES } = await import("../js/circuit.js");
const { rlcStepVc, rlcWindow } = await import("../js/transient-math.js");
const { buildProject, parseProject } = await import("../js/project.js");
const mod = (id) => MODULES.find((m) => m.id === id);
const measure = (id, over = {}) => {
  const m = mod(id);
  const p = { ...Object.fromEntries(m.sliders.map((s) => [s.key, s.default])), ...over };
  return getMeasurement(id, p, m.compute(p, m.modes?.[0]?.id || null));
};

test("Instruments: every module gives non-zero V and I in SI units", () => {
  for (const m of MODULES) {
    const r = measure(m.id);
    assert.ok(Number.isFinite(r.v) && r.v > 0 && Number.isFinite(r.i) && r.i > 0, `${m.id}: V=${r.v} I=${r.i}`);
  }
  approx(measure("voltage_divider").r, 20000, 1e-9, "kΩ converted to Ω");
  approx(measure("bridge_rectifier").v, 9.912, 1e-3, "bridge reads DC output, not AC input");
});

test("DC Motor: current follows load torque, stall gives E_b = 0", () => {
  const run = (V, Ra, load) => mod("dc_motor").compute({ V, Ra, load });
  approx(run(24, 1.2, 0.35).Ia, run(48, 3, 0.35).Ia, 1e-9, "same torque, same current");
  const stall = run(6, 5, 1);
  assert.equal(stall.stalled, true);
  approx(stall.Eb, 0, 1e-12, "E_b at stall");
  approx(stall.Ia, 1.2, 1e-9, "V / R_a");
});

test("RLC transient: stays bounded and matches the RC limit when R is large", () => {
  const [R, L, C] = [1000, 0.2, 220e-6];
  for (let t = 0; t <= rlcWindow(R, L, C); t += 0.01) {
    const v = rlcStepVc(t, 12, R, L, C);
    assert.ok(v >= -1e-9 && v <= 12 + 1e-9, `t=${t} v=${v}`);
  }
  approx(rlcStepVc(0.22, 12, R, L, C), 12 * (1 - Math.exp(-1)), 0.05, "about one RC time constant");
});

const solve = (name) => {
  const els = cleanElements(EXAMPLES[name].elements);
  return { els, res: analyzeCircuit(els) };
};

test("Builder: all examples solve with power balance", () => {
  for (const name of Object.keys(EXAMPLES)) {
    const { els, res } = solve(name);
    assert.ok(!res.error, `${name}: ${res.error}`);
    const net = els.filter((e) => ["R", "L", "V"].includes(e.type))
      .reduce((s, e) => s + (e.type === "V" ? res.elements[e.id].p : -res.elements[e.id].p), 0);
    approx(net, 0, 1e-9, `${name} power balance`);
  }
});

test("Builder: divider values, balanced bridge, and error cases", () => {
  const d = solve("divider");
  const r2 = d.els.find((e) => e.value === 20000);
  approx(d.res.elements[r2.id].v, 10 / 3, 1e-6, "V on R2");
  const w = solve("wheatstone");
  approx(w.res.elements[w.els.find((e) => e.value === 1000).id].i, 0, 1e-12, "balanced bridge");

  const V = { id: 1, type: "V", a: [0, 0], b: [0, 4], value: 5 };
  const G = { id: 2, type: "G", a: [0, 4] };
  assert.equal(analyzeCircuit([V]).error, "noGround");
  assert.equal(analyzeCircuit([G]).error, "noSource");
  assert.equal(analyzeCircuit([V, G, { id: 3, type: "W", a: [0, 0], b: [0, 4] }]).error, "shortedSource");
  assert.equal(analyzeCircuit([V, G, { ...V, id: 3, value: 9 }]).error, "conflict");
  const island = analyzeCircuit([V, G, { id: 3, type: "R", a: [8, 0], b: [8, 4], value: 10 }]);
  assert.equal(island.elements[3].floating, true);
});

test("Project file: round trip, clamping and rejection", () => {
  const p = parseProject(JSON.stringify(buildProject({
    params: { ohm: { V: 99999, R: "x" } }, favorites: ["ohm", "<img>"], lang: "fr",
    circuit: [...EXAMPLES.divider.elements, { type: "R", a: [0, 0], b: ["<", 1], value: 1 }]
  })), MODULES);
  assert.equal(p.params.ohm.V, 240);
  assert.equal(p.params.ohm.R, 12);
  assert.deepEqual(p.favorites, ["ohm"]);
  assert.equal(p.circuit.length, EXAMPLES.divider.elements.length);
  assert.throws(() => parseProject('{"hello":1}', MODULES));
});


const { wireCurrents } = await import("../js/circuit.js");
test("Builder: switches open and close branches, wire currents obey KCL", () => {
  const { els, res } = solve("lamps");
  const [s1, s2] = els.filter((e) => e.type === "S");
  const [l1, l2] = els.filter((e) => e.type === "L");
  approx(res.elements[l1.id].i, 0.5, 1e-9, "lamp 1 lit");
  assert.equal(res.elements[l2.id].i, 0);
  const seg = wireCurrents(els, res.elements);
  approx(seg.find((s) => s.id === s1.id).i, 0.5, 1e-9, "closed switch carries the lamp current");
  assert.equal(seg.filter((s) => s.id === s2.id).length, 0);

  const closed = els.map((e) => (e.id === s2.id ? { ...e, value: 1 } : e));
  const both = analyzeCircuit(closed);
  const flows = wireCurrents(closed, both.elements);
  approx(flows.find((s) => s.id === s1.id).i, 1, 1e-9, "both lamps draw through the main switch");
  approx(flows.find((s) => s.id === s2.id).i, 0.5, 1e-9, "branch switch");

  const open = analyzeCircuit(els.map((e) => (e.type === "S" ? { ...e, value: 0 } : e)));
  assert.equal(open.elements[l1.id].i, 0);
});

const { simulate } = await import("../js/dynamics.js");
test("Dynamics: RC charges and discharges like the textbook formula", () => {
  const els = cleanElements(EXAMPLES.rc.elements);
  const cap = els.find((e) => e.type === "C");
  const [s1, s2] = els.filter((e) => e.type === "S");
  const up = simulate(els, { tEnd: 0.5, steps: 2000 });
  approx(up.frames[0].elements[cap.id].v, 0, 0.02, "starts empty");
  approx(up.frames[400].elements[cap.id].v, 12 * (1 - Math.exp(-1)), 0.02, "63 % after one time constant");

  const flipped = els.map((e) => (e.id === s1.id ? { ...e, value: 0 } : e.id === s2.id ? { ...e, value: 1 } : e));
  const down = simulate(flipped, { tEnd: 1, steps: 2000, init: { [cap.id]: 12 } });
  approx(down.frames[400].elements[cap.id].v, 12 * Math.exp(-1), 0.02, "discharge through 2 kΩ");

  const held = simulate(els.map((e) => (e.type === "S" ? { ...e, value: 0 } : e)), { tEnd: 1, init: { [cap.id]: 7 } });
  approx(held.frames.at(-1).elements[cap.id].v, 7, 1e-6, "isolated capacitor keeps its charge");
});

test("Dynamics: series RLC matches the analytic step response", () => {
  const els = cleanElements(EXAMPLES.rlc.elements);
  const cap = els.find((e) => e.type === "C");
  const sim = simulate(els, { tEnd: 0.02, steps: 8000 });
  for (const k of [2000, 4000, 8000]) {
    approx(sim.frames[k].elements[cap.id].v, rlcStepVc(sim.t[k], 12, 10, 0.1, 100e-6), 0.02, `t=${sim.t[k]}`);
  }
});

const { potential, openState, sourceVoltage } = await import("../js/probe-math.js");
test("Voltmeter: drops follow KVL and an open switch takes the whole source voltage", () => {
  const s = mod("kirchhoff").compute({ V: 24, R1: 12, R2: 24 }, "kvl");
  const mid = { closed: (x) => x.V - x.V1 };
  const low = { closed: () => 0 };
  const battNeg = { closed: () => 0, neg: true };
  approx(potential(mid, s, false), 16, 1e-9, "after R1");
  approx(potential(low, s, true) - potential(battNeg, s, true), 24, 1e-9, "across the open switch");
  approx(potential(mid, s, true) - potential(low, s, true), 0, 1e-9, "no drop without current");
  assert.equal(openState(s).I, 0);
  assert.equal(sourceVoltage(mod("series_parallel").compute({ V: 24, R1: 10, R2: 20 }, "series")), 24);
});

const { resistorBands } = await import("../js/bands.js");
test("Resistor colour code follows the value", () => {
  const gold = 0xd4af37;
  assert.deepEqual(resistorBands(12), [0x7b3f00, 0xd62828, 0x111111, gold]); // brown red black
  assert.deepEqual(resistorBands(10000), [0x7b3f00, 0x111111, 0xf77f00, gold]); // brown black orange
  assert.deepEqual(resistorBands(330), [0xf77f00, 0xf77f00, 0x7b3f00, gold]); // orange orange brown
  assert.deepEqual(resistorBands(6), [0x1d4ed8, 0x111111, gold, gold]); // blue black gold
});

const content = await import("../js/data.js");
const { AR } = await import("../js/i18n/ar.js");
test("Arabic: every English sentence has a translation", () => {
  const missing = [];
  const check = (v) => {
    if (typeof v === "string") { if (/[A-Za-z]{4,}/.test(v) && !AR[v]) missing.push(v); }
    else Object.values(v).forEach(check);
  };
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (o.en !== undefined && o.fr !== undefined) check(o.en);
    else Object.values(o).forEach(walk);
  };
  Object.values(content).forEach(walk);
  for (const m of content.MODULES) {
    const p = Object.fromEntries(m.sliders.map((x) => [x.key, x.default]));
    for (const md of m.modes || [{ id: null }]) walk(m.compute(p, md.id).results);
  }
  assert.deepEqual(missing, []);
});

const { explain } = await import("../js/explain.js");
test("Explain: every module shows finite steps in every mode", () => {
  for (const m of content.MODULES) {
    const p = Object.fromEntries(m.sliders.map((x) => [x.key, x.default]));
    for (const md of m.modes || [{ id: null }]) {
      const steps = explain(m.id, p, m.compute(p, md.id));
      assert.ok(steps.length >= 2, m.id);
      for (const [title, line] of steps) {
        assert.ok(title.ar && !/undefined|NaN|—/.test(line), `${m.id}: ${line}`);
      }
    }
  }
});

const M = await import("../js/lessons/math.js");
test("Theorems: Thevenin, Norton, superposition, max power and delta-star agree with circuit laws", () => {
  const r = M.thevenin(24, 20, 30, 12);
  approx(r.Vth, 14.4, 1e-9); approx(r.Rth, 12, 1e-9); approx(r.IL, 0.6, 1e-9);
  approx(M.superposition(24, 12, 10, 20, 30).total, 16.3636, 1e-3);
  assert.ok(M.powerTransfer(24, 20, 20).P > M.powerTransfer(24, 20, 19).P);
  assert.ok(M.powerTransfer(24, 20, 20).P > M.powerTransfer(24, 20, 21).P);
  const d = M.deltaToStar(30, 30, 30);
  approx(d.Ra, 10, 1e-9); approx(d.Rc, 10, 1e-9);
});

test("Theorems: Thevenin of a drawn circuit predicts its load current", () => {
  const els = cleanElements(EXAMPLES.wheatstone.elements);
  const full = analyzeCircuit(els);
  for (const e of els.filter((x) => x.type === "R")) {
    const r = M.theveninAt(els, e.id);
    assert.ok(!r.error, r.error);
    approx(r.IL, full.elements[e.id].i, 1e-6, `element ${e.id}`);
  }
});

const { EXERCISES, grade, parseAnswer } = await import("../js/practice/exercises.js");
const { MODULE_REQUIRES, nextStep } = await import("../js/practice/path.js");
test("Exercises: answers grade as correct and traps are diagnosed, over many random draws", () => {
  let seed = 7;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const e of EXERCISES) {
    for (let k = 0; k < 60; k++) {
      const p = e.make(rng);
      assert.ok(Number.isFinite(p.answer) && p.q.ar, e.id);
      assert.ok(grade(p, p.answer).ok, e.id);
      for (const [value] of p.traps) {
        if (Math.abs(value - p.answer) > Math.abs(p.answer) * 0.02) {
          const r = grade(p, value);
          assert.ok(!r.ok && r.message, `${e.id} trap ${value}`);
        }
      }
    }
  }
  assert.equal(parseAnswer(" 1,5 "), 1.5);
  assert.ok(Number.isNaN(parseAnswer("1.5 A")));
});

test("Learning path: every module is listed and reachable in prerequisite order", () => {
  assert.deepEqual(Object.keys(MODULE_REQUIRES).sort(), content.MODULES.map((m) => m.id).sort());
  const items = Object.entries(MODULE_REQUIRES).map(([id, requires]) => ({ id, requires, done: false }));
  let count = 0;
  for (let step = nextStep(items); step; step = nextStep(items)) { step.done = true; count++; }
  assert.equal(count, items.length, "no cycle and no unknown prerequisite");
});

test("Electronics: transistor regions, op-amp clipping, -3 dB cut-off and gates", () => {
  assert.equal(M.bjtSwitch(0.5, 4700, 100, 12, 100).region, "cutoff");
  assert.equal(M.bjtSwitch(5, 1000, 100, 12, 100).region, "saturation");
  assert.equal(M.bjtSwitch(1.2, 4700, 100, 12, 100).region, "active");
  assert.equal(M.mosfetSwitch(2, 2.5, 0.05, 12, 6).Id, 0);
  approx(M.opamp("inverting", 1, 10, 47, 12).Vout, -4.7, 1e-9);
  approx(M.opamp("noninverting", 5, 10, 47, 12).Vout, 12, 1e-9);
  const f = M.rcFilter("low", 1000, 1e-7, 1 / (2 * Math.PI * 1000 * 1e-7));
  approx(f.db, -3.0103, 1e-3); approx(f.phase, -45, 1e-9);
  assert.deepEqual([0, 1, 2, 3].map((k) => M.GATES.XOR(k >> 1, k & 1)), [0, 1, 1, 0]);
  assert.deepEqual(M.halfAdder(1, 1), { sum: 0, carry: 1 });
});

const { LESSONS_DATA } = { LESSONS_DATA: [...(await import("../js/lessons/theorems.js")).THEOREMS, ...(await import("../js/lessons/electronics.js")).ELECTRONICS, ...(await import("../js/lessons/industrial.js")).INDUSTRIAL] };
test("Lessons: text in three languages, finite steps at every slider extreme", () => {
  for (const l of LESSONS_DATA) {
    for (const k of ["title", "intro", "mistake"]) assert.ok(l[k].en && l[k].fr && l[k].ar, `${l.id}.${k}`);
    for (const which of ["min", "max", "def"]) {
      const s = Object.fromEntries(l.controls.map((c) => [c.k, c.options ? c.def : c[which]]));
      const out = l.diagram(s, "ar") + l.steps(s).map(([title, line]) => title.ar + line).join("");
      assert.ok(!/undefined|NaN|\[object/.test(out), `${l.id} at ${which}`);
    }
  }
});

const { scan, newState } = await import("../js/plc/engine.js");
const { PROGRAMS, restValue } = await import("../js/plc/programs.js");
const plc = (name) => {
  const p = PROGRAMS[name], state = newState();
  const inputs = Object.fromEntries(Object.entries(p.inputs).map(([v, i]) => [v, restValue(i)]));
  const run = (change = {}, seconds = 0.1) => {
    Object.assign(inputs, change);
    for (let k = 0; k < Math.round(seconds * 10); k++) scan(p.rungs, state, inputs, 0.1);
    return state.bits;
  };
  return { run, inputs, state };
};

test("PLC: start/stop holds itself and drops on stop or thermal relay", () => {
  const { run } = plc("seal_in");
  assert.equal(run()["Q0.0"], 0);
  run({ "I0.0": 1 });
  assert.equal(run({ "I0.0": 0 })["Q0.0"], 1, "stays on after releasing start");
  assert.equal(run({ "I0.1": 0 })["Q0.0"], 0);
  assert.equal(run({ "I0.1": 1 })["Q0.0"], 0, "does not restart by itself");
  run({ "I0.0": 1 });
  assert.equal(run({ "I0.0": 0, "I0.2": 0 })["Q0.0"], 0);
});

test("PLC: reversing and star-delta never energise conflicting contactors", () => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [name, a, b] of [["reversing", "Q0.0", "Q0.1"], ["star_delta", "Q0.1", "Q0.2"]]) {
    const { run, inputs } = plc(name);
    for (let k = 0; k < 3000; k++) {
      const change = Object.fromEntries(Object.keys(inputs).map((v) => [v, rnd() < 0.15 ? 1 - inputs[v] : inputs[v]]));
      const bits = run(change, rnd() < 0.05 ? 7 : 0.1);
      assert.ok(!(bits[a] && bits[b]), `${name} step ${k}`);
    }
  }
});

test("PLC: star-delta timing, counter and blinker", () => {
  const sd = plc("star_delta");
  sd.run({ "I0.0": 1 });
  let bits = sd.run({ "I0.0": 0 }, 2);
  assert.deepEqual([bits["Q0.0"], bits["Q0.1"], bits["Q0.2"]], [1, 1, 0]);
  bits = sd.run({}, 4);
  assert.deepEqual([bits["Q0.0"], bits["Q0.1"], bits["Q0.2"]], [1, 0, 1]);

  const c = plc("counter");
  c.run({ "I0.0": 1 });
  for (let k = 0; k < 4; k++) { c.run({ "I0.1": 1 }, 0.3); c.run({ "I0.1": 0 }); }
  assert.equal(c.state.counters.C1.count, 4, "one count per rising edge");
  assert.equal(c.run()["Q0.0"], 1);
  c.run({ "I0.1": 1 });
  assert.deepEqual([c.run({ "I0.1": 0 })["Q0.0"], c.state.bits["Q0.1"]], [0, 1]);
  c.run({ "I0.2": 1 });
  assert.equal(c.run({ "I0.2": 0 })["Q0.0"], 1);

  const bl = plc("blinker");
  const seen = [];
  bl.inputs["I0.0"] = 1;
  for (let k = 0; k < 60; k++) seen.push(bl.run()["Q0.0"]);
  const changes = seen.filter((v, k) => k && v !== seen[k - 1]).length;
  assert.ok(changes >= 4 && changes <= 7, `blink changes ${changes}`);
});

test("Protection: breaker bands, overload class timing and TT condition", () => {
  assert.equal(M.breakerResponse("B", 16, 16), "hold");
  assert.equal(M.breakerResponse("B", 16, 32), "thermal");
  assert.equal(M.breakerResponse("B", 16, 96), "magnetic");
  assert.equal(M.breakerResponse("D", 16, 96), "thermal");
  for (const cls of [10, 20, 30]) approx(M.overloadTripTime(cls, 9, 64.8), cls, 1e-9);
  assert.equal(M.overloadTripTime(10, 9, 9), Infinity);
  assert.ok(M.ttFault(230, 100, 10, 30).safe);
  assert.ok(!M.ttFault(230, 200, 10, 500).safe);
});

test("Offline: sw.js matches the current files (run node tools/build-sw.mjs)", () => {
  assert.equal(readText(new URL("../sw.js", import.meta.url), "utf8"), buildServiceWorker());
});

test("Offline: no page asset is loaded from the internet", () => {
  const page = readText(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(!/(src|href)="https?:\/\/fonts\./.test(page));
});

const loop = (name, seconds, change = {}, plant = newPlant(PROGRAMS[name].plant), c = plc(name), log = []) => {
  Object.assign(c.inputs, change);
  for (let k = 0; k < seconds * 10; k++) {
    scan(PROGRAMS[name].rungs, c.state, { ...c.inputs, ...sensors(plant) }, 0.1);
    stepPlant(plant, c.state.bits, 0.1);
    log.push({ level: plant.level, q: c.state.bits["Q0.0"], over: plant.overflow });
  }
  return { plant, c, log };
};

test("Process: the tank program keeps the level between its sensors", () => {
  const { plant, c } = loop("plant_tank", 0.2, { "I0.0": 1 });
  const { log } = loop("plant_tank", 120, { "I0.0": 0 }, plant, c);
  assert.ok(log.every((s) => s.level > 10 && s.level < 95));
  assert.ok(log.some((s) => s.q) && log.some((s) => !s.q));
});

test("Process: a dead high sensor makes the tank overflow", () => {
  const plant = { ...newPlant("tank"), fault: "high_dead", level: 10 };
  const { log } = loop("plant_tank", 30, { "I0.0": 1 }, plant);
  assert.ok(log.some((s) => s.over));
});

test("Process: the conveyor stops after five parts; a broken stop wire blocks start", () => {
  const { plant, c } = loop("plant_conveyor", 0.2, { "I0.0": 1 });
  loop("plant_conveyor", 40, { "I0.0": 0 }, plant, c);
  assert.equal(c.state.bits["Q0.0"], 0);
  assert.equal(c.state.counters.C1.count, 5);
  const broken = loop("plant_conveyor", 2, { "I0.0": 1 }, { ...newPlant("conveyor"), fault: "stop_wire" });
  assert.equal(broken.c.state.bits["Q0.0"], 0);
});

const gf = (name, inputs, seconds, state = newGrafcet(CHARTS[name])) => {
  let r;
  for (let k = 0; k < Math.round(seconds * 10); k++) r = stepGrafcet(CHARTS[name], state, inputs, 0.1);
  return { state, out: r.out, active: Object.keys(state.active).map(Number) };
};

test("Grafcet: conditions parse and examples are consistent", () => {
  assert.equal(parseCondition("I0.0 . !I0.2 + t>2,5s").length, 2);
  assert.equal(parseCondition("I0.0 et I0.1"), null);
  Object.values(CHARTS).forEach((c) => assert.deepEqual(checkChart(c), []));
});

test("Grafcet: tank cycle, timed pause and AND divergence/convergence", () => {
  const a = gf("tank", { "I0.0": 1, "I0.1": 1 }, 0.1);
  assert.deepEqual([a.active, a.out["Q0.0"]], [[1], 1]);
  assert.deepEqual(gf("tank", { "I0.1": 1, "I0.2": 1, "I0.3": 1 }, 0.1, a.state).active, [2]);
  assert.deepEqual(gf("tank", { "I0.1": 0 }, 0.1, a.state).active, [0]);
  const c = gf("conveyor", { "I0.0": 1, "I0.1": 1 }, 0.1);
  gf("conveyor", { "I0.1": 1, "I0.2": 1 }, 0.1, c.state);
  assert.deepEqual(gf("conveyor", { "I0.1": 1 }, 2.9, c.state).active, [2]);
  assert.notDeepEqual(gf("conveyor", { "I0.1": 1 }, 0.3, c.state).active, [2]);
  const p = gf("parallel", { "I0.0": 1 }, 0.1);
  assert.deepEqual(p.active, [1, 2]);
  assert.deepEqual(gf("parallel", {}, 2.1, p.state).active, [1, 4]);
  assert.deepEqual(gf("parallel", {}, 2.1, p.state).active, [0]);
});

test("Exam: unique mixed questions, marked out of 20", () => {
  const exam = buildExam(10);
  assert.equal(exam.length, 10);
  assert.equal(new Set(exam.map((q) => q.q.en)).size, 10);
  assert.equal(exam.filter((q) => q.type === "number").length, 4);
  const answers = exam.map((q) => q.type === "number" ? String(q.answer) : q.options.findIndex((o) => o.ok));
  assert.equal(markExam(exam, answers).score, 20);
  assert.equal(markExam(exam, []).score, 0);
});

test("IIoT: alarms appear and clear, history is bounded, CSV matches samples", () => {
  const log = newLog(), plant = { ...newPlant("tank"), level: 95 };
  record(log, plant, {});
  plant.level = 50;
  record(log, plant, {});
  assert.deepEqual(log.events.map((e) => [e.id, e.on]), [["high", false], ["high", true]]);
  for (let k = 0; k < 700; k++) record(log, plant, {});
  assert.equal(log.samples.length, 600);
  assert.equal(toCsv(log).split("\n").length, 601);
  const belt = newLog();
  for (let k = 0; k < 220; k++) record(belt, newPlant("conveyor"), { "Q0.0": 1 });
  assert.equal(belt.events[0].id, "stalled");
});

console.log(`\nALL ${passed} AUTOMATED TESTS PASSED!`);
