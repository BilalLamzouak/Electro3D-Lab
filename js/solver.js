// Electro3D Lab 4.0 — Pure Modified Nodal Analysis (MNA) DC Circuit Solver
// Solves linear resistive networks with DC voltage sources & resistors.
// Ground node must have id = 0.

/**
 * Solve a linear DC circuit using Modified Nodal Analysis (Ax = z).
 * @param {number} numNodes - Number of non-ground nodes (indexed 1..numNodes).
 * @param {Array<{a: number, b: number, value: number}>} resistors - Resistance in Ohms (value > 0).
 * @param {Array<{pos: number, neg: number, value: number}>} vSources - DC voltage sources in Volts.
 * @returns {{ nodeVoltages: Object<number, number>, sourceCurrents: number[], branchCurrents: number[] }}
 */
export function solveDCNodal(numNodes, resistors = [], vSources = []) {
  const m = vSources.length;
  const n = numNodes;
  const size = n + m;
  if (size === 0) return { nodeVoltages: { 0: 0 }, sourceCurrents: [], branchCurrents: [] };

  const A = Array.from({ length: size }, () => Array(size).fill(0));
  const z = Array(size).fill(0);

  // Stamp resistors (conductance G = 1 / R)
  for (const r of resistors) {
    if (!Number.isFinite(r.value) || r.value <= 0) {
      throw new Error(`Invalid resistor value: ${r.value}`);
    }
    const g = 1 / r.value;
    if (r.a > 0) A[r.a - 1][r.a - 1] += g;
    if (r.b > 0) A[r.b - 1][r.b - 1] += g;
    if (r.a > 0 && r.b > 0) {
      A[r.a - 1][r.b - 1] -= g;
      A[r.b - 1][r.a - 1] -= g;
    }
  }

  // Stamp independent DC voltage sources
  vSources.forEach((vs, idx) => {
    const row = n + idx;
    if (vs.pos > 0) {
      A[vs.pos - 1][row] += 1;
      A[row][vs.pos - 1] += 1;
    }
    if (vs.neg > 0) {
      A[vs.neg - 1][row] -= 1;
      A[row][vs.neg - 1] -= 1;
    }
    z[row] = vs.value;
  });

  // Gaussian elimination with partial pivoting
  for (let col = 0; col < size; col++) {
    let pivot = col;
    for (let row = col + 1; row < size; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    if (Math.abs(A[pivot][col]) < 1e-12) {
      throw new Error("Singular circuit matrix — check for floating nodes or shorted voltage sources.");
    }
    if (pivot !== col) {
      [A[col], A[pivot]] = [A[pivot], A[col]];
      [z[col], z[pivot]] = [z[pivot], z[col]];
    }
    const div = A[col][col];
    for (let row = col + 1; row < size; row++) {
      const factor = A[row][col] / div;
      for (let k = col; k < size; k++) A[row][k] -= factor * A[col][k];
      z[row] -= factor * z[col];
    }
  }

  // Back substitution
  const x = Array(size).fill(0);
  for (let row = size - 1; row >= 0; row--) {
    let sum = z[row];
    for (let k = row + 1; k < size; k++) sum -= A[row][k] * x[k];
    x[row] = sum / A[row][row];
  }

  const nodeVoltages = { 0: 0 };
  for (let i = 0; i < n; i++) nodeVoltages[i + 1] = x[i];
  const sourceCurrents = x.slice(n);
  const branchCurrents = resistors.map((r) => (nodeVoltages[r.a] - nodeVoltages[r.b]) / r.value);

  return { nodeVoltages, sourceCurrents, branchCurrents };
}

/**
 * Compute complex AC impedance Z = R + j(wL - 1/(wC))
 */
export function computeACImpedance(R, L_mH, C_uF, freqHz) {
  const w = 2 * Math.PI * freqHz;
  const L = L_mH * 1e-3;
  const C = C_uF * 1e-6;
  const XL = w * L;
  const XC = C > 0 ? 1 / (w * C) : Infinity;
  const imag = XL - (Number.isFinite(XC) ? XC : 0);
  const mag = Math.sqrt(R * R + imag * imag);
  const phaseRad = Math.atan2(imag, R);
  return { R, XL, XC, imag, mag, phaseRad, phaseDeg: (phaseRad * 180) / Math.PI, pf: Math.cos(phaseRad) };
}
