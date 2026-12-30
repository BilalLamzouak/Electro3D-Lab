// Learning progress kept in this browser: completed items and wrong answers to revisit.
const KEY = "electro3d_progress_v1";
const read = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    return { done: Array.isArray(d?.done) ? d.done : [], wrong: d?.wrong && typeof d.wrong === "object" ? d.wrong : {}, score: d?.score && typeof d.score === "object" ? d.score : {} };
  } catch { return { done: [], wrong: {}, score: {} }; }
};
let data = read();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };

export const isDone = (id) => data.done.includes(id);
export const markDone = (id) => { if (!isDone(id)) data.done.push(id); delete data.wrong[id]; save(); };
export const recordMistake = (id) => { data.wrong[id] = (data.wrong[id] || 0) + 1; save(); };
export const mistakes = () => ({ ...data.wrong });
export const clearMistake = (id) => { delete data.wrong[id]; save(); };
export const scoreOf = (id) => data.score[id] || [0, 0];
export const addScore = (id, ok) => { const [a, b] = scoreOf(id); data.score[id] = [a + (ok ? 1 : 0), b + 1]; save(); };
