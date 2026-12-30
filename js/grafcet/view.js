// Grafcet editor running on the simulated processes.
import { newGrafcet, stepGrafcet, checkChart } from "./engine.js";
import { CHARTS } from "./programs.js";
import { newPlant, stepPlant, sensors } from "../plant/models.js";
import { mountPlant } from "../plant/view.js";
import { t } from "../lessons/svg.js";

const UI = {
  h: t("Grafcet editor", "Éditeur GRAFCET", "محرر GRAFCET"),
  sub: t("Active steps are green. Edit the tables and the chart follows.", "Les étapes actives sont en vert. Modifiez les tableaux, le GRAFCET suit.", "الخطوات النشطة بالأخضر. عدّل الجدولين فيتغير المخطط."),
  chart: t("Example", "Exemple", "المثال"), restore: t("Restore", "Restaurer", "استرجاع"), inputs: t("Inputs", "Entrées", "المداخل"),
  steps: t("Steps", "Étapes", "الخطوات"), trans: t("Transitions", "Transitions", "الانتقالات"), initial: t("Initial", "Initiale", "ابتدائية"),
  actions: t("Actions", "Actions", "الأفعال"), from: t("From", "De", "من"), to: t("To", "Vers", "إلى"), cond: t("Condition", "Réceptivité", "شرط العبور"),
  addStep: t("+ Step", "+ Étape", "+ خطوة"), addTr: t("+ Transition", "+ Transition", "+ انتقال"), del: t("Delete", "Supprimer", "حذف"),
  help: t("Condition: I0.2, !I0.2 (not), . (and), + (or), t>3s (time in step), 1 (always). Several steps: 1,2.",
    "Réceptivité : I0.2, !I0.2 (non), . (et), + (ou), t>3s (temps d'étape), 1 (toujours). Plusieurs étapes : 1,2.",
    "الشرط: I0.2 و !I0.2 (نفي) و . (و) و + (أو) و t>3s (زمن الخطوة) و 1 (دائماً). لعدة خطوات: 1,2."),
  ok: t("Chart is consistent.", "GRAFCET cohérent.", "المخطط سليم."),
  errors: { initial: t("No initial step.", "Aucune étape initiale.", "لا توجد خطوة ابتدائية."), cond: t("Unreadable condition in transition", "Réceptivité illisible, transition", "شرط غير مفهوم في الانتقال"), link: t("Missing step in transition", "Étape inexistante, transition", "خطوة غير موجودة في الانتقال") }
};
const INPUTS = [["I0.0", t("Start", "Marche", "تشغيل"), 0], ["I0.1", t("Stop (NC)", "Arrêt (NF)", "إيقاف (NC)"), 1]];
const OUTPUTS = ["Q0.0", "Q0.1"];
const copy = (x) => JSON.parse(JSON.stringify(x));

let key = "tank", chart = copy(CHARTS.tank), state, plant, inputs, timer = null;
const reset = () => {
  state = newGrafcet(chart);
  plant = newPlant(chart.plant);
  inputs = Object.fromEntries(INPUTS.map(([v, , rest]) => [v, rest]));
};
reset();

function draw(lang) {
  // steps are stacked in table order; each transition is listed under its first upstream step
  let y = 10, body = "";
  chart.steps.forEach((s) => {
    const on = String(s.id) in state.active;
    body += `<g class="gf-step${on ? " on" : ""}"><rect x="40" y="${y}" width="46" height="40"/>${s.initial ? `<rect x="44" y="${y + 4}" width="38" height="32"/>` : ""}<text x="63" y="${y + 25}" text-anchor="middle">${s.id}</text>${s.actions.length ? `<path d="M86 ${y + 20}h20"/><rect x="106" y="${y + 6}" width="${s.actions.join(", ").length * 8 + 20}" height="28"/><text x="116" y="${y + 25}">${s.actions.join(", ")}</text>` : ""}</g>`;
    y += 40;
    const out = chart.transitions.filter((tr) => String(tr.from[0]) === String(s.id));
    out.forEach((tr) => {
      const label = `${tr.from.length > 1 ? `[${tr.from.join("+")}] ` : ""}${tr.cond.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c])}  → ${tr.to.join(" + ")}`;
      body += `<path class="gf-link" d="M63 ${y}v24M50 ${y + 12}h26"/><text x="84" y="${y + 16}">${label}</text>`;
      y += 24;
    });
    y += 12;
  });
  return `<svg viewBox="0 0 360 ${y}" class="gf-svg" role="img" aria-label="${chart.title[lang]}">${body}</svg>`;
}

