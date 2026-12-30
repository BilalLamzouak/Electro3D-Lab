// Practice view: learning path with prerequisites, random exercises and a review list.
import { EXERCISES, grade, parseAnswer } from "./exercises.js";
import { isDone, mistakes, recordMistake, clearMistake, addScore, scoreOf } from "../progress.js";
import { LESSONS } from "../lessons/view.js";
import { MODULE_REQUIRES, nextStep } from "./path.js";

const UI = {
  en: { path: "Learning path", next: "Recommended next", after: "after", ex: "Exercises", review: "To review", empty: "Nothing to review. Well done.", answer: "Your answer", check: "Check", new: "New numbers", good: "Correct.", bad: "Not yet.", show: "Show solution", score: "score", open: "Open", nan: "Type a number." , level: ["Beginner", "Intermediate", "Advanced"] },
  fr: { path: "Parcours", next: "Prochaine étape", after: "après", ex: "Exercices", review: "À revoir", empty: "Rien à revoir. Bravo.", answer: "Votre réponse", check: "Vérifier", new: "Nouvelles valeurs", good: "Correct.", bad: "Pas encore.", show: "Voir la solution", score: "score", open: "Ouvrir", nan: "Saisissez un nombre.", level: ["Débutant", "Intermédiaire", "Avancé"] },
  ar: { path: "مسار التعلم", next: "الخطوة المقترحة", after: "بعد", ex: "التمارين", review: "للمراجعة", empty: "لا شيء للمراجعة. أحسنت.", answer: "جوابك", check: "تحقق", new: "أرقام جديدة", good: "صحيح.", bad: "ليس بعد.", show: "أظهر الحل", score: "النتيجة", open: "فتح", nan: "اكتب رقماً.", level: ["مبتدئ", "متوسط", "متقدم"] }
};

let exerciseId = EXERCISES[0].id;
let problem = null;

export function renderPracticeView(container, lang, { modules, completed, open }) {
  const ui = UI[lang];
  const items = [
    ...modules.map((m) => ({ id: m.id, title: m.title[lang], done: completed.has(m.id), requires: MODULE_REQUIRES[m.id] || [], level: m.level === "beginner" ? 0 : 1, kind: "module" })),
    ...LESSONS.map((l) => ({ id: l.id, title: l.title[lang], done: isDone(l.id), requires: l.requires || [], level: 2, kind: "lesson" }))
  ];
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const next = nextStep([...items].sort((a, b) => a.level - b.level));
  const review = Object.entries(mistakes()).map(([key]) => byId[key.replace(/^ex:/, "")] && { ...byId[key.replace(/^ex:/, "")], key }).filter(Boolean);
  const ex = EXERCISES.find((e) => e.id === exerciseId);
  problem ||= ex.make(Math.random);

  const item = (i) => {
    const missing = i.requires.filter((r) => !byId[r]?.done).map((r) => byId[r]?.title).filter(Boolean);
    return `<button type="button" class="ls-item${i.done ? " done" : ""}${next?.id === i.id ? " active" : ""}" data-open="${i.kind}:${i.id}">${i.done ? "✓ " : ""}${i.title}${!i.done && missing.length ? `<small>${ui.after}: ${missing.join(" · ")}</small>` : ""}</button>`;
  };

  container.innerHTML = `
    <div class="tools-shell ls-main">
      <section class="tool-card pr-next">${next ? `<h3>${ui.next}</h3>${item(next)}` : "🎓"}</section>
      <section class="tool-card">
        <h3>${ui.ex} <span class="ls-needs">${ui.score}: <bdi dir="ltr">${scoreOf(ex.id).join(" / ")}</bdi></span></h3>
        <div class="pr-topics">${EXERCISES.map((e) => `<button type="button" class="mode-btn${e.id === ex.id ? " active" : ""}" data-ex="${e.id}">${e.title[lang]}</button>`).join("")}</div>
        <p class="pr-q">${problem.q[lang]}</p>
        <form class="pr-form"><label>${ui.answer} (<bdi dir="ltr">${ex.unit}</bdi>) <input id="pr-answer" inputmode="decimal" autocomplete="off" dir="ltr"></label>
          <button type="submit" class="ghost-btn">${ui.check}</button>
          <button type="button" class="ghost-btn" id="pr-new">${ui.new}</button></form>
        <div class="quiz-feedback" hidden></div>
        <details><summary>${ui.show}</summary><code dir="ltr">${problem.solution}</code></details>
      </section>
      <section class="tool-card"><h3>${ui.review}</h3>${review.length ? review.map((r) => `<button type="button" class="ls-item" data-review="${r.key}">${r.title}</button>`).join("") : `<p>${ui.empty}</p>`}</section>
      <section class="tool-card"><h3>${ui.path}</h3>${ui.level.map((name, level) => `<h4>${name} <bdi dir="ltr">${items.filter((i) => i.level === level && i.done).length}/${items.filter((i) => i.level === level).length}</bdi></h4><div class="pr-grid">${items.filter((i) => i.level === level).map(item).join("")}</div>`).join("")}</section>
    </div>`;

  const redraw = () => renderPracticeView(container, lang, { modules, completed, open });
  const newProblem = (id) => { exerciseId = id; problem = null; redraw(); };
  container.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => newProblem(b.dataset.ex)));
  container.querySelector("#pr-new").addEventListener("click", () => newProblem(ex.id));
  container.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => open(...b.dataset.open.split(":"))));
  container.querySelectorAll("[data-review]").forEach((b) => b.addEventListener("click", () => {
    const key = b.dataset.review;
    if (key.startsWith("ex:")) { clearMistake(key); newProblem(key.slice(3)); }
    else { clearMistake(key); open(byId[key].kind, key); }
  }));
  let counted = false; // only the first try at a problem counts towards the score
  container.querySelector(".pr-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fb = container.querySelector(".quiz-feedback");
    fb.hidden = false;
    const value = parseAnswer(container.querySelector("#pr-answer").value);
    if (Number.isNaN(value)) { fb.textContent = ui.nan; return; }
    const result = grade(problem, value);
    if (!counted) {
      counted = true;
      addScore(ex.id, result.ok);
      if (!result.ok) recordMistake(`ex:${ex.id}`);
      container.querySelector("h3 .ls-needs bdi").textContent = scoreOf(ex.id).join(" / ");
    }
    fb.textContent = result.ok ? `✅ ${ui.good}` : `❌ ${ui.bad} ${result.message ? result.message[lang] : ""}`;
  });
}
