// Dedicated Engineering Calculators for Electro3D Lab 2.0
import { tr } from "./i18n/localize.js";

function copyText(btn, text, copiedLabel) {
  const original = btn.textContent;
  navigator.clipboard?.writeText(text).then(() => {
    btn.textContent = copiedLabel;
    setTimeout(() => { btn.textContent = original; }, 1400);
  }).catch(() => {});
}

export function renderToolsView(container, lang, t) {
  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header">
        <h2>${t.toolsHeading}</h2>
        <p>${t.toolsSub}</p>
      </div>

      <div class="tools-grid">
        <!-- 1. Cable Voltage Drop -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Cable Voltage Drop (ΔV)", "Chute de tension câble (ΔV)")}</h3>
            <span class="tool-tag">IEC</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "System", "Système")}
              <select id="vd-phase">
                <option value="1">${tr(lang, "Single-Phase (230 V)", "Monophasé (230 V)")}</option>
                <option value="3">${tr(lang, "Three-Phase (400 V)", "Triphasé (400 V)")}</option>
              </select>
            </label>
            <label>${tr(lang, "Material", "Conducteur")}
              <select id="vd-mat">
                <option value="0.0172">${tr(lang, "Copper (ρ = 0.0172)", "Cuivre (ρ = 0.0172)")}</option>
                <option value="0.0282">${tr(lang, "Aluminum (ρ = 0.0282)", "Aluminium (ρ = 0.0282)")}</option>
              </select>
            </label>
            <label>${tr(lang, "Length (m)", "Longueur (m)")}
              <input id="vd-len" type="number" min="1" step="1" value="25" />
            </label>
            <label>${tr(lang, "Current (A)", "Courant (A)")}
              <input id="vd-cur" type="number" min="0.1" step="0.5" value="16" />
            </label>
            <label>${tr(lang, "Cross-section (mm²)", "Section (mm²)")}
              <select id="vd-sec">
                <option value="1.5">1.5 mm²</option>
                <option value="2.5" selected>2.5 mm²</option>
                <option value="4">4 mm²</option>
                <option value="6">6 mm²</option>
                <option value="10">10 mm²</option>
                <option value="16">16 mm²</option>
                <option value="25">25 mm²</option>
              </select>
            </label>
          </div>
          <div class="tool-output" id="vd-out"></div>
          <button class="tool-copy-btn" id="vd-copy">${t.copyBtn}</button>
        </section>

        <!-- 2. Power Factor Correction -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Power Factor Correction (Qc)", "Correction facteur de puissance (Qc)")}</h3>
            <span class="tool-tag">kVAR</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Active Power P (kW)", "Puissance active P (kW)")}
              <input id="pf-p" type="number" min="0.1" step="0.5" value="50" />
            </label>
            <label>${tr(lang, "Current cos φ", "cos φ actuel")}
              <input id="pf-c1" type="number" min="0.4" max="0.99" step="0.01" value="0.72" />
            </label>
            <label>${tr(lang, "Target cos φ", "cos φ cible")}
              <input id="pf-c2" type="number" min="0.5" max="1" step="0.01" value="0.95" />
            </label>
          </div>
          <div class="tool-output" id="pf-out"></div>
          <button class="tool-copy-btn" id="pf-copy">${t.copyBtn}</button>
        </section>

        <!-- 3. Ohm's Law Solver -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Ohm's Law & Power Solver", "Solveur Loi d'Ohm")}</h3>
            <span class="tool-tag">DC</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Voltage V (V)", "Tension V (V)")}
              <input id="om-v" type="number" min="0" step="0.5" value="24" />
            </label>
            <label>${tr(lang, "Resistance R (Ω)", "Résistance R (Ω)")}
              <input id="om-r" type="number" min="0.1" step="0.5" value="12" />
            </label>
          </div>
          <div class="tool-output" id="om-out"></div>
          <button class="tool-copy-btn" id="om-copy">${t.copyBtn}</button>
        </section>

        <!-- 4. Equivalent Resistance -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Equivalent Resistance (3 Resistors)", "Résistance équivalente (3 R)")}</h3>
            <span class="tool-tag">Ω</span>
          </div>
          <div class="tool-form">
            <label>R₁ (Ω) <input id="rq-1" type="number" min="0.1" step="1" value="10" /></label>
            <label>R₂ (Ω) <input id="rq-2" type="number" min="0.1" step="1" value="20" /></label>
            <label>R₃ (Ω) <input id="rq-3" type="number" min="0.1" step="1" value="30" /></label>
          </div>
          <div class="tool-output" id="rq-out"></div>
          <button class="tool-copy-btn" id="rq-copy">${t.copyBtn}</button>
        </section>

        <!-- 5. Three-Phase Power -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Three-Phase Power", "Puissance Triphasée")}</h3>
            <span class="tool-tag">3Φ</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Line Voltage V_L (V)", "Tension ligne V_L (V)")} <input id="tp-v" type="number" min="10" step="10" value="400" /></label>
            <label>${tr(lang, "Line Current I_L (A)", "Courant ligne I_L (A)")} <input id="tp-i" type="number" min="0.1" step="0.5" value="16" /></label>
            <label>${tr(lang, "Power Factor cos φ", "Facteur cos φ")} <input id="tp-pf" type="number" min="0.3" max="1" step="0.01" value="0.85" /></label>
          </div>
          <div class="tool-output" id="tp-out"></div>
          <button class="tool-copy-btn" id="tp-copy">${t.copyBtn}</button>
        </section>

        <!-- 6. RC Time Constant -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "RC Time Constant", "Constante de temps RC")}</h3>
            <span class="tool-tag">τ</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Resistance R (kΩ)", "Résistance R (kΩ)")} <input id="rc-r" type="number" min="0.1" step="0.5" value="10" /></label>
            <label>${tr(lang, "Capacitance C (µF)", "Capacité C (µF)")} <input id="rc-c" type="number" min="1" step="10" value="100" /></label>
            <label>${tr(lang, "Voltage V (V)", "Tension V (V)")} <input id="rc-v" type="number" min="1" step="1" value="12" /></label>
          </div>
          <div class="tool-output" id="rc-out"></div>
          <button class="tool-copy-btn" id="rc-copy">${t.copyBtn}</button>
        </section>

        <!-- 7. Battery Runtime -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Battery Runtime", "Autonomie batterie")}</h3>
            <span class="tool-tag">Ah</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Capacity (Ah)", "Capacité (Ah)")} <input id="bt-ah" type="number" min="0.1" step="1" value="100" /></label>
            <label>${tr(lang, "Voltage (V)", "Tension (V)")} <input id="bt-v" type="number" min="1" step="1" value="12" /></label>
            <label>${tr(lang, "Load Power (W)", "Charge (W)")} <input id="bt-w" type="number" min="1" step="5" value="120" /></label>
            <label>${tr(lang, "Efficiency (%)", "Rendement (%)")} <input id="bt-eff" type="number" min="50" max="100" step="1" value="85" /></label>
          </div>
          <div class="tool-output" id="bt-out"></div>
          <button class="tool-copy-btn" id="bt-copy">${t.copyBtn}</button>
        </section>

        <!-- 8. AC Impedance (Series RLC) -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "AC Impedance (Series RLC)", "Impédance AC (RLC Série)")}</h3>
            <span class="tool-tag">Z</span>
          </div>
          <div class="tool-form">
            <label>R (Ω) <input id="rlc-r" type="number" min="0.1" step="1" value="50" /></label>
            <label>L (mH) <input id="rlc-l" type="number" min="0.1" step="1" value="100" /></label>
            <label>C (µF) <input id="rlc-c" type="number" min="0.1" step="1" value="47" /></label>
            <label>${tr(lang, "Frequency (Hz)", "Fréquence (Hz)")} <input id="rlc-f" type="number" min="1" step="1" value="50" /></label>
          </div>
          <div class="tool-output" id="rlc-out"></div>
          <button class="tool-copy-btn" id="rlc-copy">${t.copyBtn}</button>
        </section>

        <!-- 9. Transformer Turns Ratio -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Transformer Turns Ratio", "Rapport de transformation")}</h3>
            <span class="tool-tag">N₂/N₁</span>
          </div>
          <div class="tool-form">
            <label>V₁ (V) <input id="tr-v1" type="number" min="1" step="1" value="230" /></label>
            <label>N₁ (${tr(lang, "turns", "spires")}) <input id="tr-n1" type="number" min="1" step="1" value="120" /></label>
            <label>N₂ (${tr(lang, "turns", "spires")}) <input id="tr-n2" type="number" min="1" step="1" value="60" /></label>
            <label>I₂ (A) <input id="tr-i2" type="number" min="0.1" step="0.5" value="4" /></label>
          </div>
          <div class="tool-output" id="tr-out"></div>
          <button class="tool-copy-btn" id="tr-copy">${t.copyBtn}</button>
        </section>

        <!-- 10. Motor Efficiency & Torque -->
        <section class="tool-card">
          <div class="tool-card-head">
            <h3>${tr(lang, "Motor Efficiency & Torque", "Rendement moteur & Couple")}</h3>
            <span class="tool-tag">η / T</span>
          </div>
          <div class="tool-form">
            <label>${tr(lang, "Mech. Output (kW)", "P. mécanique (kW)")} <input id="mt-pm" type="number" min="0.1" step="0.5" value="7.5" /></label>
            <label>${tr(lang, "Elec. Input (kW)", "P. électrique (kW)")} <input id="mt-pe" type="number" min="0.1" step="0.5" value="8.8" /></label>
            <label>${tr(lang, "Speed (RPM)", "Vitesse (tr/min)")} <input id="mt-rpm" type="number" min="100" step="50" value="1450" /></label>
          </div>
          <div class="tool-output" id="mt-out"></div>
          <button class="tool-copy-btn" id="mt-copy">${t.copyBtn}</button>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector(`#${id}`);

  // 1. Voltage Drop
  let vdSummary = "";
  const calcVD = () => {
    const phase = Number($("vd-phase").value);
    const rho = Number($("vd-mat").value);
    const L = Math.max(0.1, Number($("vd-len").value) || 0);
    const I = Math.max(0.1, Number($("vd-cur").value) || 0);
    const S = Number($("vd-sec").value);
    const Vnom = phase === 3 ? 400 : 230;
    const factor = phase === 3 ? Math.sqrt(3) : 2;
    const dV = (factor * rho * L * I) / S;
    const pct = (dV / Vnom) * 100;
    const ok = pct <= 3;
    const cls = pct <= 3 ? "ok" : pct <= 5 ? "warn" : "bad";
    const status = pct <= 3
      ? (tr(lang, "OK (≤ 3%)", "Conforme (≤ 3 %)"))
      : pct <= 5
        ? (tr(lang, "Borderline (3–5%)", "Limite acceptable (3–5 %)"))
        : (tr(lang, "Too high (> 5%) — increase cross-section", "Trop élevé (> 5 %) — augmentez la section"));
    vdSummary = `ΔV = ${factor.toFixed(3)} × ${rho} × ${L} × ${I} / ${S} = ${dV.toFixed(2)} V (${pct.toFixed(2)}% of ${Vnom}V) — ${status}`;
    $("vd-out").innerHTML = `
      <div class="tool-res-row"><span>ΔV</span><strong>${dV.toFixed(2)} V (${pct.toFixed(2)}%)</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Load voltage", "Tension arrivée")}</span><strong>${(Vnom - dV).toFixed(1)} V</strong></div>
      <div class="tool-status ${cls}">${status}</div>
    `;
  };
  ["vd-phase", "vd-mat", "vd-len", "vd-cur", "vd-sec"].forEach((id) => $(id).addEventListener("input", calcVD));
  $("vd-copy").addEventListener("click", (e) => copyText(e.target, vdSummary, t.copiedBtn));
  calcVD();

  // 2. Power Factor Correction
  let pfSummary = "";
  const calcPF = () => {
    const P = Math.max(0.1, Number($("pf-p").value) || 0);
    const c1 = Math.min(0.99, Math.max(0.4, Number($("pf-c1").value) || 0.72));
    const c2 = Math.min(1.0, Math.max(c1, Number($("pf-c2").value) || 0.95));
    const tan1 = Math.tan(Math.acos(c1));
    const tan2 = Math.tan(Math.acos(c2));
    const Qc = Math.max(0, P * (tan1 - tan2));
    const S1 = P / c1;
    const S2 = P / c2;
    const savingPct = ((S1 - S2) / S1) * 100;
    pfSummary = `Qc = ${P} × (${tan1.toFixed(3)} - ${tan2.toFixed(3)}) = ${Qc.toFixed(2)} kVAR | S: ${S1.toFixed(1)} → ${S2.toFixed(1)} kVA (-${savingPct.toFixed(1)}%)`;
    $("pf-out").innerHTML = `
      <div class="tool-res-row"><span>${tr(lang, "Required Capacitor Qc", "Batterie Qc requise")}</span><strong>${Qc.toFixed(2)} kVAR</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Apparent Power S", "Puissance apparente S")}</span><strong>${S1.toFixed(1)} → ${S2.toFixed(1)} kVA</strong></div>
      <div class="tool-status ok">${`${tr(lang, "Current reduction", "Réduction courant")}: -${savingPct.toFixed(1)}%`}</div>
    `;
  };
  ["pf-p", "pf-c1", "pf-c2"].forEach((id) => $(id).addEventListener("input", calcPF));
  $("pf-copy").addEventListener("click", (e) => copyText(e.target, pfSummary, t.copiedBtn));
  calcPF();

  // 3. Ohm's Law Solver
  let omSummary = "";
  const calcOM = () => {
    const V = Math.max(0, Number($("om-v").value) || 0);
    const R = Math.max(0.01, Number($("om-r").value) || 1);
    const I = V / R;
    const P = V * I;
    omSummary = `V = ${V} V, R = ${R} Ω → I = ${I.toFixed(3)} A, P = ${P.toFixed(2)} W, G = ${(1 / R).toFixed(4)} S`;
    $("om-out").innerHTML = `
      <div class="tool-res-row"><span>I = V / R</span><strong>${I.toFixed(3)} A</strong></div>
      <div class="tool-res-row"><span>P = V × I</span><strong>${P.toFixed(2)} W</strong></div>
      <div class="tool-res-row"><span>G = 1 / R</span><strong>${(1 / R).toFixed(4)} S</strong></div>
    `;
  };
  ["om-v", "om-r"].forEach((id) => $(id).addEventListener("input", calcOM));
  $("om-copy").addEventListener("click", (e) => copyText(e.target, omSummary, t.copiedBtn));
  calcOM();

  // 4. Equivalent Resistance
  let rqSummary = "";
  const calcRQ = () => {
    const r1 = Math.max(0.01, Number($("rq-1").value) || 1);
    const r2 = Math.max(0.01, Number($("rq-2").value) || 1);
    const r3 = Math.max(0.01, Number($("rq-3").value) || 1);
    const rSer = r1 + r2 + r3;
    const rPar = 1 / (1 / r1 + 1 / r2 + 1 / r3);
    rqSummary = `R1=${r1}Ω, R2=${r2}Ω, R3=${r3}Ω → Series=${rSer.toFixed(2)}Ω | Parallel=${rPar.toFixed(2)}Ω`;
    $("rq-out").innerHTML = `
      <div class="tool-res-row"><span>${tr(lang, "Series (R₁+R₂+R₃)", "Série (R₁+R₂+R₃)")}</span><strong>${rSer.toFixed(2)} Ω</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Parallel (1/Σ1/R)", "Parallèle (1/Σ1/R)")}</span><strong>${rPar.toFixed(2)} Ω</strong></div>
    `;
  };
  ["rq-1", "rq-2", "rq-3"].forEach((id) => $(id).addEventListener("input", calcRQ));
  $("rq-copy").addEventListener("click", (e) => copyText(e.target, rqSummary, t.copiedBtn));
  calcRQ();

  // 5. Three-Phase Power
  let tpSummary = "";
  const calcTP = () => {
    const V = Math.max(1, Number($("tp-v").value) || 400);
    const I = Math.max(0.1, Number($("tp-i").value) || 1);
    const pf = Math.min(1, Math.max(0.3, Number($("tp-pf").value) || 0.85));
    const S = Math.sqrt(3) * V * I;
    const P = S * pf;
    const Q = S * Math.sqrt(Math.max(0, 1 - pf * pf));
    tpSummary = `3Φ: VL=${V}V, IL=${I}A, cosφ=${pf} → P=${(P / 1000).toFixed(2)}kW, Q=${(Q / 1000).toFixed(2)}kVAR, S=${(S / 1000).toFixed(2)}kVA`;
    $("tp-out").innerHTML = `
      <div class="tool-res-row"><span>${tr(lang, "Active P", "Active P")}</span><strong>${(P / 1000).toFixed(2)} kW</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Reactive Q", "Réactive Q")}</span><strong>${(Q / 1000).toFixed(2)} kVAR</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Apparent S", "Apparente S")}</span><strong>${(S / 1000).toFixed(2)} kVA</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Phase Voltage (Y)", "Tension simple (Y)")}</span><strong>${(V / Math.sqrt(3)).toFixed(1)} V</strong></div>
    `;
  };
  ["tp-v", "tp-i", "tp-pf"].forEach((id) => $(id).addEventListener("input", calcTP));
  $("tp-copy").addEventListener("click", (e) => copyText(e.target, tpSummary, t.copiedBtn));
  calcTP();

  // 6. RC Time Constant
  let rcSummary = "";
  const calcRC = () => {
    const R = Math.max(0.01, Number($("rc-r").value) || 10) * 1000;
    const C = Math.max(0.1, Number($("rc-c").value) || 100) * 1e-6;
    const V = Math.max(0, Number($("rc-v").value) || 12);
    const tau = R * C;
    const EmJ = 0.5 * C * V * V * 1000;
    rcSummary = `RC: R=${R / 1000}kΩ, C=${C * 1e6}µF → τ=${tau.toFixed(3)}s, 5τ=${(tau * 5).toFixed(2)}s, E=${EmJ.toFixed(2)}mJ`;
    $("rc-out").innerHTML = `
      <div class="tool-res-row"><span>τ = R × C (63.2%)</span><strong>${tau.toFixed(3)} s</strong></div>
      <div class="tool-res-row"><span>5τ (99.3%)</span><strong>${(tau * 5).toFixed(2)} s</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Stored Energy", "Énergie stockée")}</span><strong>${EmJ.toFixed(2)} mJ</strong></div>
    `;
  };
  ["rc-r", "rc-c", "rc-v"].forEach((id) => $(id).addEventListener("input", calcRC));
  $("rc-copy").addEventListener("click", (e) => copyText(e.target, rcSummary, t.copiedBtn));
  calcRC();

  // 7. Battery Runtime
  let btSummary = "";
  const calcBT = () => {
    const Ah = Math.max(0.1, Number($("bt-ah").value) || 100);
    const V = Math.max(1, Number($("bt-v").value) || 12);
    const W = Math.max(1, Number($("bt-w").value) || 120);
    const eff = Math.min(100, Math.max(50, Number($("bt-eff").value) || 85)) / 100;
    const Wh = Ah * V * eff;
    const hours = Wh / W;
    btSummary = `Battery: ${Ah}Ah @ ${V}V, Load=${W}W, η=${(eff * 100).toFixed(0)}% → Usable=${Wh.toFixed(0)}Wh, Runtime=${hours.toFixed(2)}h`;
    $("bt-out").innerHTML = `
      <div class="tool-res-row"><span>${tr(lang, "Usable Energy", "Énergie utile")}</span><strong>${Wh.toFixed(0)} Wh</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Est. Runtime", "Autonomie estimée")}</span><strong>${hours.toFixed(2)} h</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Avg. Load Current", "Courant moyen")}</span><strong>${(W / V / eff).toFixed(2)} A</strong></div>
    `;
  };
  ["bt-ah", "bt-v", "bt-w", "bt-eff"].forEach((id) => $(id).addEventListener("input", calcBT));
  $("bt-copy").addEventListener("click", (e) => copyText(e.target, btSummary, t.copiedBtn));
  calcBT();

  // 8. AC Impedance (Series RLC)
  let rlcSummary = "";
  const calcRLC = () => {
    const R = Math.max(0.01, Number($("rlc-r").value) || 50);
    const L = Math.max(0.01, Number($("rlc-l").value) || 100) * 1e-3;
    const C = Math.max(0.01, Number($("rlc-c").value) || 47) * 1e-6;
    const f = Math.max(1, Number($("rlc-f").value) || 50);
    const XL = 2 * Math.PI * f * L;
    const XC = 1 / (2 * Math.PI * f * C);
    const X = XL - XC;
    const Z = Math.sqrt(R * R + X * X);
    const phiDeg = (Math.atan2(X, R) * 180) / Math.PI;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
    rlcSummary = `RLC: R=${R}Ω, XL=${XL.toFixed(1)}Ω, XC=${XC.toFixed(1)}Ω → Z=${Z.toFixed(2)}Ω, φ=${phiDeg.toFixed(1)}°, f₀=${f0.toFixed(1)}Hz`;
    $("rlc-out").innerHTML = `
      <div class="tool-res-row"><span>Z = √(R² + (X_L−X_C)²)</span><strong>${Z.toFixed(2)} Ω</strong></div>
      <div class="tool-res-row"><span>X_L / X_C</span><strong>${XL.toFixed(1)} / ${XC.toFixed(1)} Ω</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Phase φ", "Déphasage φ")}</span><strong>${phiDeg.toFixed(1)}°</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Resonance f₀", "Résonance f₀")}</span><strong>${f0.toFixed(1)} Hz</strong></div>
    `;
  };
  ["rlc-r", "rlc-l", "rlc-c", "rlc-f"].forEach((id) => $(id).addEventListener("input", calcRLC));
  $("rlc-copy").addEventListener("click", (e) => copyText(e.target, rlcSummary, t.copiedBtn));
  calcRLC();

  // 9. Transformer Turns Ratio
  let trSummary = "";
  const calcTR = () => {
    const V1 = Math.max(1, Number($("tr-v1").value) || 230);
    const N1 = Math.max(1, Number($("tr-n1").value) || 120);
    const N2 = Math.max(1, Number($("tr-n2").value) || 60);
    const I2 = Math.max(0.01, Number($("tr-i2").value) || 4);
    const k = N2 / N1;
    const V2 = V1 * k;
    const I1 = I2 * k;
    const S = V2 * I2;
    const kind = k < 0.98 ? (tr(lang, "Step-Down", "Abaisseur")) : k > 1.02 ? (tr(lang, "Step-Up", "Élévateur")) : "1:1";
    trSummary = `Transformer: k=${k.toFixed(3)}, V2=${V2.toFixed(1)}V, I1=${I1.toFixed(2)}A, S=${S.toFixed(0)}VA (${kind})`;
    $("tr-out").innerHTML = `
      <div class="tool-res-row"><span>${tr(lang, "Ratio k = N₂/N₁", "Rapport k = N₂/N₁")}</span><strong>${k.toFixed(3)} (${kind})</strong></div>
      <div class="tool-res-row"><span>V₂ / I₁</span><strong>${V2.toFixed(1)} V / ${I1.toFixed(2)} A</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Ideal Power S", "Puissance idéale S")}</span><strong>${S.toFixed(0)} VA</strong></div>
    `;
  };
  ["tr-v1", "tr-n1", "tr-n2", "tr-i2"].forEach((id) => $(id).addEventListener("input", calcTR));
  $("tr-copy").addEventListener("click", (e) => copyText(e.target, trSummary, t.copiedBtn));
  calcTR();

  // 10. Motor Efficiency & Torque
  let mtSummary = "";
  const calcMT = () => {
    const Pm = Math.max(0.01, Number($("mt-pm").value) || 7.5);
    const Pe = Math.max(0.01, Number($("mt-pe").value) || 8.8);
    const rpm = Math.max(10, Number($("mt-rpm").value) || 1450);
    const eff = (Pm / Pe) * 100;
    const losses = Pe - Pm;
    const omega = (2 * Math.PI * rpm) / 60;
    const torque = (Pm * 1000) / omega;
    if (Pm > Pe) {
      mtSummary = "";
      $("mt-out").innerHTML = `<div class="tool-status bad">${tr(lang, "Impossible: mechanical output cannot exceed electrical input.", "Impossible : la puissance mécanique dépasse la puissance électrique absorbée.")}</div>`;
      return;
    }
    mtSummary = `Motor: η=${eff.toFixed(1)}%, Losses=${losses.toFixed(2)}kW, Torque=${torque.toFixed(2)}N·m @ ${rpm}RPM`;
    $("mt-out").innerHTML = `
      <div class="tool-res-row"><span>${tr(lang, "Efficiency η", "Rendement η")}</span><strong>${eff.toFixed(1)} %</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Total Losses", "Pertes totales")}</span><strong>${losses.toFixed(2)} kW</strong></div>
      <div class="tool-res-row"><span>${tr(lang, "Torque T", "Couple T")}</span><strong>${torque.toFixed(2)} N·m</strong></div>
    `;
  };
  ["mt-pm", "mt-pe", "mt-rpm"].forEach((id) => $(id).addEventListener("input", calcMT));
  $("mt-copy").addEventListener("click", (e) => copyText(e.target, mtSummary, t.copiedBtn));
  calcMT();
}
