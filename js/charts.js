import { tc } from "./i18n/canvas.js";
// Lightweight native Canvas engineering charts for Electro3D Lab 2.0

const PALETTE = {
  bg: "#0b1424",
  grid: "rgba(148, 163, 184, 0.14)",
  axis: "rgba(148, 163, 184, 0.42)",
  text: "#94a3b8",
  bright: "#e2e8f0",
  cyan: "#38bdf8",
  amber: "#f59e0b",
  green: "#22c55e",
  red: "#f43f5e",
  purple: "#a78bfa"
};

function setupCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(240, Math.round(rect.width || canvas.width || 320));
  const h = Math.max(140, Math.round(rect.height || canvas.height || 162));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, w, h);
  return { ctx, w, h };
}

function drawAxes(ctx, pad, w, h, xLabel, yLabel) {
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;

  // Subtle horizontal & vertical grid
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (plotH * i) / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
    const x = pad.l + (plotW * i) / 4;
    ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + plotH); ctx.stroke();
  }

  // Primary axes
  ctx.strokeStyle = PALETTE.axis;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(pad.l, pad.t);
  ctx.lineTo(pad.l, pad.t + plotH);
  ctx.lineTo(pad.l + plotW, pad.t + plotH);
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = "600 10px Inter, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(tc(xLabel), pad.l + plotW, h - 5);
  ctx.textAlign = "left";
  ctx.fillText(tc(yLabel), pad.l + 4, pad.t + 10);

  return { plotW, plotH };
}

function drawDot(ctx, x, y, color, label) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.bg;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (label) {
    ctx.font = "700 10px 'JetBrains Mono', monospace";
    const tw = ctx.measureText(label).width + 10;
    const tx = Math.min((ctx.canvas.getBoundingClientRect().width || 300) - tw - 6, Math.max(38, x + 8));
    const ty = Math.max(22, y - 16);
    ctx.fillStyle = "rgba(11, 20, 36, 0.92)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tx - 4, ty - 11, tw, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.bright;
    ctx.textAlign = "left";
    ctx.fillText(label, tx + 1, ty);
  }
}

function drawBarChart(ctx, w, h, items) {
  const pad = { l: 16, r: 16, t: 20, b: 28 };
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;
  const maxVal = Math.max(1, ...items.map((i) => i.val));
  const bw = Math.min(54, (plotW / items.length) * 0.56);
  const step = plotW / items.length;

  ctx.strokeStyle = PALETTE.axis;
  ctx.beginPath();
  ctx.moveTo(pad.l, pad.t + plotH);
  ctx.lineTo(pad.l + plotW, pad.t + plotH);
  ctx.stroke();

  items.forEach((item, idx) => {
    const cx = pad.l + step * idx + step / 2;
    const bh = Math.max(3, (item.val / maxVal) * plotH);
    const y = pad.t + plotH - bh;
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.roundRect(cx - bw / 2, y, bw, bh, [4, 4, 0, 0]);
    ctx.fill();

    ctx.fillStyle = PALETTE.bright;
    ctx.font = "700 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(item.valText, cx, Math.max(11, y - 5));

    ctx.fillStyle = PALETTE.text;
    ctx.font = "600 10px Inter, sans-serif";
    ctx.fillText(tc(item.label), cx, h - 10);
  });
}

