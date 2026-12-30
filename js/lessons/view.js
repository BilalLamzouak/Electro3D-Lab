// Advanced lessons: list, interactive diagram, worked steps and a check question.
import { THEOREMS } from "./theorems.js";
import { ELECTRONICS } from "./electronics.js";
import { INDUSTRIAL } from "./industrial.js";
import { theveninAt } from "./math.js";
import { getCircuit } from "../builder.js";
import { formatSI } from "../measure.js";
import { annotate } from "../glossary.js";
import { isDone, markDone, recordMistake } from "../progress.js";
import { show3d, dispose3d } from "./scene3d.js";

export const LESSONS = [...THEOREMS, ...ELECTRONICS, ...INDUSTRIAL];
export const UNITS = {
  theorems: { en: "Network theorems", fr: "Théorèmes des réseaux", ar: "نظريات الدوائر" },
  electronics: { en: "Electronics and logic", fr: "Électronique et logique", ar: "الإلكترونيات والمنطق" },
  industrial: { en: "Industrial protection", fr: "Protection industrielle", ar: "الحماية الصناعية" }
};

const UI = {
  en: { level: "Advanced", laws: "Laws", steps: "Worked solution (live)", mistake: "Common mistake", quiz: "Check yourself", needs: "Builds on", done: "✓ Completed", circuit: "Your circuit from the Builder", pick: "Load element", none: "Draw a circuit with a resistor or lamp in the Builder first.", bad: "The Builder circuit cannot be solved yet (check ground and sources)." },
  fr: { level: "Avancé", laws: "Lois", steps: "Solution détaillée (en direct)", mistake: "Erreur fréquente", quiz: "Vérifiez-vous", needs: "Prérequis", done: "✓ Terminé", circuit: "Votre circuit de l'éditeur", pick: "Élément de charge", none: "Dessinez d'abord un circuit avec une résistance ou une lampe.", bad: "Le circuit de l'éditeur ne peut pas être résolu (masse et sources)." },
  ar: { level: "متقدم", laws: "القوانين", steps: "الحل خطوة بخطوة (مباشر)", mistake: "خطأ شائع", quiz: "اختبر نفسك", needs: "يعتمد على", done: "✓ مكتمل", circuit: "دائرتك من باني الدوائر", pick: "عنصر الحمل", none: "ارسم أولاً دائرة فيها مقاومة أو مصباح في باني الدوائر.", bad: "دائرة الباني لا يمكن حلها بعد (تحقق من الأرضي والمنابع)." }
};

const state = {}; // slider values per lesson
// charts stay flat: a curve gains nothing from depth
const FLAT = new Set(["rc_filter", "breaker", "thermal_relay"]);
let solid = false;
let current = LESSONS[0]?.id;
export const openLesson = (id) => { if (LESSONS.some((l) => l.id === id)) current = id; };

