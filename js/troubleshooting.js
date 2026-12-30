// Electro3D Lab 3.0 — Interactive Electrical Troubleshooting Lab
import { localize, tr } from "./i18n/localize.js";

const SCENARIOS = [
  {
    id: "open_circuit",
    title: { en: "Case 01: Dead Lamp Circuit", fr: "Cas 01 : Lampe éteinte" },
    symptom: {
      en: "A 24 V DC lamp circuit shows 0.00 A current and the bulb stays dark, even though the battery measures 24.0 V.",
      fr: "Un circuit lampe 24 V DC affiche 0,00 A et l'ampoule reste éteinte, alors que la batterie mesure 24,0 V."
    },
    readings: "V_source = 24.0 V  |  I_loop = 0.00 A  |  V_switch = 24.0 V",
    hint: {
      en: "If full source voltage appears across a closed switch or broken wire, no current can pass through it.",
      fr: "Si toute la tension source apparaît aux bornes d'un fil ou interrupteur, le circuit est coupé."
    },
    options: [
      { en: "Open circuit (broken wire / loose terminal)", fr: "Circuit ouvert (fil coupé / borne desserrée)", ok: true },
      { en: "Short circuit across the battery", fr: "Court-circuit aux bornes de la batterie", ok: false },
      { en: "Low supply voltage", fr: "Tension d'alimentation trop faible", ok: false }
    ],
    explain: {
      en: "In an open circuit, resistance approaches infinity (R → ∞), so I = V / R = 0 A and the entire source voltage drops across the break.",
      fr: "En circuit ouvert, R → ∞, donc I = 0 A et toute la tension de la source apparaît sur la coupure."
    }
  },
  {
    id: "esp32_divider",
    title: { en: "Case 02: Damaged ESP32 Analog Input", fr: "Cas 02 : Entrée ADC ESP32 survoltée" },
    symptom: {
      en: "A 5 V ACS712 sensor feeds an ESP32 GPIO (3.3 V max) through R₁ = 10 kΩ and R₂ = 35 kΩ. Readings saturate at 3.3 V.",
      fr: "Un capteur 5 V alimente un GPIO ESP32 (3,3 V max) via R₁ = 10 kΩ et R₂ = 35 kΩ. La mesure sature à 3,3 V."
    },
    readings: "V_in = 5.00 V  |  R₁ = 10 kΩ  |  R₂ = 35 kΩ  |  V_out = 3.89 V",
    hint: {
      en: "Compute V_out = V_in × R₂ / (R₁ + R₂) and compare it to 3.3 V.",
      fr: "Calculez V_out = V_in × R₂ / (R₁ + R₂) et comparez à 3,3 V."
    },
    options: [
      { en: "Incorrect resistor ratio (V_out = 3.89 V > 3.3 V)", fr: "Rapport diviseur trop élevé (V_out = 3,89 V > 3,3 V)", ok: true },
      { en: "Inverted polarity on the sensor", fr: "Polarité inversée sur le capteur", ok: false },
      { en: "Missing capacitor filter", fr: "Condensateur de filtrage manquant", ok: false }
    ],
    explain: {
      en: "Using R₂ = 20 kΩ with R₁ = 10 kΩ safely drops 5 V to 3.33 V. With 35 kΩ, V_out exceeds the ESP32 input limit.",
      fr: "Avec R₁ = 10 kΩ et R₂ = 20 kΩ, 5 V est abaissé à 3,33 V. Avec 35 kΩ, la tension dépasse la limite de l'ESP32."
    }
  },
  {
    id: "low_pf",
    title: { en: "Case 03: Factory Power Factor Penalty", fr: "Cas 03 : Pénalité facteur de puissance" },
    symptom: {
      en: "A 400 V 3-phase workshop draws high current and gets billed reactive energy penalties every month.",
      fr: "Un atelier triphasé 400 V consomme un fort courant et subit des pénalités d'énergie réactive."
    },
    readings: "P = 50 kW  |  Q = 48 kVAR  |  S = 69.4 kVA  |  cos φ = 0.72",
    hint: {
      en: "Large inductive loads (motors) produce high reactive power Q.",
      fr: "Les fortes charges inductives (moteurs) génèrent beaucoup de puissance réactive Q."
    },
    options: [
      { en: "Low power factor due to uncompensated inductive loads", fr: "Faible cos φ dû à des charges inductives non compensées", ok: true },
      { en: "Three-phase voltage unbalance only", fr: "Déséquilibre de tension uniquement", ok: false },
      { en: "Failed rectifier diode", fr: "Diode de redressement défectueuse", ok: false }
    ],
    explain: {
      en: "Adding a capacitor bank (≈ 31.8 kVAR) reduces Q and raises cos φ from 0.72 to 0.95, cutting current demand by ~24%.",
      fr: "Une batterie de condensateurs (≈ 31,8 kVAR) compense Q et remonte cos φ de 0,72 à 0,95."
    }
  },
  {
    id: "overloaded_res",
    title: { en: "Case 04: Overheating Resistor", fr: "Cas 04 : Résistance qui surchauffe" },
    symptom: {
      en: "A standard 0.5 W resistor connected to a 12 V supply smells burnt and turns dark.",
      fr: "Une résistance standard de 0,5 W reliée à 12 V chauffe et dégage une odeur de brûlé."
    },
    readings: "V = 12.0 V  |  R = 20 Ω  |  I = 0.60 A  |  P = 7.20 W",
    hint: {
      en: "Compare dissipated power P = V² / R to the resistor's rated wattage (0.5 W).",
      fr: "Comparez la puissance dissipée P = V² / R à la puissance nominale (0,5 W)."
    },
    options: [
      { en: "Severe power overload (7.2 W on a 0.5 W part)", fr: "Surcharge thermique sévère (7,2 W sur 0,5 W)", ok: true },
      { en: "Frequency is too high", fr: "Fréquence trop élevée", ok: false },
      { en: "Resistance value is too high", fr: "Valeur de résistance trop grande", ok: false }
    ],
    explain: {
      en: "P = 12² / 20 = 7.2 W — over 14× the 0.5 W rating. Either raise R or use a ≥10 W power resistor.",
      fr: "P = 12² / 20 = 7,2 W — plus de 14× la limite de 0,5 W. Utilisez une résistance ≥ 10 W ou augmentez R."
    }
  }
];
localize(SCENARIOS);

