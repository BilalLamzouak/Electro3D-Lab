// Animated drawing of a process and the fault-finding controls.
import { t } from "../lessons/svg.js";
import { FAULTS, SENSOR_AT, faultList } from "./models.js";

export const PLANT_UI = {
  inject: t("Hide a random fault", "Cacher un défaut", "أخفِ عطلاً عشوائياً"),
  clear: t("Repair", "Réparer", "إصلاح"),
  diagnose: t("Which part is faulty?", "Quel est le défaut ?", "ما العطل؟"),
  right: t("Correct diagnosis.", "Bon diagnostic.", "تشخيص صحيح."),
  wrong: t("Not this one. Watch the sensors and outputs again.", "Ce n'est pas ça. Observez encore.", "ليس هذا. راقب الحساسات والمخارج من جديد."),
  demand: t("Water consumption", "Consommation d'eau", "استهلاك الماء"),
  boxes: t("Parts delivered", "Pièces livrées", "القطع المنجزة"),
  overflow: t("OVERFLOW", "DÉBORDEMENT", "فيضان")
};

const lamp = (x, y, on, name) => `<circle cx="${x}" cy="${y}" r="7" class="pl-lamp${on ? " on" : ""}"/><text x="${x + 12}" y="${y + 4}">${name}</text>`;

export function plantSvg(plant, bits, lang) {
  if (plant.kind === "tank") {
    const h = plant.level * 1.6;
    return `<svg viewBox="0 0 420 220" class="pl-svg" role="img" aria-label="Tank ${Math.round(plant.level)}%">
      <path class="pl-pipe" d="M20 30H170V45"/>${plant.filling ? `<path class="pl-flow" d="M20 30H170V${200 - h}"/>` : ""}
      <rect x="120" y="200" width="160" height="0" />
      <rect class="pl-water" x="122" y="${200 - h}" width="156" height="${h}"/>
      <path class="pl-tank" d="M120 40V200H280V40"/>
      <path class="pl-pipe" d="M280 190H400"/>${plant.demand && plant.level > 0 ? `<path class="pl-flow" d="M280 190H400"/>` : ""}
      ${lamp(295, 200 - 85 * 1.6, bits["I0.3"], "I0.3")}${lamp(295, 200 - 20 * 1.6, bits["I0.2"], "I0.2")}
      ${lamp(60, 12, bits["Q0.0"], "Q0.0")}
      <text x="200" y="22" text-anchor="middle">${Math.round(plant.level)} %</text>
      ${plant.overflow ? `<text class="pl-alarm" x="200" y="215" text-anchor="middle">${PLANT_UI.overflow[lang]}</text>` : ""}
    </svg>`;
  }
  const px = (x) => 40 + x * 3.3;
  const turn = plant.running ? " spin" : "";
  return `<svg viewBox="0 0 420 170" class="pl-svg" role="img" aria-label="Conveyor">
    <rect class="pl-belt" x="30" y="100" width="350" height="24" rx="12"/>
    <circle class="pl-roll${turn}" cx="42" cy="112" r="9"/><circle class="pl-roll${turn}" cx="368" cy="112" r="9"/>
    ${plant.parts.map((x) => `<rect class="pl-part" x="${px(x) - 14}" y="76" width="28" height="24" rx="3"/>`).join("")}
    <path class="pl-pipe" d="M${px(SENSOR_AT)} 30V60"/>${lamp(px(SENSOR_AT), 30, bits["I0.2"], "I0.2")}
    ${lamp(50, 148, bits["Q0.0"], "Q0.0 (M)")}${lamp(180, 148, bits["Q0.1"], "Q0.1")}
    <text x="380" y="55" text-anchor="end">${PLANT_UI.boxes[lang]}: ${plant.made}</text>
  </svg>`;
}

/** Builds the card once; returns paint(bits) to call on every scan. */
export function mountPlant(card, plant, lang, onChange) {
  const u = PLANT_UI;
  card.innerHTML = `<div class="pl-stage" dir="ltr"></div>
    ${plant.kind === "tank" ? `<label class="ls-control"><span>${u.demand[lang]}</span><input type="range" class="pl-demand" min="0" max="12" step="1" value="${plant.demand}"></label>` : ""}
    <div class="ld-bar"><button type="button" class="ghost-btn pl-inject">⚡ ${u.inject[lang]}</button><button type="button" class="ghost-btn pl-clear">${u.clear[lang]}</button>
      <label class="pl-diag" hidden>${u.diagnose[lang]} <select><option value="">—</option>${faultList(plant.kind).map((f) => `<option value="${f}">${FAULTS[plant.kind][f][lang]}</option>`).join("")}</select></label>
      <output aria-live="polite"></output></div>`;
  const stage = card.querySelector(".pl-stage"), diag = card.querySelector(".pl-diag"), out = card.querySelector("output");
  const reset = (fault) => {
    plant.fault = fault;
    diag.hidden = fault === "none";
    diag.querySelector("select").value = "";
    out.textContent = "";
    onChange?.();
  };
  diag.hidden = plant.fault === "none";
  card.querySelector(".pl-demand")?.addEventListener("input", (e) => { plant.demand = Number(e.target.value); });
  card.querySelector(".pl-inject").addEventListener("click", () => { const list = faultList(plant.kind); reset(list[Math.floor(Math.random() * list.length)]); });
  card.querySelector(".pl-clear").addEventListener("click", () => reset("none"));
  diag.querySelector("select").addEventListener("change", (e) => { if (e.target.value) out.textContent = e.target.value === plant.fault ? `✅ ${u.right[lang]}` : `❌ ${u.wrong[lang]}`; });
  return (bits) => { stage.innerHTML = plantSvg(plant, bits, lang); };
}
