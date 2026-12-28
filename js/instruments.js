// Electro3D Lab 3.0 — Live Virtual Digital Multimeter & Oscilloscope

export function renderInstrumentsView(container, lang, moduleDef, params, computed, isPaused, onTogglePause) {
  const isFr = lang === "fr";
  const isAc = ["ac_power", "faraday", "transformer", "three_phase", "rlc_series", "diode_rectifier"].includes(moduleDef.id);
  const vRms = computed.V || computed.V1 || computed.VL || computed.Vrms || computed.Vin || params.V || 0;
  const iRms = computed.I || computed.Itot || computed.IL || (computed.ImA ? computed.ImA / 1000 : 0) || (computed.Idc_mA ? computed.Idc_mA / 1000 : 0) || 0;
  const rVal = computed.Req || computed.Z || params.R || params.R1 || 0;
  const freq = params.f || (isAc ? 50 : 0);
  const phiDeg = params.phi ?? (params.cosphi ? (Math.acos(Math.max(-1, Math.min(1, params.cosphi))) * 180) / Math.PI : 0);

  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header">
        <h2>${isFr ? "Instruments de mesure virtuels" : "Virtual Measurement Instruments"}</h2>
        <p>${isFr ? `Synchronisé en direct avec : ${moduleDef.title.fr}` : `Live-synced with active module: ${moduleDef.title.en}`}</p>
      </div>

      <div class="tools-grid">
        <!-- Digital Multimeter -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${isFr ? "Multimètre numérique (DMM)" : "Digital Multimeter (DMM)"}</h3>
            <span class="tool-tag">${isAc ? "AC / RMS" : "DC"}</span>
          </div>
          <div class="dmm-screen">
            <div class="dmm-mode" id="dmm-mode-label">V ${isAc ? "AC" : "DC"}</div>
            <div class="dmm-value mono" id="dmm-readout">${vRms.toFixed(2)}</div>
            <div class="dmm-unit" id="dmm-unit">V</div>
          </div>
          <div class="mode-toggle" style="grid-template-columns: repeat(3, 1fr);">
            <button type="button" class="mode-btn active" data-dmm="V">${isFr ? "Tension (V)" : "Voltage (V)"}</button>
            <button type="button" class="mode-btn" data-dmm="I">${isFr ? "Courant (A)" : "Current (A)"}</button>
            <button type="button" class="mode-btn" data-dmm="R">${isFr ? "Résistance (Ω)" : "Resistance (Ω)"}</button>
          </div>
          <div class="tip-card" id="dmm-probe-tip">
            <div class="tip-title">${isFr ? "Branchement des sondes" : "Probe Placement"}</div>
            <p id="dmm-probe-text">${isFr ? "Voltmètre : branchement EN PARALLÈLE aux bornes du composant." : "Voltmeter: connect IN PARALLEL across the component terminals."}</p>
          </div>
        </section>

        <!-- Virtual Oscilloscope -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${isFr ? "Oscilloscope virtuel" : "Virtual Oscilloscope"}</h3>
            <span class="tool-tag">${freq > 0 ? `${freq} Hz` : "DC"}</span>
          </div>
          <canvas id="scope-canvas" class="scope-canvas" width="460" height="210"></canvas>
          <div class="scope-metrics">
            <div class="tool-res-row"><span>V_rms / V_peak</span><strong>${vRms.toFixed(1)} V / ${(vRms * Math.SQRT2).toFixed(1)} V</strong></div>
            <div class="tool-res-row"><span>I_rms / φ</span><strong>${iRms.toFixed(2)} A / ${phiDeg.toFixed(1)}°</strong></div>
            <div class="tool-res-row"><span>${isFr ? "Fréquence / Période" : "Frequency / Period"}</span><strong>${freq > 0 ? `${freq} Hz / ${(1000 / freq).toFixed(2)} ms` : "DC (∞)"}</strong></div>
          </div>
          <div class="tool-form">
            <label>${isFr ? "Base de temps (ms/div)" : "Timebase (ms/div)"}
              <select id="scope-time">
                <option value="2">2 ms/div</option>
                <option value="5" selected>5 ms/div</option>
                <option value="10">10 ms/div</option>
              </select>
            </label>
            <label>${isFr ? "Échelle V (gain)" : "Vertical Scale"}
              <select id="scope-gain">
                <option value="0.6">0.6×</option>
                <option value="1" selected>1.0×</option>
                <option value="1.4">1.4×</option>
              </select>
            </label>
          </div>
        </section>
      </div>
    </div>
  `;

  // DMM interactions
  const readout = container.querySelector("#dmm-readout");
  const unitEl = container.querySelector("#dmm-unit");
  const modeLabel = container.querySelector("#dmm-mode-label");
  const probeText = container.querySelector("#dmm-probe-text");

  container.querySelectorAll("[data-dmm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-dmm]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.dmm;
      if (mode === "V") {
        modeLabel.textContent = `V ${isAc ? "AC" : "DC"}`;
        readout.textContent = vRms.toFixed(2);
        unitEl.textContent = "V";
        probeText.textContent = isFr
          ? "Voltmètre : branchement EN PARALLÈLE aux bornes du composant."
          : "Voltmeter: connect IN PARALLEL across the component terminals.";
      } else if (mode === "I") {
        modeLabel.textContent = `A ${isAc ? "AC" : "DC"}`;
        readout.textContent = iRms.toFixed(3);
        unitEl.textContent = "A";
        probeText.textContent = isFr
          ? "Ampèremètre : branchement EN SÉRIE dans la boucle (coupez le circuit pour insérer)."
          : "Ammeter: connect IN SERIES in the current path (open the loop to insert).";
      } else {
        modeLabel.textContent = "Ω";
        readout.textContent = rVal > 0 ? rVal.toFixed(2) : "—";
        unitEl.textContent = "Ω";
        probeText.textContent = isFr
          ? "Ohmmètre : mesurez toujours HORS TENSION sur un composant isolé."
          : "Ohmmeter: always measure on an UNPOWERED, isolated component.";
      }
    });
  });

  // Draw live oscilloscope waveform
  const canvas = container.querySelector("#scope-canvas");
  const drawScope = () => {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.getBoundingClientRect().width || 440;
    const h = 210;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#07111f";
    ctx.fillRect(0, 0, w, h);

    // Graticule grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += w / 10) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += h / 6) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const midY = h / 2;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(w, midY); ctx.stroke();

    const msDiv = Number(container.querySelector("#scope-time").value) || 5;
    const gain = Number(container.querySelector("#scope-gain").value) || 1;
    const totalSec = (msDiv * 10) / 1000;
    const phiRad = (phiDeg * Math.PI) / 180;
    const vAmp = Math.min(midY - 14, midY * 0.65 * gain);
    const iAmp = Math.min(midY - 22, midY * 0.42 * gain);

    // CH1 Voltage (Cyan)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const frac = i / 160;
      const t = frac * totalSec;
      const x = frac * w;
      const y = isAc
        ? (moduleDef.id === "diode_rectifier"
          ? midY - Math.max(0, Math.sin(2 * Math.PI * freq * t)) * vAmp
          : midY - Math.sin(2 * Math.PI * freq * t) * vAmp)
        : midY - vAmp * 0.65;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // CH2 Current (Amber)
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const frac = i / 160;
      const t = frac * totalSec;
      const x = frac * w;
      const y = isAc
        ? midY - Math.sin(2 * Math.PI * freq * t - phiRad) * iAmp
        : midY - iAmp * 0.65;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Legend
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("CH1: V(t)", 10, 16);
    ctx.fillStyle = "#f59e0b";
    ctx.fillText("CH2: I(t)", 90, 16);
  };

  container.querySelector("#scope-time").addEventListener("change", drawScope);
  container.querySelector("#scope-gain").addEventListener("change", drawScope);
  requestAnimationFrame(drawScope);
}
