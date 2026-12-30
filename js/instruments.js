// Electro3D Lab — Virtual Digital Multimeter & Oscilloscope
import { getMeasurement, waveformAt, formatSI } from "./measure.js";
import { localize, tr } from "./i18n/localize.js";

export function renderInstrumentsView(container, lang, moduleDef, params, computed) {
  const m = getMeasurement(moduleDef.id, params, computed);
  const isAc = m.kind === "ac";
  const tag = isAc ? "AC / RMS" : m.kind === "dc" ? "DC" : tr(lang, "DC (average)", "DC (moyenne)");
  const probe = localize(m.probe)[lang];
  const defaultTime = m.f > 0 ? [1, 2, 5, 10, 20].find((d) => d * 10 >= 2000 / m.f) || 20 : 5;

  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header">
        <h2>${tr(lang, "Virtual Measurement Instruments", "Instruments de mesure virtuels")}</h2>
        <p>${`${tr(lang, "Live-synced with", "Synchronisé avec")}: ${moduleDef.title[lang]} — ${probe}`}</p>
      </div>
      <div class="tools-grid">
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Digital Multimeter (DMM)", "Multimètre numérique (DMM)")}</h3>
            <span class="tool-tag">${tag}</span>
          </div>
          <div class="dmm-screen">
            <div class="dmm-mode" id="dmm-mode-label"></div>
            <div class="dmm-value mono" id="dmm-readout"></div>
          </div>
          <div class="mode-toggle" style="grid-template-columns: repeat(3, 1fr);">
            <button type="button" class="mode-btn" data-dmm="V">${tr(lang, "Voltage (V)", "Tension (V)")}</button>
            <button type="button" class="mode-btn" data-dmm="I">${tr(lang, "Current (A)", "Courant (A)")}</button>
            <button type="button" class="mode-btn" data-dmm="R">${tr(lang, "Resistance (Ω)", "Résistance (Ω)")}</button>
          </div>
          <div class="tip-card">
            <div class="tip-title">${tr(lang, "Probe Placement", "Branchement des sondes")}</div>
            <p id="dmm-probe-text"></p>
          </div>
        </section>
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Virtual Oscilloscope", "Oscilloscope virtuel")}</h3>
            <span class="tool-tag">${m.f > 0 ? `${m.f} Hz` : "DC"}</span>
          </div>
          <canvas id="scope-canvas" class="scope-canvas" width="460" height="210"></canvas>
          <div class="scope-metrics">
            <div class="tool-res-row"><span>${isAc ? "V_rms / V_peak" : "V"}</span><strong>${formatSI(m.v, "V")}${isAc ? " / " + formatSI(m.v * Math.SQRT2, "V") : ""}</strong></div>
            <div class="tool-res-row"><span>${isAc ? "I_rms / φ" : "I"}</span><strong>${formatSI(m.i, "A")}${isAc ? ` / ${m.phi.toFixed(1)}°` : ""}</strong></div>
            <div class="tool-res-row"><span>${tr(lang, "Frequency / Period", "Fréquence / Période")}</span><strong>${m.f > 0 ? `${m.f} Hz / ${(1000 / m.f).toFixed(2)} ms` : "DC"}</strong></div>
            <div class="tool-res-row"><span>${tr(lang, "Scales", "Calibres")}</span><strong id="scope-scale"></strong></div>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Timebase (ms/div)", "Base de temps (ms/div)")}
              <select id="scope-time">${[1, 2, 5, 10, 20].map((d) => `<option value="${d}" ${d === defaultTime ? "selected" : ""}>${d} ms/div</option>`).join("")}</select>
            </label>
            <label>${tr(lang, "Vertical gain", "Gain vertical")}
              <select id="scope-gain"><option value="0.6">0.6×</option><option value="1" selected>1.0×</option><option value="1.4">1.4×</option></select>
            </label>
          </div>
        </section>
      </div>
    </div>
  `;

  const $ = (sel) => container.querySelector(sel);
  const dmm = {
    V: [`V ${isAc ? "AC" : "DC"}`, formatSI(m.v, "V"), tr(lang, "Voltmeter: connect IN PARALLEL across the component.", "Voltmètre : EN PARALLÈLE aux bornes du composant.")],
    I: [`A ${isAc ? "AC" : "DC"}`, formatSI(m.i, "A"), tr(lang, "Ammeter: connect IN SERIES (open the loop to insert).", "Ampèremètre : EN SÉRIE dans la boucle (ouvrez le circuit).")],
    R: ["Ω", formatSI(m.r, "Ω"), tr(lang, "Ohmmeter: always on an UNPOWERED, isolated component.", "Ohmmètre : toujours HORS TENSION, composant isolé.")]
  };
  const select = (key) => {
    container.querySelectorAll("[data-dmm]").forEach((b) => b.classList.toggle("active", b.dataset.dmm === key));
    [$("#dmm-mode-label").textContent, $("#dmm-readout").textContent, $("#dmm-probe-text").textContent] = dmm[key];
  };
  container.querySelectorAll("[data-dmm]").forEach((b) => b.addEventListener("click", () => select(b.dataset.dmm)));
  select("V");

  const canvas = $("#scope-canvas");
  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.getBoundingClientRect().width || 440;
    const h = 210;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#07111f";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    for (let k = 0; k <= 10; k++) { ctx.beginPath(); ctx.moveTo((w * k) / 10, 0); ctx.lineTo((w * k) / 10, h); ctx.stroke(); }
    for (let k = 0; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(0, (h * k) / 6); ctx.lineTo(w, (h * k) / 6); ctx.stroke(); }

    const total = (Number($("#scope-time").value) * 10) / 1000;
    const gain = Number($("#scope-gain").value);
    const pts = Array.from({ length: 801 }, (_, k) => waveformAt(m, (k / 800) * total));
    const scales = [];
    [["v", "#38bdf8", 2.3, "V"], ["i", "#f59e0b", 1.8, "A"]].forEach(([key, color, width, unit], ch) => {
      // 1-2-5 volts/amps per division so CH1 fills about 2 divisions and CH2 about 1.4
      const peak = Math.max(...pts.map((p) => Math.abs(p[key]))) || 1;
      const target = peak / (ch === 0 ? 2 : 1.4);
      const base = 10 ** Math.floor(Math.log10(target));
      const perDiv = base * ([1, 2, 5, 10].find((n) => n * base >= target) || 10);
      scales.push(`CH${ch + 1} ${formatSI(perDiv / gain, unit)}/div`);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach((p, k) => {
        const x = (k / 800) * w;
        const y = h / 2 - ((p[key] * gain) / perDiv) * (h / 6);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
    });
    $("#scope-scale").textContent = scales.join(" · ");
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#38bdf8"; ctx.fillText("CH1: V(t)", 10, 16);
    ctx.fillStyle = "#f59e0b"; ctx.fillText("CH2: I(t)", 90, 16);
  };
  $("#scope-time").addEventListener("change", draw);
  $("#scope-gain").addEventListener("change", draw);
  requestAnimationFrame(draw);
}
