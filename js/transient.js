// Electro3D Lab 4.0 — Transient Response Laboratory (RC / RL / RLC)

export function renderTransientView(container, lang) {
  const isFr = lang === "fr";
  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header">
        <h2>${isFr ? "Laboratoire de réponse transitoire (RC / RL / RLC)" : "Transient Response Laboratory (RC / RL / RLC)"}</h2>
        <p>${isFr ? "Simulation temporelle réelle (charge/décharge RC, échelon RL et réponse RLC amortie)." : "Real time-domain numerical simulation for RC charging/discharging, RL step response, and RLC transient damping."}</p>
      </div>

      <div class="tools-grid">
        <section class="tool-card" style="grid-column: 1 / -1;">
          <div class="tool-card-head">
            <h3 id="tr-lab-title">${isFr ? "Circuit RC — Charge" : "RC Circuit — Charging"}</h3>
            <div class="mode-toggle" style="grid-template-columns: repeat(4, auto);">
              <button type="button" class="mode-btn active" data-tmode="rc_charge">RC ${isFr ? "Charge" : "Charge"}</button>
              <button type="button" class="mode-btn" data-tmode="rc_discharge">RC ${isFr ? "Décharge" : "Discharge"}</button>
              <button type="button" class="mode-btn" data-tmode="rl_step">RL ${isFr ? "Échelon" : "Step"}</button>
              <button type="button" class="mode-btn" data-tmode="rlc_step">RLC ${isFr ? "Réponse" : "Step"}</button>
            </div>
          </div>

          <div class="tool-form" style="grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));">
            <label>${isFr ? "Source V_s (V)" : "Supply V_s (V)"} <input id="tl-v" type="number" min="1" max="100" step="1" value="12" /></label>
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
        ? (isFr ? "Circuit RC — Charge" : "RC Circuit — Charging")
        : (isFr ? "Circuit RC — Décharge" : "RC Circuit — Discharging");
      infoHtml = `
        <div class="tool-res-row"><span>τ = R × C</span><strong>${(tau * 1000).toFixed(2)} ms</strong></div>
        <div class="tool-res-row"><span>${isFr ? "Durée simulée (5τ)" : "Duration (5τ)"}</span><strong>${(tEnd * 1000).toFixed(2)} ms</strong></div>
        <div class="tool-res-row"><span>${isFr ? "Énergie max ½CV²" : "Max Energy ½CV²"}</span><strong>${(0.5 * C * Vs * Vs * 1000).toFixed(2)} mJ</strong></div>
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
      $("tr-lab-title").textContent = isFr ? "Circuit RL — Échelon de courant" : "RL Circuit — Current Step Response";
      infoHtml = `
        <div class="tool-res-row"><span>τ = L / R</span><strong>${(tau * 1000).toFixed(2)} ms</strong></div>
        <div class="tool-res-row"><span>I_∞ = V_s / R</span><strong>${(Imax * 1000).toFixed(1)} mA</strong></div>
        <div class="tool-res-row"><span>${isFr ? "Énergie ½LI²" : "Energy ½LI²"}</span><strong>${(0.5 * L * Imax * Imax * 1000).toFixed(2)} mJ</strong></div>
      `;
    } else {
      // Series RLC numerical integration (RK4 for capacitor voltage Vc)
      const w0 = 1 / Math.sqrt(L * C);
      const zeta = (R / 2) * Math.sqrt(C / L);
      tEnd = Math.min(0.2, Math.max(0.008, (6 * 2 * Math.PI) / w0));
      const dt = tEnd / steps;
      let vc = 0;
      let ic = 0;
      maxY = Vs * 1.9;
      for (let i = 0; i <= steps; i++) {
        ptsV.push({ t: i * dt, y: vc });
        // dVc/dt = ic / C ; dIc/dt = (Vs - R*ic - Vc) / L
        const k1v = ic / C;
        const k1i = (Vs - R * ic - vc) / L;
        const k2v = (ic + 0.5 * dt * k1i) / C;
        const k2i = (Vs - R * (ic + 0.5 * dt * k1i) - (vc + 0.5 * dt * k1v)) / L;
        const k3v = (ic + 0.5 * dt * k2i) / C;
        const k3i = (Vs - R * (ic + 0.5 * dt * k2i) - (vc + 0.5 * dt * k2v)) / L;
        const k4v = (ic + dt * k3i) / C;
        const k4i = (Vs - R * (ic + dt * k3i) - (vc + dt * k3v)) / L;
        vc += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        ic += (dt / 6) * (k1i + 2 * k2i + 2 * k3i + k4i);
      }
      const regime = zeta < 0.98
        ? (isFr ? "Sous-amorti (oscillant)" : "Underdamped (oscillating)")
        : zeta > 1.02
          ? (isFr ? "Sur-amorti" : "Overdamped")
          : (isFr ? "Amortissement critique" : "Critically damped");
      $("tr-lab-title").textContent = isFr ? "Circuit RLC Série — Réponse RK4" : "Series RLC — RK4 Transient Response";
      infoHtml = `
        <div class="tool-res-row"><span>f₀ = 1/(2π√LC)</span><strong>${(w0 / (2 * Math.PI)).toFixed(1)} Hz</strong></div>
        <div class="tool-res-row"><span>${isFr ? "Amortissement ζ" : "Damping Ratio ζ"}</span><strong>${zeta.toFixed(3)} (${regime})</strong></div>
        <div class="tool-res-row"><span>${isFr ? "Méthode numérique" : "Numerical Solver"}</span><strong>RK4 (240 steps)</strong></div>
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
