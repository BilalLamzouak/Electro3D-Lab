// "Explain this result": the current slider values substituted into each law, step by step.
const n = (x, d = 2) => (Number.isFinite(x) ? +x.toFixed(d) : "—");

const T = {
  current: { en: "Current", fr: "Courant", ar: "التيار" },
  power: { en: "Power", fr: "Puissance", ar: "القدرة" },
  energy: { en: "Energy and cost", fr: "Énergie et coût", ar: "الطاقة والكلفة" },
  req: { en: "Equivalent resistance", fr: "Résistance équivalente", ar: "المقاومة المكافئة" },
  drops: { en: "Voltage drops", fr: "Chutes de tension", ar: "هبوطات الجهد" },
  check: { en: "Check", fr: "Vérification", ar: "التحقق" },
  branch: { en: "Branch currents", fr: "Courants de branche", ar: "تيارات الفروع" },
  react: { en: "Reactance", fr: "Réactance", ar: "المفاعلة" },
  imped: { en: "Impedance", fr: "Impédance", ar: "الممانعة" },
  induct: { en: "Inductance", fr: "Inductance", ar: "المحاثة" },
  volt: { en: "Voltage", fr: "Tension", ar: "الجهد" },
  ratio: { en: "Turns ratio", fr: "Rapport de spires", ar: "نسبة اللفات" },
  time: { en: "Time constant", fr: "Constante de temps", ar: "الثابت الزمني" },
  res: { en: "Resonance", fr: "Résonance", ar: "الرنين" },
  peak: { en: "Peak value", fr: "Valeur crête", ar: "القيمة العظمى" },
  avg: { en: "Average output", fr: "Sortie moyenne", ar: "متوسط الخرج" },
  ripple: { en: "Ripple", fr: "Ondulation", ar: "التموج" },
  emf: { en: "Back-EMF and speed", fr: "F.c.é.m et vitesse", ar: "القوة العكسية والسرعة" },
  phase: { en: "Winding voltage", fr: "Tension d'enroulement", ar: "جهد الملف" },
  mpp: { en: "Maximum power point", fr: "Point de puissance maximale", ar: "نقطة القدرة العظمى" }
};

