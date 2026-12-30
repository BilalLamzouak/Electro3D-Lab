// Exam building and marking (pure, unit-tested).
import { EXERCISES, grade, parseAnswer } from "../practice/exercises.js";
import { QUIZZES, EXTRA_QUIZZES } from "../data.js";

const shuffle = (list, rng) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** About 40 % numeric problems, the rest multiple choice; never the same question twice. */
export function buildExam(count, rng = Math.random) {
  const numeric = shuffle(EXERCISES, rng).slice(0, Math.round(count * 0.4)).map((e) => ({ type: "number", unit: e.unit, ...e.make(rng) }));
  const pool = [...Object.values(QUIZZES), ...Object.values(EXTRA_QUIZZES).flat()];
  const choice = shuffle(pool, rng).slice(0, count - numeric.length).map((q) => ({ type: "choice", q: q.q, options: shuffle(q.options, rng), explain: q.explain }));
  return shuffle([...numeric, ...choice], rng);
}

/** answers[i] is the typed text or the chosen option index. Score is out of 20. */
export function markExam(questions, answers) {
  const results = questions.map((q, i) => {
    const a = answers[i];
    if (a === undefined || a === "") return false;
    if (q.type === "choice") return Boolean(q.options[a]?.ok);
    const value = parseAnswer(String(a));
    return Number.isFinite(value) && grade(q, value).ok;
  });
  const right = results.filter(Boolean).length;
  return { results, right, score: questions.length ? Math.round((right / questions.length) * 40) / 2 : 0 };
}
