// Exact step response of a series RLC circuit (capacitor voltage, zero initial state).
// Closed form, so it stays correct for any R, L, C (a fixed-step integrator diverges when R/L is large).

export function rlcStepVc(t, Vs, R, L, C) {
  const a = R / (2 * L);
  const w0 = 1 / Math.sqrt(L * C);
  const d = a * a - w0 * w0;
  if (Math.abs(d) < 1e-9 * w0 * w0) return Vs * (1 - Math.exp(-a * t) * (1 + a * t));
  if (d < 0) {
    const wd = Math.sqrt(-d);
    return Vs * (1 - Math.exp(-a * t) * (Math.cos(wd * t) + (a / wd) * Math.sin(wd * t)));
  }
  const s2 = -a - Math.sqrt(d);
  const s1 = (w0 * w0) / s2; // product of roots; avoids cancellation
  return Vs * (1 - (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1));
}

/** A time window long enough to show the response settling. */
export function rlcWindow(R, L, C) {
  const a = R / (2 * L);
  const w0 = 1 / Math.sqrt(L * C);
  const period = (2 * Math.PI) / w0;
  if (a >= w0) return (5 * (a + Math.sqrt(a * a - w0 * w0))) / (w0 * w0);
  return Math.min(5 / a, 12 * period);
}