export function renderGrafcetView(container, lang) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header"><h2>${UI.h[lang]}</h2><p>${UI.sub[lang]}</p></div>
      <div class="ld-bar"><label>${UI.chart[lang]} <select id="gf-chart">${Object.entries(CHARTS).map(([id, c]) => `<option value="${id}"${id === key ? " selected" : ""}>${c.title[lang]}</option>`).join("")}</select></label><button type="button" class="ghost-btn" id="gf-restore">↺ ${UI.restore[lang]}</button></div>
      <section class="tool-card"><p>${chart.note[lang]}</p></section>
      <section class="tool-card pl-card"></section>
      <section class="tool-card"><h3>${UI.inputs[lang]}</h3><div class="ld-io">${INPUTS.map(([v, label]) => `<button type="button" class="ld-input" data-in="${v}"><bdi dir="ltr">${v}</bdi> ${label[lang]}</button>`).join("")}</div></section>
      <div class="ld-io">
        <section class="tool-card"><div class="gf-draw" dir="ltr"></div></section>
        <section class="tool-card gf-tables">
          <h3>${UI.steps[lang]}</h3>
          <table><tr><th>#</th><th>${UI.initial[lang]}</th><th>${UI.actions[lang]}</th><th></th></tr>
          ${chart.steps.map((s, i) => `<tr><td>${s.id}</td><td><input type="checkbox" data-init="${i}" ${s.initial ? "checked" : ""} aria-label="${UI.initial[lang]} ${s.id}"></td><td dir="ltr">${OUTPUTS.map((q) => `<label><input type="checkbox" data-act="${i}" value="${q}" ${s.actions.includes(q) ? "checked" : ""}>${q}</label>`).join(" ")}</td><td><button type="button" data-dels="${i}" aria-label="${UI.del[lang]} ${s.id}">✕</button></td></tr>`).join("")}</table>
          <button type="button" class="ghost-btn" id="gf-adds">${UI.addStep[lang]}</button>
          <h3>${UI.trans[lang]}</h3>
          <table><tr><th>${UI.from[lang]}</th><th>${UI.cond[lang]}</th><th>${UI.to[lang]}</th><th></th></tr>
          ${chart.transitions.map((tr, i) => `<tr>${["from", "cond", "to"].map((f) => `<td><input data-f="${f}" data-i="${i}" dir="ltr" value="${esc(f === "cond" ? tr.cond : tr[f].join(","))}" aria-label="${UI[f][lang]} ${i + 1}"></td>`).join("")}<td><button type="button" data-delt="${i}" aria-label="${UI.del[lang]} ${i + 1}">✕</button></td></tr>`).join("")}</table>
          <button type="button" class="ghost-btn" id="gf-addt">${UI.addTr[lang]}</button>
          <p class="cb-note">${UI.help[lang]}</p>
          <p class="gf-check" aria-live="polite">${checkChart(chart).map((e) => `⚠ ${UI.errors[e.type][lang]}${e.at !== undefined ? ` ${e.at + 1}` : ""}`).join("<br>") || `✅ ${UI.ok[lang]}`}</p>
        </section>
      </div>
    </div>`;

  const $ = (s) => container.querySelector(s);
  const all = (s, f) => container.querySelectorAll(s).forEach(f);
  const drawPlant = mountPlant($(".pl-card"), plant, lang, () => tick(0));
  let last = "";
  const tick = (dt) => {
    const { out } = stepGrafcet(chart, state, { ...inputs, ...sensors(plant) }, dt);
    stepPlant(plant, out, dt);
    drawPlant({ ...sensors(plant), ...out });
    const picture = draw(lang);
    if (picture !== last) $(".gf-draw").innerHTML = last = picture;
    all("[data-in]", (el) => el.classList.toggle("on", inputs[el.dataset.in] !== INPUTS.find((i) => i[0] === el.dataset.in)[2]));
  };

  all("[data-in]", (el) => {
    const v = el.dataset.in, rest = INPUTS.find((i) => i[0] === v)[2];
    const mine = inputs;
    const set = (down) => { if (inputs === mine) { inputs[v] = down ? 1 - rest : rest; tick(0.1); } };
    el.addEventListener("pointerdown", (e) => { el.setPointerCapture?.(e.pointerId); set(true); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => el.addEventListener(n, () => set(false)));
    el.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(true); } });
    el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") set(false); });
  });

  const redraw = () => renderGrafcetView(container, lang);
  const edit = (change) => { change(); state = newGrafcet(chart); redraw(); };
  $("#gf-chart").addEventListener("change", (e) => { key = e.target.value; chart = copy(CHARTS[key]); reset(); redraw(); });
  $("#gf-restore").addEventListener("click", () => { chart = copy(CHARTS[key]); reset(); redraw(); });
  $("#gf-adds").addEventListener("click", () => edit(() => chart.steps.push({ id: Math.max(-1, ...chart.steps.map((s) => s.id)) + 1, actions: [] })));
  $("#gf-addt").addEventListener("click", () => edit(() => chart.transitions.push({ from: [0], to: [0], cond: "I0.0" })));
  all("[data-dels]", (el) => el.addEventListener("click", () => edit(() => chart.steps.splice(Number(el.dataset.dels), 1))));
  all("[data-delt]", (el) => el.addEventListener("click", () => edit(() => chart.transitions.splice(Number(el.dataset.delt), 1))));
  all("[data-init]", (el) => el.addEventListener("change", () => edit(() => { chart.steps[el.dataset.init].initial = el.checked; })));
  all("[data-act]", (el) => el.addEventListener("change", () => edit(() => {
    const s = chart.steps[el.dataset.act];
    s.actions = el.checked ? [...s.actions, el.value] : s.actions.filter((a) => a !== el.value);
  })));
  all("[data-f]", (el) => el.addEventListener("change", () => edit(() => {
    const tr = chart.transitions[el.dataset.i], f = el.dataset.f;
    tr[f] = f === "cond" ? el.value : el.value.split(/[,، ]+/).filter((x) => /^\d+$/.test(x)).map(Number);
  })));

  tick(0);
  clearInterval(timer);
  timer = setInterval(() => {
    if (container.hidden || !container.isConnected) { clearInterval(timer); return; }
    tick(0.1);
  }, 100);
}
