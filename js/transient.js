// Electro3D Lab — Transient Response Laboratory (RC / RL / RLC)
import { rlcStepVc, rlcWindow } from "./transient-math.js";
import { tr } from "./i18n/localize.js";

export function renderTransientView(container, lang) {
  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header">
        <h2>${tr(lang, "Transient Response Laboratory (RC / RL / RLC)", "Laboratoire de réponse transitoire (RC / RL / RLC)")}</h2>
        <p>${tr(lang, "Time-domain simulation for RC charging/discharging, RL step response, and RLC transient damping.", "Simulation temporelle (charge/décharge RC, échelon RL et réponse RLC amortie).")}</p>
      </div>

      <div class="tools-grid">
        <section class="tool-card" style="grid-column: 1 / -1;">
          <div class="tool-card-head">
            <h3 id="tr-lab-title">${tr(lang, "RC Circuit — Charging", "Circuit RC — Charge")}</h3>
            <div class="mode-toggle" style="grid-template-columns: repeat(4, auto);">
              <button type="button" class="mode-btn active" data-tmode="rc_charge">RC ${tr(lang, "Charge", "Charge")}</button>
              <button type="button" class="mode-btn" data-tmode="rc_discharge">RC ${tr(lang, "Discharge", "Décharge")}</button>
              <button type="button" class="mode-btn" data-tmode="rl_step">RL ${tr(lang, "Step", "Échelon")}</button>
              <button type="button" class="mode-btn" data-tmode="rlc_step">RLC ${tr(lang, "Step", "Réponse")}</button>
            </div>
          </div>

          <div class="tool-form" style="grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));">
            <label>${tr(lang, "Supply V_s (V)", "Source V_s (V)")} <input id="tl-v" type="number" min="1" max="100" step="1" value="12" /></label>
            <label>R (Ω) <input id="tl-r" type="number" min="1" max="10000" step="10" value="100" /></label>
            <label>C (µF) <input id="tl-c" type="number" min="1" max="2000" step="10" value="220" /></label>
            <label>L (mH) <input id="tl-l" type="number" min="1" max="2000" step="10" value="200" /></label>
          </div>

          <canvas id="transient-canvas" class="scope-canvas" width="900" height="250" style="height:250px;"></canvas>
          <div class="tool-output" id="tl-metrics"></div>
        </section>
      </div>
    </div>
  `;

  let mode = "rc_charge";
  const $ = (id) => container.querySelector(`#${id}`);

  const simulateAndDraw = () => {
    const Vs = Math.max(1, Number($("tl-v").value) || 12);
    const R = Math.max(1, Number($("tl-r").value) || 100);
    const C = Math.max(1, Number($("tl-c").value) || 220) * 1e-6;
    const L = Math.max(1, Number($("tl-l").value) || 200) * 1e-3;

    const canvas = $("transient-canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.getBoundingClientRect().width || 860;
    const h = 250;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#07111f";
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 48, r: 18, t: 22, b: 30 };
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;

    // Grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (plotH * i) / 4;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
      const x = pad.l + (plotW * i) / 5;
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + plotH); ctx.stroke();
    }

    const steps = 240;
    const ptsV = [];
    let tEnd = 0.1;
    let infoHtml = "";
    let maxY = Vs;

    if (mode === "rc_charge" || mode === "rc_discharge") {
      const tau = R * C;
      tEnd = Math.max(1e-4, tau * 5);
      for (let i = 0; i <= steps; i++) {
        const t = (tEnd * i) / steps;
        const vc = mode === "rc_charge"
          ? Vs * (1 - Math.exp(-t / tau))
          : Vs * Math.exp(-t / tau);
        ptsV.push({ t, y: vc });
      }
      $("tr-lab-title").textContent = mode === "rc_charge"
        ? (tr(lang, "RC Circuit — Charging", "Circuit RC — Charge"))
        : (tr(lang, "RC Circuit — Discharging", "Circuit RC — Décharge"));
      infoHtml = `
        <div class="tool-res-row"><span>τ = R × C</span><strong>${(tau * 1000).toFixed(2)} ms</strong></div>
        <div class="tool-res-row"><span>${tr(lang, "Duration (5τ)", "Durée simulée (5τ)")}</span><strong>${(tEnd * 1000).toFixed(2)} ms</strong></div>
        <div class="tool-res-row"><span>${tr(lang, "Max Energy ½CV²", "Énergie max ½CV²")}</span><strong>${(0.5 * C * Vs * Vs * 1000).toFixed(2)} mJ</strong></div>
      `;
    } else if (mode === "rl_step") {
      const tau = L / R;
      const Imax = Vs / R;
      maxY = Imax;
      tEnd = Math.max(1e-4, tau * 5);
      for (let i = 0; i <= steps; i++) {
        const t = (tEnd * i) / steps;
        ptsV.push({ t, y: Imax * (1 - Math.exp(-t / tau)) });
      }
      $("tr-lab-title").textContent = tr(lang, "RL Circuit — Current Step Response", "Circuit RL — Échelon de courant");
      infoHtml = `
        <div class="tool-res-row"><span>τ = L / R</span><strong>${(tau * 1000).toFixed(2)} ms</strong></div>
        <div class="tool-res-row"><span>I_∞ = V_s / R</span><strong>${(Imax * 1000).toFixed(1)} mA</strong></div>
        <div class="tool-res-row"><span>${tr(lang, "Energy ½LI²", "Énergie ½LI²")}</span><strong>${(0.5 * L * Imax * Imax * 1000).toFixed(2)} mJ</strong></div>
      `;
    } else {
      const w0 = 1 / Math.sqrt(L * C);
      const zeta = (R / 2) * Math.sqrt(C / L);
      tEnd = rlcWindow(R, L, C);
      for (let i = 0; i <= 600; i++) {
        const t = (tEnd * i) / 600;
        ptsV.push({ t, y: rlcStepVc(t, Vs, R, L, C) });
      }
      maxY = Math.max(Vs, ...ptsV.map((p) => p.y)) * 1.08;
      const regime = zeta < 0.98
        ? (tr(lang, "Underdamped (oscillating)", "Sous-amorti (oscillant)"))
        : zeta > 1.02
          ? (tr(lang, "Overdamped", "Sur-amorti"))
          : (tr(lang, "Critically damped", "Amortissement critique"));
      $("tr-lab-title").textContent = tr(lang, "Series RLC — Step Response", "Circuit RLC Série — Réponse indicielle");
      infoHtml = `
        <div class="tool-res-row"><span>f₀ = 1/(2π√LC)</span><strong>${(w0 / (2 * Math.PI)).toFixed(1)} Hz</strong></div>
        <div class="tool-res-row"><span>${tr(lang, "Damping Ratio ζ", "Amortissement ζ")}</span><strong>${zeta.toFixed(3)} (${regime})</strong></div>
        <div class="tool-res-row"><span>${tr(lang, "Method", "Méthode")}</span><strong>${tr(lang, "Exact analytical solution", "Solution analytique exacte")}</strong></div>
      `;
    }

    // Axes
    ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + plotH);
    ctx.lineTo(pad.l + plotW, pad.t + plotH);
    ctx.stroke();

    // Curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ptsV.forEach((pt, idx) => {
      const x = pad.l + (pt.t / tEnd) * plotW;
      const y = pad.t + plotH - Math.max(0, Math.min(1, pt.y / maxY)) * plotH;
      idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 11px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(`0 → ${(tEnd * 1000).toFixed(1)} ms`, pad.l + plotW, h - 8);
    ctx.textAlign = "left";
    ctx.fillText(mode === "rl_step" ? "I(t)" : "V_c(t)", pad.l + 6, pad.t + 12);

    $("tl-metrics").innerHTML = infoHtml;
  };

  container.querySelectorAll("[data-tmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-tmode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.tmode;
      simulateAndDraw();
    });
  });
  ["tl-v", "tl-r", "tl-c", "tl-l"].forEach((id) => $(id).addEventListener("input", simulateAndDraw));
  requestAnimationFrame(simulateAndDraw);
}