export function explain(id, p, c) {
  switch (id) {
    case "ohm": return [[T.current, `I = V / R = ${p.V} / ${p.R} = ${n(c.I)} A`], [T.power, `P = V × I = ${p.V} × ${n(c.I)} = ${n(c.P, 1)} W`]];
    case "power": return [[T.power, `P = V × I = ${p.V} × ${p.I} = ${n(c.P, 0)} W`], [T.energy, `E = P × t / 1000 = ${n(c.P, 0)} × ${p.t} / 1000 = ${n(c.Eday)} kWh`], [T.energy, `30 × ${n(c.Eday)} = ${n(c.Emonth)} kWh ; × ${p.rate} = ${n(c.Emonth * p.rate)}`]];
    case "kirchhoff": return c.mode === "kvl"
      ? [[T.current, `I = V / (R₁ + R₂) = ${p.V} / (${p.R1} + ${p.R2}) = ${n(c.I, 3)} A`], [T.drops, `V₁ = I × R₁ = ${n(c.V1)} V ; V₂ = I × R₂ = ${n(c.V2)} V`], [T.check, `V₁ + V₂ = ${n(c.V1)} + ${n(c.V2)} = ${n(c.V1 + c.V2)} V = V`]]
      : [[T.branch, `I₁ = V / R₁ = ${p.V} / ${p.R1} = ${n(c.I1)} A`], [T.branch, `I₂ = V / R₂ = ${p.V} / ${p.R2} = ${n(c.I2)} A`], [T.check, `I_tot = I₁ + I₂ = ${n(c.I1)} + ${n(c.I2)} = ${n(c.Itot)} A`]];
    case "series_parallel": return c.mode === "parallel"
      ? [[T.req, `R_eq = R₁·R₂ / (R₁ + R₂) = ${p.R1}×${p.R2} / ${p.R1 + p.R2} = ${n(c.Req)} Ω`], [T.branch, `I₁ = ${p.V}/${p.R1} = ${n(c.I1)} A ; I₂ = ${p.V}/${p.R2} = ${n(c.I2)} A`], [T.current, `I = V / R_eq = ${p.V} / ${n(c.Req)} = ${n(c.Itot)} A`]]
      : [[T.req, `R_eq = R₁ + R₂ = ${p.R1} + ${p.R2} = ${n(c.Req)} Ω`], [T.current, `I = V / R_eq = ${p.V} / ${n(c.Req)} = ${n(c.Itot, 3)} A`], [T.drops, `V₁ = ${n(c.V1)} V ; V₂ = ${n(c.V2)} V`]];
    case "ac_power": return [[T.power, `S = V × I = ${p.V} × ${p.I} = ${n(c.S, 0)} VA`], [T.power, `P = S × cos ${p.phi}° = ${n(c.P, 0)} W`], [T.power, `Q = S × sin ${p.phi}° = ${n(c.Q, 0)} VAR`], [T.check, `√(P² + Q²) = ${n(Math.hypot(c.P, c.Q), 0)} = S`]];
    case "faraday": return [[T.induct, `L = μ₀·μᵣ·N²·A / ℓ = ${n(c.L_mH, 3)} mH  (N = ${p.N})`], [T.react, `X_L = 2π·f·L = 2π × ${p.f} × ${n(c.L_mH / 1000, 6)} = ${n(c.XL)} Ω`], [T.volt, `V_L = X_L × I = ${n(c.XL)} × ${p.I} = ${n(c.V_ind)} V`]];
    case "voltage_divider": return [[T.ratio, `R₂ / (R₁ + R₂) = ${p.R2} / (${p.R1} + ${p.R2}) = ${n(c.ratio, 3)}`], [T.volt, `V_out = ${p.Vin} × ${n(c.ratio, 3)} = ${n(c.Vout)} V`], [T.check, `V_R1 = V_in − V_out = ${n(c.V1)} V`]];
    case "capacitor_rc": return [[T.time, `τ = R × C = ${p.R} kΩ × ${p.C} µF = ${n(c.tau, 3)} s`], [T.time, `5τ = ${n(c.t5)} s  (99.3 %)`], [T.energy, `E = ½·C·V² = ½ × ${p.C} µF × ${p.V}² = ${n(c.EmJ)} mJ`]];
    case "transformer": return [[T.ratio, `k = N₂ / N₁ = ${p.N2} / ${p.N1} = ${n(c.k, 3)}`], [T.volt, `V₂ = k × V₁ = ${n(c.V2, 1)} V`], [T.current, `I₁ = k × I₂ = ${n(c.I1)} A`], [T.check, `V₁·I₁ = ${n(p.V1 * c.I1, 0)} VA = V₂·I₂`]];
    case "three_phase": return [[T.power, `S = √3 × V_L × I_L = 1.732 × ${p.VL} × ${p.IL} = ${n(c.S, 0)} VA`], [T.power, `P = S × cos φ = ${n(c.S, 0)} × ${p.cosphi} = ${n(c.P, 0)} W`], [T.power, `Q = √(S² − P²) = ${n(c.Q, 0)} VAR`]];
    case "rlc_series": return [[T.react, `X_L = 2πfL = ${n(c.XL)} Ω ; X_C = 1/(2πfC) = ${n(c.XC)} Ω`], [T.imped, `Z = √(R² + (X_L − X_C)²) = √(${p.R}² + (${n(c.XL - c.XC)})²) = ${n(c.Z)} Ω`], [T.current, `I = 24 / Z = ${n(c.I, 3)} A`], [T.res, `f₀ = 1 / (2π√(LC)) = ${n(c.f0, 1)} Hz`]];
    case "diode_rectifier": return [[T.peak, `V_pk = √2 × ${p.Vrms} − 0.7 = ${n(c.VoutPeak)} V`], [T.avg, `V_dc = V_pk / π = ${n(c.Vdc)} V`], [T.current, `I_dc = V_dc / R = ${n(c.Idc_mA, 1)} mA`]];
    case "bridge_rectifier": return [[T.peak, `V_pk = √2 × ${p.Vrms} − 1.4 = ${n(c.VoutPeak)} V`], [T.avg, `V_dc = 2·V_pk / π = ${n(c.Vdc)} V`], [T.ripple, `f_out = 2 × ${p.f} = ${c.fOut} Hz`]];
    case "cap_filter": return [[T.current, `I_dc ≈ V_pk / R = ${n(c.Vpk)} / ${p.R} = ${n(c.Idc * 1000, 1)} mA`], [T.ripple, `V_r ≈ I_dc / (2fC) = ${n(c.Idc, 4)} / (2 × 50 × ${p.C}·10⁻⁶) = ${n(c.Vr)} V`], [T.avg, `V_dc ≈ V_pk − V_r/2 = ${n(c.Vavg)} V`]];
    case "zener_regulator": return [[T.current, `I_s = (V_in − V_out) / R_s = (${p.Vin} − ${n(c.Vout)}) / ${p.Rs} = ${n(c.Is * 1000, 1)} mA`], [T.current, `I_L = V_out / R_L = ${n(c.Il * 1000, 1)} mA`], [T.check, `I_z = I_s − I_L = ${n(c.Iz * 1000, 1)} mA ${c.regulating ? "> 0 ✓" : "= 0 ✗"}`]];
    case "dc_motor": return [[T.current, `I_a = T / k = ${n(c.torque)} / 0.12 = ${n(c.Ia)} A`], [T.emf, `E_b = V − I_a·R_a = ${p.V} − ${n(c.Ia)} × ${p.Ra} = ${n(c.Eb)} V`], [T.emf, `n = E_b / k × 60/2π = ${n(c.rpm, 0)} RPM`]];
    case "star_delta": return [[T.phase, c.mode === "delta" ? `V_ph = V_L = ${p.VL} V` : `V_ph = V_L / √3 = ${n(c.Vph, 1)} V`], [T.current, `I_ph = V_ph / Z = ${n(c.Iph)} A`], [T.current, c.mode === "delta" ? `I_L = √3 × I_ph = ${n(c.IL)} A` : `I_L = I_ph = ${n(c.IL)} A`]];
    case "solar_pv": return [[T.current, `I_sc = ${p.Isc_ref} × ${p.G}/1000 = ${n(c.Isc)} A`], [T.mpp, `V_mp ≈ 0.8 × ${p.Voc} = ${n(c.Vmp, 1)} V ; I_mp ≈ 0.92 × I_sc = ${n(c.Imp)} A`], [T.mpp, `P_max = V_mp × I_mp = ${n(c.Pmax, 1)} W`]];
    default: return [];
  }
}