export function renderTroubleshootingView(container, lang) {
  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header">
        <h2>${tr(lang, "Electrical Troubleshooting Lab", "Laboratoire de dépannage électrique")}</h2>
        <p>${tr(lang, "Analyze symptoms and multimeter readings to diagnose each fault scenario.", "Analysez les symptômes et mesures pour diagnostiquer la panne réelle.")}</p>
      </div>
      <div class="tools-grid" id="ts-grid"></div>
    </div>
  `;

  const grid = container.querySelector("#ts-grid");
  SCENARIOS.forEach((sc) => {
    const card = document.createElement("section");
    card.className = "tool-card";
    card.innerHTML = `
      <div class="tool-card-head">
        <h3>${sc.title[lang]}</h3>
        <span class="tool-tag">${tr(lang, "FAULT", "DIAG")}</span>
      </div>
      <p style="font-size:12.5px;line-height:1.5;color:var(--text);">${sc.symptom[lang]}</p>
      <div class="formula-row">${sc.readings}</div>
      <p style="font-size:11.5px;color:var(--muted);">💡 ${sc.hint[lang]}</p>
      <div class="quiz-options"></div>
      <div class="quiz-feedback" hidden></div>
    `;
    const optWrap = card.querySelector(".quiz-options");
    const fb = card.querySelector(".quiz-feedback");
    sc.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt";
      btn.textContent = opt[lang];
      btn.addEventListener("click", () => {
        optWrap.querySelectorAll(".quiz-opt").forEach((b) => {
          b.disabled = true;
          b.classList.remove("correct", "wrong");
        });
        btn.classList.add(opt.ok ? "correct" : "wrong");
        fb.hidden = false;
        fb.textContent = (opt.ok ? "✅ " : "❌ ") + sc.explain[lang];
      });
      optWrap.appendChild(btn);
    });
    grid.appendChild(card);
  });
}