export function renderLessonsView(container, lang, titles = {}) {
  dispose3d();
  const ui = UI[lang];
  const lesson = LESSONS.find((l) => l.id === current) || LESSONS[0];
  const s = (state[lesson.id] ||= Object.fromEntries(lesson.controls.map((c) => [c.k, c.def])));
  const name = (id) => LESSONS.find((l) => l.id === id)?.title[lang] || titles[id] || id;

  container.innerHTML = `
    <div class="ls-shell">
      <nav class="ls-list">
        ${Object.entries(UNITS).map(([unit, label]) => `<h3>${label[lang]}</h3>${LESSONS.filter((l) => l.unit === unit).map((l) =>
          `<button type="button" class="ls-item${l.id === lesson.id ? " active" : ""}" data-id="${l.id}">${isDone(l.id) ? "✓ " : ""}${l.title[lang]}</button>`).join("")}`).join("")}
      </nav>
      <article class="ls-main">
        <header><span class="level-badge advanced">${ui.level}</span><h2>${lesson.title[lang]}</h2>
          <p class="ls-needs">${ui.needs}: ${(lesson.requires || []).map(name).join(" · ")}</p>
          <p>${annotate(lesson.intro[lang], lang)}</p></header>
        <section class="tool-card"><h3>${ui.laws}</h3>${lesson.law.map((f) => `<div class="formula-row">${f}</div>`).join("")}</section>
        <section class="tool-card">
          <div class="ls-controls"></div>
          ${FLAT.has(lesson.id) ? "" : `<button type="button" class="ghost-btn ls-3d-btn" aria-pressed="${solid}">${solid ? "2D" : "3D"}</button>`}
          <div class="ls-diagram" dir="ltr"></div>
          <div class="ls-3d" dir="ltr" hidden></div>
          <div class="ls-extra"></div>
        </section>
        <section class="tool-card"><h3>${ui.steps}</h3><ol class="ls-steps"></ol></section>
        <section class="tool-card ls-mistake"><h3>${ui.mistake}</h3><p>${lesson.mistake[lang]}</p></section>
        <section class="tool-card"><h3>${ui.quiz} <span class="ls-done">${isDone(lesson.id) ? ui.done : ""}</span></h3>
          <p>${lesson.quiz.q[lang]}</p><div class="quiz-options"></div><div class="quiz-feedback" hidden></div></section>
        <section class="tool-card ls-builder" hidden></section>
      </article>
    </div>`;

  const $ = (sel) => container.querySelector(sel);
  const redraw = () => {
    $(".ls-diagram").innerHTML = lesson.diagram(s, lang);
    const drawing = $(".ls-diagram svg");
    drawing?.setAttribute("aria-label", lesson.title[lang]);
    const depth = solid && drawing && !FLAT.has(lesson.id);
    $(".ls-3d").hidden = !depth;
    if (depth) {
      try { show3d($(".ls-3d"), drawing); } catch (err) { console.warn(err); solid = false; $(".ls-3d").hidden = true; }
    } else dispose3d();
    // the flat drawing stays for diagrams you click (logic inputs)
    $(".ls-diagram").classList.toggle("tucked", depth && !drawing.querySelector("[data-toggle]"));
    $(".ls-steps").innerHTML = lesson.steps(s, lang).map(([title, line]) => `<li><span>${title[lang]}</span><code dir="ltr">${line}</code></li>`).join("");
  };

  $(".ls-3d-btn")?.addEventListener("click", (e) => {
    solid = !solid;
    e.target.textContent = solid ? "2D" : "3D";
    e.target.setAttribute("aria-pressed", String(solid));
    redraw();
  });
  const controls = $(".ls-controls");
  lesson.controls.forEach((c) => {
    const row = document.createElement("label");
    row.className = "ls-control";
    if (c.options) {
      row.innerHTML = `<span>${c.label[lang]}</span><select>${c.options.map(([v, label]) => `<option value="${v}"${String(s[c.k]) === String(v) ? " selected" : ""}>${label[lang]}</option>`).join("")}</select>`;
      row.querySelector("select").addEventListener("change", (e) => { s[c.k] = e.target.value; redraw(); });
    } else {
      row.innerHTML = `<span>${c.label[lang]} <output dir="ltr">${s[c.k]}</output></span><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${s[c.k]}">`;
      row.querySelector("input").addEventListener("input", (e) => { s[c.k] = Number(e.target.value); row.querySelector("output").textContent = s[c.k]; redraw(); });
    }
    controls.appendChild(row);
  });

  // Diagrams with clickable parts (logic inputs…) toggle a binary state value
  $(".ls-diagram").addEventListener("click", (e) => {
    const key = e.target.closest("[data-toggle]")?.dataset.toggle;
    if (!key) return;
    s[key] = s[key] ? 0 : 1;
    redraw();
  });
  lesson.extra?.($(".ls-extra"), s, lang);
  redraw();

  lesson.quiz.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quiz-opt";
    b.textContent = opt[lang];
    b.addEventListener("click", () => {
      const ok = i === lesson.quiz.answer;
      container.querySelectorAll(".quiz-opt").forEach((x) => x.classList.remove("correct", "wrong"));
      b.classList.add(ok ? "correct" : "wrong");
      const fb = $(".quiz-feedback");
      fb.hidden = false;
      fb.textContent = (ok ? "✅ " : "❌ ") + lesson.quiz.explain[lang];
      if (ok) { markDone(lesson.id); $(".ls-done").textContent = ui.done; $(".ls-item.active").textContent = `✓ ${lesson.title[lang]}`; }
      else recordMistake(lesson.id);
    });
    $(".quiz-options").appendChild(b);
  });

  if (lesson.id === "thevenin" || lesson.id === "norton") builderCard($(".ls-builder"), lesson.id, ui);
  container.querySelectorAll(".ls-item").forEach((b) => b.addEventListener("click", () => {
    current = b.dataset.id;
    renderLessonsView(container, lang, titles);
    container.scrollTop = 0;
    window.scrollTo(0, 0);
  }));
}

/** Applies the theorem to whatever is drawn in the Circuit Builder. */
function builderCard(card, kind, ui) {
  const elements = getCircuit();
  const loads = elements.filter((e) => e.type === "R" || e.type === "L");
  const label = (e) => `${e.type === "L" ? "La" : "R"}${elements.filter((x) => x.type === e.type).indexOf(e) + 1} (${formatSI(e.value, "Ω")})`;
  card.hidden = false;
  if (!loads.length) { card.innerHTML = `<h3>${ui.circuit}</h3><p>${ui.none}</p>`; return; }
  card.innerHTML = `<h3>${ui.circuit}</h3><label class="ls-control"><span>${ui.pick}</span><select>${loads.map((e) => `<option value="${e.id}">${label(e)}</option>`).join("")}</select></label><div class="formula-row" dir="ltr"></div>`;
  const show = () => {
    const r = theveninAt(elements, Number(card.querySelector("select").value));
    card.querySelector(".formula-row").textContent = r.error ? ui.bad : kind === "norton"
      ? `I_N = ${formatSI(r.Vth / r.Rth, "A")}   R_N = ${formatSI(r.Rth, "Ω")}   I_L = ${formatSI(r.IL, "A")}`
      : `V_th = ${formatSI(r.Vth, "V")}   R_th = ${formatSI(r.Rth, "Ω")}   I_L = ${formatSI(r.IL, "A")}   (R_L = ${formatSI(r.RL, "Ω")})`;
  };
  card.querySelector("select").addEventListener("change", show);
  show();
}
