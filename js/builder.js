// Circuit Builder view: draw a DC circuit on a grid and solve it live.
import { GRID, EXAMPLES, analyzeCircuit, cleanElements, terminals, wireCurrents, isPart, isResistive, isReactive } from "./circuit.js";
import { formatSI } from "./measure.js";
import { simulate, suggestDuration } from "./dynamics.js";
import { printReport } from "./report.js";
import { localize, tr } from "./i18n/localize.js";

const KEY = "electro3d_circuit_v1";
const S = 40; // px per grid cell in the viewBox

const example = (name) => cleanElements(EXAMPLES[name].elements);
let elements;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  elements = saved ? cleanElements(saved) : example("divider");
} catch {
  elements = example("divider");
}
let history = [];
let future = [];
let onKey = null;
// Time response: state at t = 0, chosen duration (null = automatic) and the instant shown (null = end)
let init = {};
let duration = null;
let cursor = null;
let cache = { key: "", sim: null };
const restart = () => { init = {}; cursor = null; };
const COLORS = ["#38bdf8", "#f97316", "#a78bfa", "#4ade80", "#f43f5e", "#facc15"];
document.addEventListener("keydown", (ev) => onKey?.(ev));
let selected = null;
let tool = "select";
let pending = null; // first terminal of an element being placed

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(elements)); } catch {} };
export const getCircuit = () => elements;
export function setCircuit(list) {
  elements = cleanElements(list);
  history = [];
  future = [];
  selected = pending = null;
  duration = null;
  restart();
  save();
}

const ERRORS = {
  noGround: { en: "Add a ground (⏚): it is the 0 V reference.", fr: "Ajoutez une masse (⏚) : c'est la référence 0 V." },
  noSource: { en: "Add at least one voltage source.", fr: "Ajoutez au moins une source de tension." },
  notGrounded: { en: "No voltage source is connected to the ground.", fr: "Aucune source n'est reliée à la masse." },
  shortedSource: { en: "A voltage source is short-circuited. Remove the wire across it.", fr: "Une source de tension est en court-circuit. Supprimez le fil à ses bornes." },
  conflict: { en: "No unique solution: ideal sources are in parallel or form a loop.", fr: "Pas de solution unique : des sources idéales sont en parallèle ou en boucle." }
};
localize([ERRORS, EXAMPLES]);