export function renderModuleChart(canvas, moduleId, params, computed) {
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas);
  const pad = { l: 34, r: 14, t: 16, b: 24 };

  if (moduleId === "ohm") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "V (0–240V)", "I (A)");
    const R = Math.max(2, params.R);
    const maxI = Math.max(10, 240 / R);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const v = (240 * i) / 40;
      const x = pad.l + (v / 240) * plotW;
      const y = pad.t + plotH - Math.min(1, (v / R) / maxI) * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    const px = pad.l + (params.V / 240) * plotW;
    const py = pad.t + plotH - Math.min(1, computed.I / maxI) * plotH;
    drawDot(ctx, px, py, PALETTE.amber, `${computed.I.toFixed(2)}A`);
    return;
  }

  if (moduleId === "power") {
    drawBarChart(ctx, w, h, [
      { label: "Power", val: computed.P / 1000, valText: `${(computed.P / 1000).toFixed(2)}kW`, color: PALETTE.cyan },
      { label: "Day", val: computed.Eday, valText: `${computed.Eday.toFixed(1)}kWh`, color: PALETTE.green },
      { label: "Month/10", val: computed.Emonth / 10, valText: `${computed.Emonth.toFixed(0)}kWh`, color: PALETTE.amber }
    ]);
    return;
  }

  if (moduleId === "kirchhoff") {
    if (computed.mode === "kvl") {
      drawBarChart(ctx, w, h, [
        { label: "Vs", val: computed.V, valText: `${computed.V.toFixed(1)}V`, color: PALETTE.cyan },
        { label: "V₁", val: computed.V1, valText: `${computed.V1.toFixed(1)}V`, color: PALETTE.amber },
        { label: "V₂", val: computed.V2, valText: `${computed.V2.toFixed(1)}V`, color: PALETTE.green }
      ]);
    } else {
      drawBarChart(ctx, w, h, [
        { label: "I_tot", val: computed.Itot, valText: `${computed.Itot.toFixed(2)}A`, color: PALETTE.cyan },
        { label: "I₁", val: computed.I1, valText: `${computed.I1.toFixed(2)}A`, color: PALETTE.green },
        { label: "I₂", val: computed.I2, valText: `${computed.I2.toFixed(2)}A`, color: PALETTE.purple }
      ]);
    }
    return;
  }

  if (moduleId === "series_parallel") {
    drawBarChart(ctx, w, h, [
      { label: "R₁", val: params.R1, valText: `${params.R1}Ω`, color: PALETTE.amber },
      { label: "R₂", val: params.R2, valText: `${params.R2}Ω`, color: PALETTE.purple },
      { label: "R_eq", val: computed.Req, valText: `${computed.Req.toFixed(1)}Ω`, color: PALETTE.cyan }
    ]);
    return;
  }

  if (moduleId === "ac_power") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "ωt (0–2π)", "V(t) / I(t)");
    const midY = pad.t + plotH / 2;
    const ampV = plotH * 0.42;
    const ampI = plotH * (0.14 + Math.min(0.28, (params.I / 50) * 0.28));
    const phi = computed.rad || 0;

    // Zero line
    ctx.strokeStyle = PALETTE.grid;
    ctx.beginPath(); ctx.moveTo(pad.l, midY); ctx.lineTo(pad.l + plotW, midY); ctx.stroke();

    // Voltage wave
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = pad.l + (i / 80) * plotW;
      const y = midY - Math.sin((i / 80) * Math.PI * 2) * ampV;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current wave (lagging by φ)
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = pad.l + (i / 80) * plotW;
      const y = midY - Math.sin((i / 80) * Math.PI * 2 - phi) * ampI;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = PALETTE.bright;
    ctx.font = "700 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(`φ=${params.phi}° cosφ=${computed.cosPhi.toFixed(2)}`, w - 16, pad.t + 11);
    return;
  }

  if (moduleId === "faraday") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "f (0–120 Hz)", "X_L (Ω)");
    const L = computed.L_mH / 1000;
    const maxXL = Math.max(10, 2 * Math.PI * 120 * L);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t + plotH);
    ctx.lineTo(pad.l + plotW, pad.t);
    ctx.stroke();
    const px = pad.l + (params.f / 120) * plotW;
    const py = pad.t + plotH - (computed.XL / maxXL) * plotH;
    drawDot(ctx, px, py, PALETTE.amber, `${computed.XL.toFixed(1)}Ω`);
    return;
  }

  if (moduleId === "voltage_divider") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "R₂ (0–50 kΩ)", "V_out (V)");
    const maxV = Math.max(5, params.Vin);
    // 3.3V ESP32 reference line
    if (maxV >= 3.3) {
      const sy = pad.t + plotH - (3.3 / maxV) * plotH;
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = PALETTE.green;
      ctx.beginPath(); ctx.moveTo(pad.l, sy); ctx.lineTo(pad.l + plotW, sy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PALETTE.green;
      ctx.font = "600 9px 'JetBrains Mono', monospace";
      ctx.fillText("3.3V", pad.l + 4, Math.max(pad.t + 10, sy - 3));
    }
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const r2 = i;
      const vout = params.Vin * (r2 / (params.R1 + r2));
      const x = pad.l + (r2 / 50) * plotW;
      const y = pad.t + plotH - (vout / maxV) * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    const px = pad.l + (params.R2 / 50) * plotW;
    const py = pad.t + plotH - (computed.Vout / maxV) * plotH;
    drawDot(ctx, px, py, computed.Vout > 3.35 ? PALETTE.amber : PALETTE.green, `${computed.Vout.toFixed(2)}V`);
    return;
  }

  if (moduleId === "capacitor_rc") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "t (0 → 5τ)", "V_c(t)");
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const frac = i / 60; // t / (5*tau)
      const norm = 1 - Math.exp(-frac * 5);
      const x = pad.l + frac * plotW;
      const y = pad.t + plotH - norm * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    // 1τ marker (63.2%)
    const x1 = pad.l + 0.2 * plotW;
    const y1 = pad.t + plotH - 0.632 * plotH;
    drawDot(ctx, x1, y1, PALETTE.amber, "1τ 63%");
    // 5τ marker (99.3%)
    const x5 = pad.l + plotW;
    const y5 = pad.t + plotH - 0.993 * plotH;
    drawDot(ctx, x5, y5, PALETTE.green, "5τ 99%");
    return;
  }

  if (moduleId === "transformer") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "N₂ (2–25)", "V₂ (V)");
    const maxV2 = Math.max(params.V1, params.V1 * (25 / params.N1));
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 2; i <= 25; i++) {
      const v2 = params.V1 * (i / params.N1);
      const x = pad.l + ((i - 2) / 23) * plotW;
      const y = pad.t + plotH - (v2 / maxV2) * plotH;
      i === 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    const px = pad.l + ((params.N2 - 2) / 23) * plotW;
    const py = pad.t + plotH - (computed.V2 / maxV2) * plotH;
    drawDot(ctx, px, py, PALETTE.amber, `${computed.V2.toFixed(0)}V`);
    return;
  }

  if (moduleId === "three_phase") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "ωt (0–2π)", "L1 / L2 / L3");
    const midY = pad.t + plotH / 2;
    const amp = plotH * 0.4;
    const waves = [
      { col: PALETTE.red, shift: 0 },
      { col: PALETTE.amber, shift: (2 * Math.PI) / 3 },
      { col: PALETTE.cyan, shift: (4 * Math.PI) / 3 }
    ];
    waves.forEach((wv) => {
      ctx.strokeStyle = wv.col;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = pad.l + (i / 80) * plotW;
        const y = midY - Math.sin((i / 80) * Math.PI * 2 + wv.shift) * amp;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    // Lagging I_L1 dashed line
    const phi = Math.acos(Math.max(0.5, Math.min(1, params.cosphi || 0.85)));
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = pad.l + (i / 80) * plotW;
      const y = midY - Math.sin((i / 80) * Math.PI * 2 - phi) * (amp * 0.65);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }

  if (moduleId === "rlc_series") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "f (10–200 Hz)", "Z (Ω)");
    const L = params.L * 1e-3;
    const C = params.C * 1e-6;
    const pts = [];
    let maxZ = 1;
    for (let f = 10; f <= 200; f += 2) {
      const xl = 2 * Math.PI * f * L;
      const xc = 1 / (2 * Math.PI * f * C);
      const z = Math.sqrt(params.R * params.R + (xl - xc) * (xl - xc));
      if (z > maxZ) maxZ = z;
      pts.push({ f, z });
    }
    maxZ = Math.min(maxZ, 300);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const x = pad.l + ((pt.f - 10) / 190) * plotW;
      const y = pad.t + plotH - Math.min(1, pt.z / maxZ) * plotH;
      idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    const px = pad.l + ((params.f - 10) / 190) * plotW;
    const py = pad.t + plotH - Math.min(1, computed.Z / maxZ) * plotH;
    drawDot(ctx, px, py, computed.isResonant ? PALETTE.green : PALETTE.amber, `${computed.Z.toFixed(0)}Ω`);
    return;
  }

  if (moduleId === "diode_rectifier") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "ωt (0–4π)", "V_in / V_dc");
    const midY = pad.t + plotH / 2;
    const amp = plotH * 0.4;
    ctx.strokeStyle = PALETTE.grid;
    ctx.beginPath(); ctx.moveTo(pad.l, midY); ctx.lineTo(pad.l + plotW, midY); ctx.stroke();

    // Dashed AC input
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = pad.l + (i / 80) * plotW;
      const y = midY - Math.sin((i / 80) * Math.PI * 4) * amp;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Solid rectified DC output
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = pad.l + (i / 80) * plotW;
      const s = Math.sin((i / 80) * Math.PI * 4);
      const y = midY - Math.max(0, s) * amp * 0.92;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (moduleId === "bridge_rectifier") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "ωt (0–4π)", "V_out (Full-Wave)");
    const midY = pad.t + plotH - 12;
    const amp = plotH * 0.72;
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = pad.l + (i / 80) * plotW;
      const y = midY - Math.abs(Math.sin((i / 80) * Math.PI * 2)) * amp;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    return;
  }

  if (moduleId === "cap_filter") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "ωt (0–4π)", "Filtered DC");
    const baseY = pad.t + plotH - 10;
    const maxV = Math.max(1, computed.Vpk || 15);
    const rip = Math.min(0.65, (computed.Vr || 1) / maxV);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const frac = i / 100;
      const wave = Math.abs(Math.sin(frac * Math.PI * 4));
      const smooth = (1 - rip) + rip * wave;
      const x = pad.l + frac * plotW;
      const y = baseY - smooth * plotH * 0.82;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    return;
  }

  if (moduleId === "zener_regulator") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "V_in (0–20 V)", "V_out (V)");
    const maxV = 20;
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let vin = 0; vin <= 20; vin += 0.5) {
      const vopen = vin * (params.Rl / (params.Rs + params.Rl));
      const vout = Math.min(params.Vz, vopen);
      const x = pad.l + (vin / maxV) * plotW;
      const y = pad.t + plotH - (vout / maxV) * plotH;
      vin === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    const px = pad.l + (params.Vin / maxV) * plotW;
    const py = pad.t + plotH - (computed.Vout / maxV) * plotH;
    drawDot(ctx, px, py, computed.regulating ? PALETTE.green : PALETTE.amber, `${computed.Vout.toFixed(1)}V`);
    return;
  }

  if (moduleId === "dc_motor") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "Load (0.1–1.0)", "RPM / E_b");
    const maxRpm = Math.max(1000, (params.V / 0.12) * 9.55);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 1; i <= 40; i++) {
      const ld = i / 40;
      const eb = Math.max(0, params.V - ((ld * 1.2) / 0.12) * params.Ra);
      const rpm = (eb / 0.12) * 9.55;
      const x = pad.l + ld * plotW;
      const y = pad.t + plotH - Math.min(1, rpm / maxRpm) * plotH;
      i === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    drawDot(ctx, pad.l + params.load * plotW, pad.t + plotH - Math.min(1, computed.rpm / maxRpm) * plotH, PALETTE.green, `${computed.rpm.toFixed(0)}rpm`);
    return;
  }

  if (moduleId === "star_delta") {
    const s3 = Math.sqrt(3);
    const iy = (params.VL / s3) / params.Z;
    const id = (params.VL * s3) / params.Z;
    drawBarChart(ctx, w, h, [
      { label: "Star I_Y", val: iy, valText: `${iy.toFixed(1)}A`, color: PALETTE.green },
      { label: "Delta I_Δ", val: id, valText: `${id.toFixed(1)}A`, color: PALETTE.amber },
      { label: "Active", val: computed.IL, valText: `${computed.IL.toFixed(1)}A`, color: PALETTE.cyan }
    ]);
    return;
  }

  if (moduleId === "solar_pv") {
    const { plotW, plotH } = drawAxes(ctx, pad, w, h, "V (0–V_oc)", "P (W)");
    const Voc = params.Voc;
    const Isc = computed.Isc;
    const maxP = Math.max(10, Voc * Isc * 0.85);
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const v = (Voc * i) / 50;
      const current = Isc * (1 - Math.pow(v / Voc, 5));
      const p = v * Math.max(0, current);
      const x = pad.l + (v / Voc) * plotW;
      const y = pad.t + plotH - Math.min(1, p / maxP) * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    drawDot(ctx, pad.l + (computed.Vmp / Voc) * plotW, pad.t + plotH - Math.min(1, computed.Pmax / maxP) * plotH, PALETTE.green, `${computed.Pmax.toFixed(0)}W`);
  }
}
