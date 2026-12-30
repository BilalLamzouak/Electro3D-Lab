// Pure calculations behind the advanced lessons (unit-tested).
import { analyzeCircuit } from "../circuit.js";

export const par = (a, b) => (a * b) / (a + b);

/** Source V with R1 in series, R2 to the return rail: the Thevenin equivalent seen across R2. */
export function thevenin(V, R1, R2, RL) {
  const Vth = (V * R2) / (R1 + R2);
  const Rth = par(R1, R2);
  const IL = Vth / (Rth + RL);
  return { Vth, Rth, IN: Vth / Rth, IL, VL: IL * RL };
}

/** Two sources, each with a series resistor, feeding a common node loaded by R3. */
export function superposition(V1, V2, R1, R2, R3) {
  const fromV1 = (V1 * par(R2, R3)) / (R1 + par(R2, R3));
  const fromV2 = (V2 * par(R1, R3)) / (R2 + par(R1, R3));
  const total = fromV1 + fromV2;
  return { fromV1, fromV2, total, I3: total / R3 };
}

export function powerTransfer(V, Rs, RL) {
  const I = V / (Rs + RL);
  const P = I * I * RL;
  return { I, P, Pmax: (V * V) / (4 * Rs), eff: RL / (Rs + RL) };
}

export function deltaToStar(Rab, Rbc, Rca) {
  const sum = Rab + Rbc + Rca;
  return { Ra: (Rab * Rca) / sum, Rb: (Rab * Rbc) / sum, Rc: (Rbc * Rca) / sum, sum };
}

/** Thevenin equivalent of a Circuit Builder schematic as seen by the resistor or lamp `id`. */
export function theveninAt(elements, id) {
  const target = elements.find((e) => e.id === id);
  if (!target) return { error: "missing" };
  const swap = (part) => elements.map((e) => (e.id === id ? part : e.type === "V" && part.type === "V" ? { ...e, value: 0 } : e));
  const open = analyzeCircuit(swap({ ...target, type: "R", value: 1e12 }));
  if (open.error) return open;
  if (open.elements[id].floating) return { error: "floating" };
  const test = analyzeCircuit(swap({ ...target, type: "V", value: 1 }));
  if (test.error) return { error: test.error };
  const i = test.elements[id].i;
  if (!(Math.abs(i) > 1e-10)) return { error: "floating" };
  const Vth = open.elements[id].v;
  const Rth = 1 / i;
  return { Vth, Rth, IL: Vth / (Rth + target.value), RL: target.value };
}

// --- Electronics -----------------------------------------------------------

/** NPN low-side switch with a resistive load. */
export function bjtSwitch(Vin, Rb, beta, Vcc, Rc) {
  const Ib = Math.max(0, (Vin - 0.7) / Rb);
  const IcSat = (Vcc - 0.2) / Rc;
  const region = Ib === 0 ? "cutoff" : beta * Ib >= IcSat ? "saturation" : "active";
  const Ic = region === "saturation" ? IcSat : beta * Ib;
  const Vce = Vcc - Ic * Rc;
  return { Ib, Ic, IcSat, Vce, region, Pq: Vce * Ic };
}

/** N-channel MOSFET switch: simplified model, fully on once Vgs is well above the threshold. */
export function mosfetSwitch(Vgs, Vth, RdsOn, Vdd, RL) {
  const on = Vgs >= Vth + 2;
  const off = Vgs <= Vth;
  const region = off ? "off" : on ? "on" : "partial";
  const Id = off ? 0 : (Vdd / (RL + RdsOn)) * (on ? 1 : (Vgs - Vth) / 2);
  const Vds = Vdd - Id * RL;
  return { region, Id, Vds, Pq: Vds * Id };
}

export function opamp(kind, Vin, R1, R2, Vsat, Vref = 0) {
  const gain = kind === "inverting" ? -R2 / R1 : kind === "noninverting" ? 1 + R2 / R1 : Infinity;
  const ideal = kind === "comparator" ? (Vin > Vref ? Vsat : -Vsat) : gain * Vin;
  const Vout = Math.max(-Vsat, Math.min(Vsat, ideal));
  return { gain, Vout, clipped: kind !== "comparator" && Math.abs(ideal) > Vsat };
}

export function rcFilter(kind, R, C, f) {
  const fc = 1 / (2 * Math.PI * R * C);
  const x = f / fc;
  const mag = kind === "low" ? 1 / Math.hypot(1, x) : x / Math.hypot(1, x);
  const phase = (kind === "low" ? -Math.atan(x) : Math.PI / 2 - Math.atan(x)) * (180 / Math.PI);
  return { fc, mag, db: 20 * Math.log10(mag), phase };
}

export const GATES = {
  AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: (a) => 1 - a,
  NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b
};

export const halfAdder = (a, b) => ({ sum: a ^ b, carry: a & b });

// --- Protection (simplified teaching models) --------------------------------

/** Magnetic pick-up band of a miniature circuit breaker, in multiples of its rating. */
export const BREAKER_BANDS = { B: [3, 5], C: [5, 10], D: [10, 20] };

export function breakerResponse(curve, In, I) {
  const m = I / In;
  const [lo, hi] = BREAKER_BANDS[curve];
  if (m <= 1.13) return "hold";
  if (m < lo) return "thermal";
  if (m < hi) return "either";
  return "magnetic";
}

/** Thermal overload relay: cold-start inverse-time curve with trip class 10, 20 or 30. */
export function overloadTripTime(cls, Ir, I) {
  const m = I / Ir;
  if (m <= 1.14) return Infinity;
  // Time constant chosen so that the trip time at 7.2 × Ir equals the class number in seconds
  const k = cls / Math.log(7.2 ** 2 / (7.2 ** 2 - 1.14 ** 2));
  return k * Math.log((m * m) / (m * m - 1.14 ** 2));
}

/** TT earthing: fault voltage on the frame, and the RCD condition R_A × IΔn ≤ 50 V. */
export function ttFault(U0, Ra, Rb, IdnMa) {
  const If = U0 / (Ra + Rb);
  const Uc = If * Ra;
  const Idn = IdnMa / 1000;
  return { If, Uc, rcdTrips: If >= Idn, safe: Ra * Idn <= 50 };
}