export function renderBuilderView(container, lang) {
  const t = (en, fr) => tr(lang, en, fr);
  const tools = [
    ["select", "↖", t("Select", "Sélection")], ["R", "▭", t("Resistor", "Résistance")], ["L", "⊗", t("Lamp", "Lampe")], ["S", "⟋", t("Switch", "Interrupteur")], ["C", "⊣⊢", t("Capacitor", "Condensateur")], ["H", "➰", t("Inductor", "Bobine")], ["V", "⊕", t("Source", "Source")],
    ["W", "╱", t("Wire", "Fil")], ["G", "⏚", t("Ground", "Masse")], ["delete", "✕", t("Delete", "Supprimer")]
  ];

  container.innerHTML = `
    <div class="tools-shell builder-shell">
      <div class="tools-header">
        <h2>${t("Circuit Builder", "Éditeur de circuits")}</h2>
        <p>${t("Pick a part, then drag (or tap twice) between two grid points. The DC solution updates live.", "Choisissez un composant puis glissez (ou touchez deux fois) entre deux points. La solution DC est calculée en direct.")}</p>
      </div>
      <div class="builder-bar">
        ${tools.map(([id, icon, label]) => `<button type="button" class="mode-btn" data-tool="${id}">${icon} ${label}</button>`).join("")}
        <span class="builder-gap"></span>
        <select id="cb-example" aria-label="${t("Load an example", "Charger un exemple")}">
          <option value="">${t("Examples…", "Exemples…")}</option>
          ${Object.entries(EXAMPLES).map(([id, e]) => `<option value="${id}">${e[lang]}</option>`).join("")}
        </select>
        <button type="button" class="ghost-btn" id="cb-undo">↶ ${t("Undo", "Annuler")}</button>
        <button type="button" class="ghost-btn" id="cb-redo">↷ ${t("Redo", "Rétablir")}</button>
        <button type="button" class="ghost-btn" id="cb-clear">${t("Clear", "Effacer")}</button>
        <button type="button" class="ghost-btn" id="cb-report">${t("PDF Report", "Rapport PDF")}</button>
      </div>
      <div class="builder-layout">
        <div class="cb-main">
        <div class="builder-scroll"><svg id="cb-svg" class="builder-svg" viewBox="${-S / 2} ${-S / 2} ${(GRID.cols + 1) * S} ${(GRID.rows + 1) * S}" role="img" aria-label="${t("Circuit drawing area", "Zone de dessin du circuit")}"></svg></div>
        <section class="cb-time tool-card" id="cb-time" hidden>
          <div class="cb-time-bar">
            <strong>${t("Time response", "Réponse temporelle")}</strong>
            <label>${t("Duration (s)", "Durée (s)")} <input id="cb-duration" type="number" min="0" step="any"></label>
            <button type="button" class="ghost-btn" id="cb-restart">⟲ ${t("Start from zero", "Repartir de zéro")}</button>
          </div>
          <label class="cb-scrub">t = <output id="cb-t"></output><input id="cb-cursor" type="range" min="0" max="800" step="1"></label>
          <div id="cb-plots"></div>
          <p class="cb-note">${t("Drag the slider to see the circuit at any instant. Toggling a switch happens at the instant shown: capacitor voltages and inductor currents carry over.", "Déplacez le curseur pour voir le circuit à un instant donné. Un interrupteur bascule à l'instant affiché : tensions des condensateurs et courants des bobines sont conservés.")}</p>
        </section>
        </div>
        <aside class="tool-card">
          <div id="cb-inspector"></div>
          <div class="tool-output" id="cb-results"></div>
          <p class="cb-note">${t("Moving dashes show conventional current; wire colour goes from blue (low potential) to orange (high). Click a selected switch to toggle it. Keys: R L K C I V W G, S = select, Del, Ctrl+Z / Ctrl+Y.", "Les tirets animés montrent le courant conventionnel ; la couleur des fils va du bleu (potentiel bas) à l'orange (haut). Cliquez sur un interrupteur sélectionné pour le basculer. Touches : R L K C I V W G, S = sélection, Suppr, Ctrl+Z / Ctrl+Y.")}</p>
        </aside>
      </div>
    </div>
  `;

  const $ = (s) => container.querySelector(s);
  const svg = $("#cb-svg");
  const commit = () => { history.push(JSON.stringify(elements)); if (history.length > 50) history.shift(); future = []; restart(); };
  const prefix = { L: "La", H: "L" };
  const label = (e) => (isPart(e) || e.type === "S" ? `${prefix[e.type] || e.type}${elements.filter((x) => x.type === e.type).indexOf(e) + 1}` : "");
  const unit = (e) => ({ V: "V", C: "F", H: "H" })[e.type] || "Ω";
  // Capacitors are typed in µF and inductors in mH
  const scale = (e) => ({ C: 1e-6, H: 1e-3 })[e.type] || 1;
  const inputUnit = (e) => ({ C: "µF", H: "mH" })[e.type] || unit(e);

  // The circuit at the instant shown: plain DC, or one frame of the time response
  function solve() {
    if (!elements.some(isReactive)) return analyzeCircuit(elements);
    const tEnd = duration || suggestDuration(elements);
    const key = JSON.stringify([elements, init, tEnd]);
    if (key !== cache.key) cache = { key, sim: simulate(elements, { tEnd, init }) };
    const { sim } = cache;
    if (sim.error) return sim;
    const k = cursor ?? sim.frames.length - 1;
    return { ...sim.frames[k], sim, k };
  }

  const stateAt = (solved) => Object.fromEntries(elements.filter(isReactive)
    .map((e) => [e.id, solved.elements?.[e.id]?.[e.type === "C" ? "v" : "i"] || 0]));

  const toggle = (e) => {
    const carried = stateAt(solve());
    commit();
    init = carried;
    e.value = e.value ? 0 : 1;
    save();
    draw();
  };

  // One small chart per quantity: capacitor voltages, then inductor currents
  function plot(sim, type, field, symbol, title, k) {
    const list = elements.filter((e) => e.type === type);
    if (!list.length) return "";
    const W = 1000, H = 180, L = 70, R = 10, T = 22, B = 22;
    const series = list.map((e) => sim.frames.map((f) => f.elements[e.id][field]));
    let lo = Math.min(0, ...series.flat()), hi = Math.max(0, ...series.flat());
    if (hi - lo < 1e-9) hi = lo + 1;
    const x = (j) => L + (j / (sim.frames.length - 1)) * (W - L - R);
    const y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
    const tick = (v) => `<line class="cb-axis" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${formatSI(v, symbol)}</text>`;
    const lines = series.map((s, n) => `<polyline fill="none" stroke="${COLORS[n % COLORS.length]}" stroke-width="2.2" points="${s.map((v, j) => `${x(j).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"/>`).join("");
    const legend = list.map((e, n) => `<text x="${L + 170 + n * 70}" y="13" style="fill:${COLORS[n % COLORS.length]}">● ${label(e)}</text>`).join("");
    return `<svg class="cb-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}">
      <text x="${L}" y="13">${title}</text>${legend}${[...new Set([lo, 0, hi])].map(tick).join("")}
      <line class="cb-cursor" x1="${x(k)}" x2="${x(k)}" y1="${T}" y2="${H - B}"/>${lines}
      <text x="${L}" y="${H - 6}">0 s</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${formatSI(sim.t.at(-1), "s")}</text></svg>`;
  }

  function drawTime(solved) {
    const box = $("#cb-time");
    box.hidden = !elements.some(isReactive) || !solved.sim;
    if (box.hidden) return;
    const { sim, k } = solved;
    $("#cb-t").textContent = formatSI(sim.t[k], "s");
    $("#cb-cursor").value = k;
    $("#cb-duration").placeholder = `auto (${formatSI(suggestDuration(elements), "s")})`;
    $("#cb-duration").value = duration ?? "";
    $("#cb-plots").innerHTML =
      plot(sim, "C", "v", "V", t("Capacitor voltage", "Tension condensateur"), k) +
      plot(sim, "H", "i", "A", t("Inductor current", "Courant bobine"), k);
  }

  // Dashes drifting along a path: speed follows the current (log scale), direction follows its sign
  const flow = (d, i) => {
    if (!(Math.abs(i) > 1e-7)) return "";
    const seconds = Math.min(2, Math.max(0.25, 1.4 - 0.35 * Math.log10(Math.abs(i) * 1000)));
    return `<path class="cb-flow${i < 0 ? " back" : ""}" d="${d}" style="animation-duration:${seconds.toFixed(2)}s"/>`;
  };

  function drawElement(e, result, segments, colorAt) {
    const [x1, y1] = [e.a[0] * S, e.a[1] * S];
    const cls = `cb-el cb-${e.type}${e.id === selected ? " selected" : ""}${result?.floating ? " floating" : ""}`;
    if (e.type === "G") {
      return `<g class="${cls}" data-id="${e.id}"><path d="M${x1} ${y1}v14m-13 0h26m-20 6h14m-9 6h4"/><rect class="cb-hit" x="${x1 - 14}" y="${y1}" width="28" height="30"/></g>`;
    }
    const [x2, y2] = [e.b[0] * S, e.b[1] * S];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const mid = len / 2;
    const half = { R: 16, H: 20, C: 5, W: 0 }[e.type] ?? 15;
    // lead i runs from terminal a to the symbol, lead 2 from the symbol to terminal b
    const lead = (from, to, p) => {
      const color = colorAt(p);
      return `<path class="cb-lead" d="M${from} 0H${to}"${color ? ` style="stroke:${color}"` : ""}/>`;
    };
    let body = half ? lead(0, mid - half, e.a) + lead(mid + half, len, e.b) : lead(0, len, e.a);
    if (e.type === "R") body += `<rect class="cb-body" x="${mid - 16}" y="-8" width="32" height="16" rx="2"/>`;
    if (e.type === "V") body += `<circle class="cb-body" cx="${mid}" cy="0" r="15"/><path d="M${mid - 11} 0h8m-4 -4v8M${mid + 5} -4v8"/>`;
    if (e.type === "L") {
      const glow = result && !result.floating ? Math.min(0.85, Math.sqrt(Math.abs(result.p) / 8)) : 0;
      body += `<circle class="cb-glow" cx="${mid}" cy="0" r="24" opacity="${glow.toFixed(2)}"/><circle class="cb-body" cx="${mid}" cy="0" r="15"/><path d="M${mid - 10.6} -10.6l21.2 21.2m0 -21.2l-21.2 21.2"/>`;
    }
    if (e.type === "C") body += `<path d="M${mid - 5} -14v28M${mid + 5} -14v28"/>`;
    if (e.type === "H") body += `<path d="M${mid - 20} 0${"a5 6 0 0 1 10 0".repeat(4)}"/>`;
    if (e.type === "S") {
      body += `<path d="M${mid - 15} 0${e.value ? "h30" : "l27 -15"}"/><circle class="cb-contact" cx="${mid - 15}" cy="0" r="3"/><circle class="cb-contact" cx="${mid + 15}" cy="0" r="3"/>`;
    }
    // Current through a part, drawn in its own a→b frame
    if (isPart(e) && result && !result.floating) {
      const i = e.type === "V" ? -result.i : result.i;
      body += flow(`M0 0H${mid - half}`, i) + flow(`M${mid + half} 0H${len}`, i);
    }
    let wires = "";
    for (const seg of segments) {
      wires += flow(`M${seg.a[0] * S} ${seg.a[1] * S}L${seg.b[0] * S} ${seg.b[1] * S}`, seg.i);
    }
    let text = "";
    if (e.type !== "W") {
      const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
      const tx = (x1 + x2) / 2 + (vertical ? 22 : 0);
      const ty = (y1 + y2) / 2 + (vertical ? 0 : -30);
      const value = e.type === "S" ? (e.value ? t("closed", "fermé") : t("open", "ouvert")) : formatSI(e.value, unit(e));
      const current = isPart(e) && result && !result.floating ? formatSI(Math.abs(result.i), "A") : "";
      text = `<text x="${tx}" y="${ty}" text-anchor="${vertical ? "start" : "middle"}">${label(e)} = ${value}<tspan class="cb-i" x="${tx}" dy="14">${current}</tspan></text>`;
    }
    return `<g class="${cls}" data-id="${e.id}"><g transform="translate(${x1} ${y1}) rotate(${angle})">${body}<path class="cb-hit" d="M6 0H${Math.max(6, len - 6)}"/></g>${wires}${text}</g>`;
  }

  function draw() {
    const solved = solve();
    const segments = solved.elements ? wireCurrents(elements, solved.elements) : [];

    const volts = new Map();
    (solved.nodes || []).forEach((n) => n.points.forEach((p) => volts.set(`${p}`, n.voltage)));
    const low = Math.min(0, ...volts.values());
    const span = Math.max(0, ...volts.values()) - low;
    const colorAt = (p) => (volts.has(`${p}`) && span > 0 ? `hsl(${Math.round(210 - 180 * ((volts.get(`${p}`) - low) / span))} 85% 55%)` : "");

    // A junction dot marks three or more connections; a hollow circle marks a loose end
    const degree = new Map();
    const count = (p, n) => degree.set(`${p}`, { p, n: (degree.get(`${p}`)?.n || 0) + n });
    elements.forEach((e) => terminals(e).forEach((p) => count(p, 1)));
    for (const w of elements.filter((e) => e.type === "W")) {
      for (const { p } of [...degree.values()]) {
        const cross = (w.b[0] - w.a[0]) * (p[1] - w.a[1]) - (w.b[1] - w.a[1]) * (p[0] - w.a[0]);
        const dot = (p[0] - w.a[0]) * (p[0] - w.b[0]) + (p[1] - w.a[1]) * (p[1] - w.b[1]);
        if (cross === 0 && dot < 0) count(p, 2);
      }
    }

    let html = "";
    for (let x = 0; x <= GRID.cols; x++) for (let y = 0; y <= GRID.rows; y++) html += `<circle class="cb-dot" cx="${x * S}" cy="${y * S}" r="1.6"/>`;
    html += elements.map((e) => drawElement(e, solved.elements?.[e.id], segments.filter((s) => s.id === e.id), colorAt)).join("");
    html += [...degree.values()].filter((d) => d.n !== 2)
      .map(({ p, n }) => `<circle class="${n > 2 ? "cb-node" : "cb-open"}" cx="${p[0] * S}" cy="${p[1] * S}" r="${n > 2 ? 5 : 3.5}"/>`).join("");
    if (solved.nodes) {
      html += solved.nodes.filter((n) => n.n > 0).map((n) => {
        const [x, y] = n.points[0];
        return `<text class="cb-v" x="${x * S + 7}" y="${y * S + 23}">N${n.n}: ${formatSI(n.voltage, "V")}</text>`;
      }).join("");
    }
    if (pending) html += `<circle class="cb-pending" cx="${pending[0] * S}" cy="${pending[1] * S}" r="9"/>`;
    svg.innerHTML = html;
    drawResults(solved);
    drawInspector();
    drawTime(solved);
    container.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("active", b.dataset.tool === tool));
    $("#cb-undo").disabled = !history.length;
    $("#cb-redo").disabled = !future.length;
    svg.classList.toggle("can-pan", tool === "select");
  }

  // Hide the tiny leftovers of the time stepping once a response has settled
  const tidy = (x, floor) => (Math.abs(x) < floor ? 0 : x);

  function rows(solved) {
    return elements.filter(isPart).map((e) => {
      const r = solved.elements[e.id];
      return [label(e), r.floating ? t("not connected", "non relié") : `${formatSI(tidy(r.v, 1e-4), "V")} · ${formatSI(tidy(r.i, 1e-7), "A")} · ${formatSI(tidy(r.p, 1e-6), "W")}`];
    });
  }

  function drawResults(solved) {
    $("#cb-results").innerHTML = solved.error
      ? `<div class="tool-status warn">${ERRORS[solved.error][lang]}</div>`
      : `<div class="tool-res-row"><span>${t("Part", "Élément")}</span><strong>V · I · P</strong></div>` +
        rows(solved).map(([a, b]) => `<div class="tool-res-row"><span>${a}</span><strong>${b}</strong></div>`).join("") +
        `<p class="cb-note">${t("Source power > 0 means it delivers energy. Resistor current is positive from the first point drawn to the second.", "Puissance de source > 0 : elle fournit de l'énergie. Le courant d'une résistance est positif du premier point tracé vers le second.")}</p>`;
  }

  function drawInspector() {
    const e = elements.find((x) => x.id === selected);
    const box = $("#cb-inspector");
    if (!e) {
      box.innerHTML = `<p class="cb-note">${t("Select a part to edit its value.", "Sélectionnez un élément pour modifier sa valeur.")}</p>`;
      return;
    }
    const editable = isPart(e);
    box.innerHTML = `
      <div class="tool-form">
        ${editable ? `<label>${label(e)} (${inputUnit(e)}) <input id="cb-value" type="number" step="any" value="${+(e.value / scale(e)).toPrecision(9)}"></label>` : ""}
      </div>
      <div class="action-row">
        ${e.type === "S" ? `<button type="button" class="ghost-btn" id="cb-toggle">${e.value ? t("Open switch", "Ouvrir") : t("Close switch", "Fermer")}</button>` : ""}
        ${editable ? `<button type="button" class="ghost-btn" id="cb-flip">⇄ ${t("Reverse", "Inverser")}</button>` : ""}
        <button type="button" class="ghost-btn" id="cb-del">✕ ${t("Delete", "Supprimer")}</button>
      </div>`;
    $("#cb-value")?.addEventListener("change", (ev) => {
      const v = Number(ev.target.value);
      if (ev.target.value === "" || !Number.isFinite(v) || (e.type !== "V" && v <= 0)) return draw();
      commit();
      e.value = v * scale(e);
      save();
      draw();
    });
    $("#cb-flip")?.addEventListener("click", () => { commit(); [e.a, e.b] = [e.b, e.a]; save(); draw(); });
    $("#cb-toggle")?.addEventListener("click", () => toggle(e));
    $("#cb-del").addEventListener("click", () => remove(e.id));
  }

  function remove(id) {
    commit();
    elements = elements.filter((e) => e.id !== id);
    selected = null;
    save();
    draw();
  }

  function add(type, a, b) {
    commit();
    const id = Math.max(0, ...elements.map((e) => e.id)) + 1;
    const value = { R: 1000, L: 24, C: 100e-6, H: 0.1, V: 12, S: 1 }[type];
    elements.push(type === "G" ? { id, type, a } : { id, type, a, b, ...(value !== undefined && { value }) });
    selected = id;
    save();
  }

  const gridPoint = (ev) => {
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const clamp = (v, max) => Math.min(max, Math.max(0, Math.round(v / S)));
    return [clamp(p.x, GRID.cols), clamp(p.y, GRID.rows)];
  };
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];

  svg.addEventListener("pointerdown", (ev) => {
    const id = Number(ev.target.closest("[data-id]")?.dataset.id);
    if (tool === "delete") { if (id) remove(id); return; }
    if (tool === "select") {
      const e = elements.find((x) => x.id === id);
      if (e?.type === "S" && selected === id) return toggle(e);
      selected = id || null;
      draw();
      return;
    }
    const p = gridPoint(ev);
    if (tool === "G") { add("G", p); draw(); return; }
    if (pending && !same(pending, p)) { add(tool, pending, p); pending = null; }
    else pending = p;
    draw();
  });
  svg.addEventListener("pointermove", (ev) => {
    if (!pending) return;
    const [x, y] = gridPoint(ev);
    let ghost = svg.querySelector(".cb-ghost");
    if (!ghost) {
      ghost = document.createElementNS("http://www.w3.org/2000/svg", "line");
      ghost.setAttribute("class", "cb-ghost");
      svg.appendChild(ghost);
    }
    Object.entries({ x1: pending[0] * S, y1: pending[1] * S, x2: x * S, y2: y * S }).forEach(([k, v]) => ghost.setAttribute(k, v));
  });
  svg.addEventListener("pointerup", (ev) => {
    if (!pending) return;
    const p = gridPoint(ev);
    if (!same(pending, p)) { add(tool, pending, p); pending = null; draw(); }
  });

  container.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => { tool = b.dataset.tool; pending = null; draw(); }));
  $("#cb-example").addEventListener("change", (ev) => {
    if (!ev.target.value) return;
    commit();
    elements = example(ev.target.value);
    selected = pending = null;
    ev.target.value = "";
    save();
    draw();
  });
  const travel = (from, to) => {
    if (!from.length) return;
    to.push(JSON.stringify(elements));
    elements = JSON.parse(from.pop());
    restart();
    selected = pending = null;
    save();
    draw();
  };
  $("#cb-undo").addEventListener("click", () => travel(history, future));
  $("#cb-redo").addEventListener("click", () => travel(future, history));
  onKey = (ev) => {
    if (container.hidden || ev.target.closest?.("input, select, textarea")) return;
    const k = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && (k === "z" || k === "y")) {
      ev.preventDefault();
      if (k === "y" || ev.shiftKey) travel(future, history);
      else travel(history, future);
      return;
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const next = { s: "select", r: "R", l: "L", k: "S", c: "C", i: "H", v: "V", w: "W", g: "G" }[k];
    if (next) { tool = next; pending = null; draw(); }
    else if (k === "escape") { selected = pending = null; draw(); }
    else if ((k === "delete" || k === "backspace") && selected) { ev.preventDefault(); remove(selected); }
  };
  $("#cb-cursor").addEventListener("input", (ev) => { cursor = Number(ev.target.value); draw(); });
  $("#cb-duration").addEventListener("change", (ev) => {
    const v = Number(ev.target.value);
    duration = v > 0 ? Math.min(1e6, v) : null;
    cursor = null;
    draw();
  });
  $("#cb-restart").addEventListener("click", () => { restart(); draw(); });
  $("#cb-clear").addEventListener("click", () => { commit(); elements = []; selected = pending = null; save(); draw(); });
  $("#cb-report").addEventListener("click", () => {
    const solved = solve();
    const keep = selected;
    selected = null;
    draw();
    const copy = svg.cloneNode(true);
    copy.querySelectorAll(".cb-flow, .cb-glow, .cb-ghost").forEach((n) => n.remove());
    copy.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
    const picture = copy.outerHTML;
    selected = keep;
    draw();
    printReport({
      lang,
      title: t("Circuit Builder", "Éditeur de circuits"),
      figures: [picture, ...(solved.sim ? [...$("#cb-plots").querySelectorAll("svg")].map((p) => p.outerHTML) : [])],
      tables: solved.error
        ? [{ heading: t("Status", "État"), rows: [["!", ERRORS[solved.error][lang]]] }]
        : [
            ...(solved.sim ? [{ heading: t("Instant shown", "Instant affiché"), rows: [["t", formatSI(solved.sim.t[solved.k], "s")]] }] : []),
            { heading: t("Components (V · I · P)", "Composants (V · I · P)"), rows: rows(solved) },
            { heading: t("Node voltages", "Potentiels des nœuds"), rows: solved.nodes.map((n) => [n.n === 0 ? "GND" : `N${n.n}`, formatSI(n.voltage, "V")]) }
          ]
    });
  });

  draw();
}
