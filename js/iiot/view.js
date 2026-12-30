// IIoT-style dashboard on a simulated process run by its reference Ladder program.
import { record, newLog, toCsv, ALARMS } from "./telemetry.js";
import { scan, newState } from "../plc/engine.js";
import { PROGRAMS, restValue } from "../plc/programs.js";
import { newPlant, stepPlant, sensors } from "../plant/models.js";
import { mountPlant } from "../plant/view.js";
import { t } from "../lessons/svg.js";

const UI = {
  h: t("IIoT dashboard", "Tableau de bord IIoT", "لوحة مراقبة IIoT"),
  sub: t("Supervision of a simulated process: live values, trends, alarms and data export. The data comes from the simulator, not from real hardware.",
    "Supervision d'un procédé simulé : valeurs en direct, courbes, alarmes et export. Les données viennent du simulateur, pas d'un matériel réel.",
    "مراقبة عملية محاكاة: قيم مباشرة ومنحنيات وإنذارات وتصدير البيانات. البيانات من المحاكي وليست من معدات حقيقية."),
  process: t("Process", "Procédé", "العملية"), start: t("Start", "Marche", "تشغيل"), stop: t("Stop", "Arrêt", "إيقاف"), box: t("New box", "Nouvelle caisse", "صندوق جديد"),
  csv: t("Export CSV", "Exporter CSV", "تصدير CSV"), level: t("Tank level (%)", "Niveau (%)", "مستوى الخزان (%)"), made: t("Parts delivered", "Pièces livrées", "القطع المنجزة"),
  output: t("Output Q0.0", "Sortie Q0.0", "المخرج Q0.0"), alarms: t("Alarm journal", "Journal d'alarmes", "سجل الإنذارات"), none: t("No alarm.", "Aucune alarme.", "لا إنذارات."),
  on: t("ON", "APPARUE", "ظهر"), off: t("CLEARED", "DISPARUE", "زال"), uptime: t("Run time", "Durée", "مدة التشغيل"), duty: t("Output duty", "Taux de marche", "نسبة التشغيل")
};

let kind = "tank", program, state, plant, inputs, log, timer = null;
const reset = () => {
  program = PROGRAMS[`plant_${kind}`];
  state = newState();
  plant = newPlant(kind);
  inputs = Object.fromEntries(Object.entries(program.inputs).map(([v, i]) => [v, restValue(i)]));
  log = newLog();
};
reset();

const trend = (values, max, title) => `<section class="tool-card"><h3>${title}</h3><svg viewBox="0 0 600 100" preserveAspectRatio="none" class="io-trend" dir="ltr" role="img" aria-label="${title}">
  <path d="M0 50H600" class="io-grid"/><polyline points="${values.map((v, i) => `${i},${96 - (v / max) * 92}`).join(" ")}"/></svg></section>`;

export function renderIiotView(container, lang) {
  container.innerHTML = `<div class="tools-shell">
    <div class="tools-header"><h2>${UI.h[lang]}</h2><p>${UI.sub[lang]}</p></div>
    <div class="ld-bar"><label>${UI.process[lang]} <select id="io-kind">${["tank", "conveyor"].map((k) => `<option value="${k}"${k === kind ? " selected" : ""}>${PROGRAMS[`plant_${k}`].title[lang]}</option>`).join("")}</select></label>
      <button type="button" class="ghost-btn" id="io-start">▶ ${UI.start[lang]}</button><button type="button" class="ghost-btn" id="io-stop">■ ${UI.stop[lang]}</button>
      ${kind === "conveyor" ? `<button type="button" class="ghost-btn" id="io-box">${UI.box[lang]}</button>` : ""}<button type="button" class="ghost-btn" id="io-csv">↓ ${UI.csv[lang]}</button></div>
    <div class="io-kpis"></div>
    <section class="tool-card pl-card"></section>
    <div class="io-trends"></div>
    <section class="tool-card"><h3>${UI.alarms[lang]}</h3><ul class="io-events" aria-live="polite"></ul></section>
  </div>`;
  const $ = (s) => container.querySelector(s);
  const drawPlant = mountPlant($(".pl-card"), plant, lang);
  let lastEvents = "";
  const paint = () => {
    drawPlant(state.bits);
    const s = log.samples;
    const value = kind === "tank" ? `${Math.round(plant.level)} %` : plant.made;
    const duty = s.length ? Math.round((100 * s.filter((x) => x.out).length) / s.length) : 0;
    $(".io-kpis").innerHTML = [[kind === "tank" ? UI.level : UI.made, value], [UI.duty, `${duty} %`], [UI.uptime, `${log.time.toFixed(0)} s`]]
      .map(([label, v]) => `<div class="tool-card"><span>${label[lang]}</span><strong dir="ltr">${v}</strong></div>`).join("");
    $(".io-trends").innerHTML = (kind === "tank" ? trend(s.map((x) => x.level), 100, UI.level[lang]) : trend(s.map((x) => x.made), Math.max(5, plant.made), UI.made[lang])) + trend(s.map((x) => x.out), 1, UI.output[lang]);
    const events = log.events.map((e) => `<li class="${e.on ? "on" : ""}"><bdi dir="ltr">${e.t.toFixed(1)} s</bdi> — ${ALARMS[e.id][lang]} (${(e.on ? UI.on : UI.off)[lang]})</li>`).join("") || `<li>${UI.none[lang]}</li>`;
    if (events !== lastEvents) $(".io-events").innerHTML = lastEvents = events;
  };
  const tick = (dt) => {
    const read = { ...inputs, ...sensors(plant) };
    scan(program.rungs, state, read, dt);
    stepPlant(plant, state.bits, dt);
    record(log, plant, state.bits, dt);
    paint();
  };
  // momentary buttons: the pulse lasts one scan
  const pulse = (v, value) => { const rest = inputs[v]; inputs[v] = value; tick(0.1); inputs[v] = rest; };
  $("#io-start").addEventListener("click", () => pulse("I0.0", 1));
  $("#io-stop").addEventListener("click", () => pulse("I0.1", 0));
  $("#io-box")?.addEventListener("click", () => pulse("I0.3", 1));
  $("#io-kind").addEventListener("change", (e) => { kind = e.target.value; reset(); renderIiotView(container, lang); });
  $("#io-csv").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(log)], { type: "text/csv" }));
    a.download = `electro3d-${kind}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  paint();
  clearInterval(timer);
  timer = setInterval(() => {
    if (container.hidden || !container.isConnected) { clearInterval(timer); return; }
    tick(0.1);
  }, 100);
}
