// What the virtual instruments read for each module (pure, unit-tested).
// Values are in base SI units (V, A, Ω, Hz, degrees).

export function getMeasurement(id, p, c) {
  const dc = (v, i, r, probe) => ({ kind: "dc", v, i, r, f: 0, phi: 0, probe });
  const ac = (v, i, r, f, phi, probe) => ({ kind: "ac", v, i, r, f, phi, probe });
  const src = { en: "at the source", fr: "à la source" };
  const load = { en: "on the load R", fr: "sur la charge R" };

  switch (id) {
    case "ohm": return dc(c.V, c.I, c.R, load);
    case "power": return dc(c.V, c.I, c.V / c.I, load);
    case "kirchhoff": {
      const i = c.mode === "kvl" ? c.I : c.Itot;
      return dc(c.V, i, c.V / i, src);
    }
    case "series_parallel": return dc(p.V, c.Itot, c.Req, src);
    case "ac_power": return ac(c.V, c.I, c.V / c.I, 50, c.phi, { en: "on the load (Ω = |Z|)", fr: "sur la charge (Ω = |Z|)" });
    case "faraday": return ac(c.V_ind, c.I, c.XL, c.f, 90, { en: "on the coil (Ω = X_L)", fr: "sur la bobine (Ω = X_L)" });
    case "voltage_divider": return dc(c.Vout, c.ImA / 1000, c.R2 * 1000, { en: "on R₂ (output)", fr: "sur R₂ (sortie)" });
    case "capacitor_rc": return dc(c.V, c.V / (c.R * 1000), c.R * 1000, { en: "source voltage, current at t = 0", fr: "tension source, courant à t = 0" });
    case "transformer": return ac(c.V2, c.I2, c.V2 / c.I2, 50, 0, { en: "on the secondary", fr: "au secondaire" });
    case "three_phase": return ac(c.VL, c.IL, null, 50, (Math.acos(Math.min(1, c.cosphi)) * 180) / Math.PI, { en: "line values", fr: "grandeurs de ligne" });
    case "rlc_series": return ac(24, c.I, c.Z, c.f, (Math.atan2(c.XL - c.XC, c.R) * 180) / Math.PI, { en: "at the source (Ω = |Z|)", fr: "à la source (Ω = |Z|)" });
    case "diode_rectifier": return { kind: "halfwave", v: c.Vdc, i: c.Idc_mA / 1000, r: c.R, f: 50, phi: 0, peak: c.VoutPeak, probe: load };
    case "bridge_rectifier": return { kind: "fullwave", v: c.Vdc, i: c.Idc_mA / 1000, r: c.R, f: c.f, phi: 0, peak: c.VoutPeak, probe: load };
    case "cap_filter": return { kind: "ripple", v: c.Vavg, i: c.Idc, r: c.R, f: 50, phi: 0, peak: c.Vpk, ripple: c.Vr, probe: load };
    case "zener_regulator": return dc(c.Vout, c.Il, c.Rl, load);
    case "dc_motor": return dc(c.V, c.Ia, c.Ra, { en: "armature (Ω = R_a)", fr: "induit (Ω = R_a)" });
    case "star_delta": return ac(c.VL, c.IL, c.Z, 50, 0, { en: "line values (Ω = winding Z)", fr: "grandeurs de ligne (Ω = Z bobine)" });
    case "solar_pv": return dc(c.Vmp, c.Imp, c.Vmp / c.Imp, { en: "at the maximum power point", fr: "au point de puissance maximale" });
    default: return dc(0, 0, null, src);
  }
}

/** Instantaneous voltage and current at time t (seconds). */
export function waveformAt(m, t) {
  const w = 2 * Math.PI * m.f;
  if (m.kind === "dc") return { v: m.v, i: m.i };
  if (m.kind === "ac") {
    return { v: m.v * Math.SQRT2 * Math.sin(w * t), i: m.i * Math.SQRT2 * Math.sin(w * t - (m.phi * Math.PI) / 180) };
  }
  let v;
  if (m.kind === "halfwave") v = m.peak * Math.max(0, Math.sin(w * t));
  else if (m.kind === "fullwave") v = m.peak * Math.abs(Math.sin(w * t));
  else {
    // ripple: recharge at each half-period, then linear discharge
    const half = 1 / (2 * m.f);
    const u = ((t % half) / half);
    v = Math.max(m.peak * Math.abs(Math.sin(w * t)), m.peak - m.ripple * u);
  }
  return { v, i: m.r ? v / m.r : 0 };
}

export function formatSI(value, unit) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const a = Math.abs(value);
  const [div, pre] = a >= 1e6 ? [1e6, "M"] : a >= 1e3 ? [1e3, "k"] : a >= 1 || a === 0 ? [1, ""] : a >= 1e-3 ? [1e-3, "m"] : [1e-6, "µ"];
  return `${(value / div).toFixed(2)} ${pre}${unit}`;
}
