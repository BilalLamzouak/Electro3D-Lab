// Trilingual glossary: dialog with search, and tappable terms inside lesson text.
const G = (en, fr, ar, den, dfr, dar) => ({ name: { en, fr, ar }, def: { en: den, fr: dfr, ar: dar } });

export const TERMS = [
  G("voltage", "tension", "الجهد", "Energy per unit charge between two points (volt).", "Énergie par unité de charge entre deux points (volt).", "الطاقة لكل وحدة شحنة بين نقطتين، ووحدته الفولت."),
  G("current", "courant", "التيار", "Flow of charge per second (ampere).", "Débit de charge par seconde (ampère).", "كمية الشحنة المارة في الثانية، ووحدته الأمبير."),
  G("resistance", "résistance", "المقاومة", "Opposition to current (ohm).", "Opposition au courant (ohm).", "معارضة مرور التيار، ووحدتها الأوم."),
  G("conductance", "conductance", "المواصلة", "Inverse of resistance (siemens).", "Inverse de la résistance (siemens).", "مقلوب المقاومة، ووحدتها السيمنز."),
  G("power", "puissance", "القدرة", "Rate of energy transfer (watt).", "Débit d'énergie (watt).", "معدل تحويل الطاقة، ووحدتها الواط."),
  G("energy", "énergie", "الطاقة", "Power accumulated over time (J or kWh).", "Puissance cumulée dans le temps (J ou kWh).", "القدرة متراكمة عبر الزمن (جول أو kWh)."),
  G("node", "nœud", "العقدة", "Point where three or more conductors meet.", "Point de jonction d'au moins trois conducteurs.", "نقطة التقاء ثلاثة موصلات أو أكثر."),
  G("loop", "maille", "الحلقة", "A closed path through a circuit.", "Chemin fermé dans un circuit.", "مسار مغلق داخل الدائرة."),
  G("series", "série", "التوالي", "Same current through every element.", "Même courant dans tous les éléments.", "التيار نفسه يمر في كل العناصر."),
  G("parallel", "parallèle", "التوازي", "Same voltage across every element.", "Même tension aux bornes de tous les éléments.", "الجهد نفسه على طرفي كل العناصر."),
  G("capacitor", "condensateur", "المكثف", "Stores energy in an electric field.", "Stocke l'énergie dans un champ électrique.", "يخزن الطاقة في مجال كهربائي."),
  G("inductance", "inductance", "المحاثة", "Opposes changes of current (henry).", "S'oppose aux variations de courant (henry).", "تقاوم تغير التيار، ووحدتها الهنري."),
  G("reactance", "réactance", "المفاعلة", "AC opposition of a coil or capacitor.", "Opposition en alternatif d'une bobine ou d'un condensateur.", "معارضة الملف أو المكثف للتيار المتناوب."),
  G("impedance", "impédance", "الممانعة", "Total AC opposition: resistance and reactance.", "Opposition totale en alternatif.", "المعارضة الكلية في المتناوب: المقاومة والمفاعلة معاً."),
  G("frequency", "fréquence", "التردد", "Cycles per second (hertz).", "Cycles par seconde (hertz).", "عدد الدورات في الثانية، ووحدته الهرتز."),
  G("resonance", "résonance", "الرنين", "Frequency where inductive and capacitive reactances cancel.", "Fréquence où les réactances se compensent.", "التردد الذي تتلاشى عنده المفاعلتان الحثية والسعوية."),
  G("diode", "diode", "الديود", "Conducts mainly in one direction.", "Conduit essentiellement dans un sens.", "يمرر التيار في اتجاه واحد أساساً."),
  G("transistor", "transistor", "الترانزستور", "A small signal controls a larger current.", "Un petit signal commande un courant plus grand.", "إشارة صغيرة تتحكم في تيار أكبر."),
  G("contactor", "contacteur", "الملامس", "Electrically driven switch for power circuits.", "Interrupteur de puissance commandé électriquement.", "قاطع قدرة يُشغَّل كهربائياً."),
  G("relay", "relais", "المرحل", "Coil that operates contacts.", "Bobine qui actionne des contacts.", "ملف يحرك تماسات."),
  G("earthing", "mise à la terre", "التأريض", "Safe path to earth for fault current.", "Chemin sûr vers la terre pour le courant de défaut.", "مسار آمن إلى الأرض لتيار العطل.")
];

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Returns HTML where the first mention of each glossary term can be tapped for its definition. */
export function annotate(text, lang) {
  let html = esc(text);
  const found = [];
  for (const t of TERMS) {
    const word = escRe(t.name[lang]);
    // Arabic attaches "and/with/for" prefixes to words, so only the end of the word is bounded there
    const re = lang === "ar" ? new RegExp(`${word}(?![\\u0621-\\u064A])`) : new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, "iu");
    html = html.replace(re, (m) => `\u0000${found.push([m, t.def[lang]]) - 1}\u0000`);
  }
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => `<button type="button" class="term" data-def="${esc(found[i][1])}">${found[i][0]}</button>`);
}

export function openGlossary(lang) {
  const label = { en: ["Glossary", "Search…", "Close"], fr: ["Glossaire", "Rechercher…", "Fermer"], ar: ["قاموس المصطلحات", "ابحث…", "إغلاق"] }[lang];
  document.getElementById("glossary")?.remove();
  const box = document.createElement("dialog");
  box.id = "glossary";
  box.innerHTML = `<div class="gl-head"><h2>${label[0]}</h2><button type="button" class="ghost-btn" data-close>${label[2]}</button></div>
    <input type="search" class="search-input" placeholder="${label[1]}" aria-label="${label[1]}">
    <div class="gl-list"></div>`;
  document.body.appendChild(box);
  const list = box.querySelector(".gl-list");
  const draw = (q) => {
    list.innerHTML = TERMS.filter((t) => Object.values(t.name).join(" ").toLowerCase().includes(q.toLowerCase()))
      .map((t) => `<div class="gl-item"><strong>${t.name.ar} · ${t.name.en} · ${t.name.fr}</strong><p>${esc(t.def[lang])}</p></div>`).join("");
  };
  box.querySelector("input").addEventListener("input", (e) => draw(e.target.value));
  box.querySelector("[data-close]").addEventListener("click", () => box.remove());
  draw("");
  box.showModal();
}

/** One delegated popover for every `.term` button on the page. */
export function bindTermPopovers() {
  document.addEventListener("click", (e) => {
    document.getElementById("term-pop")?.remove();
    const btn = e.target.closest?.(".term");
    if (!btn) return;
    const pop = document.createElement("div");
    pop.id = "term-pop";
    pop.textContent = btn.dataset.def;
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect();
    pop.style.top = `${Math.min(innerHeight - pop.offsetHeight - 8, r.bottom + 6)}px`;
    pop.style.left = `${Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left))}px`;
  });
}
