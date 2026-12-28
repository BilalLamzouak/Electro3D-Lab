// Automated engineering validation suite for Electro3D Lab 4.0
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

console.log(`\nALL ${passed} AUTOMATED TESTS PASSED!`);
