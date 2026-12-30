// Adds an `.ar` field next to every { en, fr } pair, using the English text as the key.
// Untranslated strings (mostly bare numbers and units) fall back to English.
import { AR } from "./ar.js";

export const toArabic = (v) => {
  if (typeof v === "string") return AR[v] ?? v;
  if (Array.isArray(v)) return v.map(toArabic);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toArabic(x)]));
  return v;
};

export function localize(node, seen = new Set()) {
  if (!node || typeof node !== "object" || seen.has(node)) return node;
  seen.add(node);
  if (node.en !== undefined && node.fr !== undefined) node.ar = toArabic(node.en);
  else Object.values(node).forEach((v) => localize(v, seen));
  return node;
}

/** Localizes the static content and the result labels that compute() builds on each call. */
export function localizeContent(content) {
  localize(content);
  for (const m of content.MODULES) {
    const compute = m.compute;
    m.compute = (...args) => {
      const out = compute(...args);
      localize(out.results);
      return out;
    };
  }
}

/** Picks the interface string for a language; Arabic is looked up by the English text. */
export const tr = (lang, en, fr) => (lang === "fr" ? fr : lang === "ar" ? AR[en] ?? en : en);
