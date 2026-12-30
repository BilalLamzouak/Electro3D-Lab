// Timed exam with a mark out of 20 and a printable result.
import { buildExam, markExam } from "./exam.js";
import { printReport } from "../report.js";
import { t } from "../lessons/svg.js";

const UI = {
  h: t("Exam mode", "Mode examen", "وضع الامتحان"),
  sub: t("Random questions and numbers each time. The timer keeps running if you change page; answers are marked when you submit or time is up.",
    "Questions et valeurs aléatoires à chaque fois. Le chrono continue si vous changez de page ; la correction a lieu à la validation ou à la fin du temps.",
    "أسئلة وأرقام عشوائية في كل مرة. يستمر المؤقت إذا غيرت الصفحة، ويتم التصحيح عند التسليم أو انتهاء الوقت."),
  name: t("Your name", "Votre nom", "اسمك"), count: t("Questions", "Questions", "عدد الأسئلة"), minutes: t("Minutes", "Minutes", "الدقائق"),
  start: t("Start exam", "Commencer", "ابدأ الامتحان"), submit: t("Submit", "Valider", "تسليم"), left: t("Time left", "Temps restant", "الوقت المتبقي"),
  score: t("Score", "Note", "النقطة"), pdf: t("PDF result", "Résultat PDF", "النتيجة PDF"), again: t("New exam", "Nouvel examen", "امتحان جديد"),
  yours: t("Your answer", "Votre réponse", "جوابك"), correct: t("Correct answer", "Bonne réponse", "الجواب الصحيح"), none: t("no answer", "sans réponse", "دون جواب")
};

let exam = null; // { questions, answers, name, ends, result }
let timer = null;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

export function renderExamView(container, lang) {
  clearInterval(timer);
  const redraw = () => renderExamView(container, lang);
  const head = `<div class="tools-header"><h2>${UI.h[lang]}</h2><p>${UI.sub[lang]}</p></div>`;
  const $ = (s) => container.querySelector(s);
  const finish = () => { exam.result = markExam(exam.questions, exam.answers); redraw(); };
  if (exam && !exam.result && Date.now() >= exam.ends) exam.result = markExam(exam.questions, exam.answers);

  if (!exam) {
    container.innerHTML = `<div class="tools-shell">${head}<section class="tool-card"><form class="pr-form" id="ex-setup">
      <label>${UI.name[lang]}<input name="name" autocomplete="name" maxlength="60"></label>
      <label>${UI.count[lang]}<input name="count" type="number" min="5" max="20" value="10"></label>
      <label>${UI.minutes[lang]}<input name="minutes" type="number" min="1" max="120" value="15"></label>
      <button class="ghost-btn">${UI.start[lang]}</button></form></section></div>`;
    $("#ex-setup").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v)) || lo));
      exam = { questions: buildExam(clamp(f.get("count"), 5, 20)), answers: [], name: String(f.get("name")).trim(), ends: Date.now() + clamp(f.get("minutes"), 1, 120) * 60000, result: null };
      redraw();
    });
    return;
  }

  const done = exam.result;
  const shown = (q, i) => {
    const a = exam.answers[i];
    if (a === undefined || a === "") return UI.none[lang];
    return q.type === "choice" ? q.options[a][lang] : `${a} ${q.unit}`;
  };
  const right = (q) => q.type === "choice" ? q.options.find((o) => o.ok)[lang] : `${q.answer} ${q.unit}`;

  container.innerHTML = `<div class="tools-shell">${head}
    <div class="ld-bar ex-bar">${done
      ? `<strong>${UI.score[lang]}: <bdi dir="ltr">${done.score} / 20</bdi> (${done.right}/${exam.questions.length})</strong><button type="button" class="ghost-btn" id="ex-pdf">${UI.pdf[lang]}</button><button type="button" class="ghost-btn" id="ex-again">${UI.again[lang]}</button>`
      : `<span>${UI.left[lang]}: <bdi dir="ltr" id="ex-clock">${clock(exam.ends - Date.now())}</bdi></span><button type="button" class="ghost-btn" id="ex-submit">${UI.submit[lang]}</button>`}</div>
    ${exam.questions.map((q, i) => `<section class="tool-card"><p class="pr-q">${i + 1}. ${q.q[lang]} ${done ? (done.results[i] ? "✅" : "❌") : ""}</p>
      ${q.type === "choice"
        ? `<fieldset ${done ? "disabled" : ""}>${q.options.map((o, k) => `<label class="ex-opt"><input type="radio" name="q${i}" data-q="${i}" value="${k}" ${String(exam.answers[i]) === String(k) ? "checked" : ""}> ${o[lang]}</label>`).join("")}</fieldset>`
        : `<div class="pr-form"><label>${UI.yours[lang]} (<bdi dir="ltr">${q.unit}</bdi>)<input data-q="${i}" inputmode="decimal" dir="ltr" value="${esc(exam.answers[i] ?? "")}" ${done ? "disabled" : ""}></label></div>`}
      ${done && !done.results[i] ? `<p class="cb-note">${UI.correct[lang]}: <bdi>${right(q)}</bdi></p>` : ""}
      ${done ? `<p class="cb-note" dir="auto">${q.type === "choice" ? q.explain[lang] : q.solution}</p>` : ""}</section>`).join("")}
  </div>`;

  container.querySelectorAll("[data-q]").forEach((el) => el.addEventListener(el.type === "radio" ? "change" : "input", () => { exam.answers[el.dataset.q] = el.value; }));
  if (!done) {
    $("#ex-submit").addEventListener("click", finish);
    timer = setInterval(() => {
      // a hidden page is re-marked on return; only the visible one needs a countdown
      if (container.hidden || !container.isConnected) { clearInterval(timer); return; }
      const left = exam.ends - Date.now();
      if (left <= 0) finish(); else $("#ex-clock").textContent = clock(left);
    }, 250);
    return;
  }
  $("#ex-again").addEventListener("click", () => { exam = null; redraw(); });
  $("#ex-pdf").addEventListener("click", () => printReport({
    lang, title: `${UI.h[lang]}${exam.name ? ` — ${exam.name}` : ""}`,
    tables: [{ heading: `${UI.score[lang]}: ${done.score} / 20`, rows: exam.questions.map((q, i) => [`${i + 1}. ${q.q[lang]}`, `${done.results[i] ? "✓" : "✗"} ${shown(q, i)}`]) }]
  }));
}
