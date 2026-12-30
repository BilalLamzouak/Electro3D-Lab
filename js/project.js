// Project file (JSON) export / import. Everything read from a file is validated (pure, unit-tested).
import { cleanElements } from "./circuit.js";

export const PROJECT_FORMAT = "electro3d-project";

export function buildProject(state) {
  return { format: PROJECT_FORMAT, version: 1, ...state };
}

export function parseProject(text, modules) {
  const data = JSON.parse(text);
  if (!data || data.format !== PROJECT_FORMAT) throw new Error("not an Electro3D project");
  const ids = new Set(modules.map((m) => m.id));
  const idList = (v) => (Array.isArray(v) ? v.filter((x) => ids.has(x)) : []);
  const params = {};
  const modes = {};
  for (const m of modules) {
    params[m.id] = {};
    for (const s of m.sliders) {
      const v = Number(data.params?.[m.id]?.[s.key] ?? s.default);
      params[m.id][s.key] = Number.isFinite(v) ? Math.min(s.max, Math.max(s.min, v)) : s.default;
    }
    const mode = data.modes?.[m.id];
    if (m.modes?.some((x) => x.id === mode)) modes[m.id] = mode;
  }
  return {
    params,
    modes,
    favorites: idList(data.favorites),
    completedQuizzes: idList(data.completedQuizzes),
    lastModule: ids.has(data.lastModule) ? data.lastModule : modules[0].id,
    lang: ["fr", "ar"].includes(data.lang) ? data.lang : "en",
    theme: data.theme === "light" ? "light" : "dark",
    circuit: cleanElements(data.circuit)
  };
}
