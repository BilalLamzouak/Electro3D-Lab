import { UI_TEXT, MODULES, QUIZZES, EXTRA_QUIZZES, MODEL_NOTES, GUIDED_EXPERIMENTS, PRESETS, WORKED_EXAMPLES, COMMON_MISTAKES } from "./data.js";
import { Electro3DEngine } from "./scenes.js";
import { renderModuleChart } from "./charts.js";
import { renderToolsView } from "./tools.js";
import { renderTransientView } from "./transient.js";
import { renderInstrumentsView } from "./instruments.js";
import { renderTroubleshootingView } from "./troubleshooting.js";
import { renderBuilderView, getCircuit, setCircuit } from "./builder.js";
import { buildProject, parseProject } from "./project.js";
import { printReport } from "./report.js";
import * as CONTENT from "./data.js";
import { localizeContent } from "./i18n/localize.js";
import { setCanvasLang } from "./i18n/canvas.js";
import { explain } from "./explain.js";
import { renderLessonsView, openLesson } from "./lessons/view.js";
import { renderPracticeView } from "./practice/view.js";
import { renderPlcView } from "./plc/view.js";
import { renderGrafcetView } from "./grafcet/view.js";
import { renderIiotView } from "./iiot/view.js";
import { renderExamView } from "./exam/view.js";
import { dispose3d } from "./lessons/scene3d.js";
import { annotate, openGlossary, bindTermPopovers } from "./glossary.js";

localizeContent(CONTENT);

const EXTRA_VIEWS = { grafcet: renderGrafcetView, iiot: renderIiotView, exam: renderExamView };
const LANGS = ["en", "fr", "ar"];
const tx = (en, fr, ar) => ({ en, fr, ar })[lang];

function applyDirection() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

const STORAGE_KEY = "electro3d_lab_state_v2";
const saved = (() => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch { return {}; }
})();

let lang = LANGS.includes(saved.lang) ? saved.lang : "en";
let theme = saved.theme === "light" ? "light" : "dark";
document.documentElement.setAttribute("data-theme", theme);
const SPEED_STEPS = [0.5, 1, 2, 4];
let speedIdx = 1;
let filterLevel = "all";
let searchQuery = "";
let favsOnly = false;
let activeView = "lab";
let isPaused = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
let activeModuleId = MODULES.some((m) => m.id === saved.lastModule) ? saved.lastModule : MODULES[0].id;
const favorites = new Set(Array.isArray(saved.favorites) ? saved.favorites : []);
const completedQuizzes = new Set(Array.isArray(saved.completedQuizzes) ? saved.completedQuizzes : []);

const activeModeByModule = {
  kirchhoff: "kcl",
  series_parallel: "series"
};

const paramState = {};
MODULES.forEach((m) => {
  paramState[m.id] = {};
  m.sliders.forEach((s) => {
    paramState[m.id][s.key] = s.default;
  });
});

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang,
      theme,
      lastModule: activeModuleId,
      favorites: [...favorites],
      completedQuizzes: [...completedQuizzes]
    }));
  } catch {}
}

const el = (id) => document.getElementById(id);

const engine = new Electro3DEngine(el("three-container"), () => {
  el("webgl-fallback").hidden = false;
});
if (isPaused) engine.setPaused(true);

function downloadFile(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getActiveModule() {
  return MODULES.find((m) => m.id === activeModuleId) || MODULES[0];
}

function updateProgressUI() {
  const count = completedQuizzes.size;
  const total = MODULES.length;
  el("progress-text").textContent = `${count} / ${total}`;
  el("progress-fill").style.width = `${(count / total) * 100}%`;
}

const moduleTitles = () => Object.fromEntries(MODULES.map((m) => [m.id, m.title[lang]]));

function showPractice() {
  renderPracticeView(el("view-practice"), lang, {
    modules: MODULES,
    completed: completedQuizzes,
    open: (kind, id) => {
      if (kind === "lesson") { openLesson(id); setView("lessons"); return; }
      activeModuleId = id;
      persist();
      setView("lab");
      renderModuleList();
      renderActiveModule(true);
    }
  });
}

function renderStaticText() {
  setCanvasLang(lang);
  el("skip-link").textContent = { en: "Skip to controls", fr: "Aller aux réglages", ar: "انتقل إلى أدوات التحكم" }[lang];
  const t = UI_TEXT[lang];
  el("ui-subtitle").textContent = t.subtitle;
  el("nav-lab").textContent = t.navLab;
  el("nav-transient").textContent = tx("Transient", "Transitoire", "العابر");
  el("nav-instruments").textContent = tx("Instruments", "Instruments", "الأجهزة");
  applyDirection();
  el("nav-practice").textContent = tx("Practice", "Exercices", "التمارين");
  el("nav-grafcet").textContent = tx("Grafcet", "GRAFCET", "Grafcet");
  el("nav-iiot").textContent = tx("IIoT", "IIoT", "IIoT");
  el("nav-exam").textContent = tx("Exam", "Examen", "الامتحان");
  el("nav-lessons").textContent = tx("Advanced", "Avancé", "متقدم");
  el("ui-explain-title").textContent = tx("Explain this result", "Expliquer ce résultat", "اشرح لي هذه النتيجة");
  el("nav-troubleshoot").textContent = tx("Troubleshoot", "Dépannage", "الأعطال");
  el("nav-tools").textContent = t.navTools;
  el("nav-builder").textContent = tx("Builder", "Circuit", "باني الدوائر");
  el("save-project-btn").textContent = tx("Save", "Enregistrer", "حفظ");
  el("open-project-btn").textContent = tx("Open", "Ouvrir", "فتح");
  el("report-btn").textContent = tx("PDF Report", "Rapport PDF", "تقرير PDF");
  el("filter-all").textContent = t.all;
  el("filter-beginner").textContent = t.beginner;
  el("filter-intermediate").textContent = t.intermediate;
  el("module-search").placeholder = t.searchPlaceholder;
  el("ui-favs").textContent = t.favoritesOnly;
  el("ui-progress-label").textContent = t.progressLabel;
  el("ui-modules-title").textContent = t.modulesTitle;
  el("ui-author").innerHTML = t.author;
  el("ui-orbit-hint").textContent = t.orbitHint;
  el("ui-reset-cam").textContent = t.resetCam;
  el("ui-reset-exp").textContent = t.resetExp;
  el("ui-export").textContent = t.exportCsv;
  el("theme-toggle").textContent = theme === "dark" ? "☀" : "☾";
  el("pause-btn").innerHTML = `${isPaused ? "▶" : "⏸"} <span id="ui-pause">${isPaused ? t.resume : t.pause}</span>`;
  el("tab-controls-btn").textContent = t.tabControls;
  el("tab-learn-btn").textContent = t.tabLearn;
  el("tab-quiz-btn").textContent = t.tabQuiz;
  el("ui-chart-title").textContent = t.chartTitle;
  el("ui-results-title").textContent = t.resultsTitle;
  el("ui-tip-title").textContent = t.tipTitle;
  el("ui-summary-title").textContent = t.summaryTitle;
  el("ui-analogy-title").textContent = t.analogyTitle;
  el("ui-exp-title").textContent = t.experimentTitle;
  el("ui-example-title").textContent = t.exampleTitle;
  el("ui-mistakes-title").textContent = t.mistakesTitle;
  el("ui-model-title").textContent = t.modelTitle;
  el("ui-formulas-title").textContent = t.formulasTitle;
  el("ui-variables-title").textContent = t.variablesTitle;

  el("lang-toggle").innerHTML = LANGS.map((l) => `<span class="${l === lang ? "lang-active" : ""}">${l === "ar" ? "ع" : l.toUpperCase()}</span>`).join(" / ");

  if (activeView === "tools") {
    renderToolsView(el("view-tools"), lang, UI_TEXT[lang]);
  } else if (activeView === "transient") {
    renderTransientView(el("view-transient"), lang);
  } else if (activeView === "instruments") {
    const m = getActiveModule();
    renderInstrumentsView(el("view-instruments"), lang, m, paramState[m.id], m.compute(paramState[m.id], activeModeByModule[m.id] || null));
  } else if (activeView === "plc") {
    renderPlcView(el("view-plc"), lang);
  } else if (EXTRA_VIEWS[activeView]) {
    EXTRA_VIEWS[activeView](el(`view-${activeView}`), lang);
  } else if (activeView === "practice") {
    showPractice();
  } else if (activeView === "lessons") {
    renderLessonsView(el("view-lessons"), lang, moduleTitles());
  } else if (activeView === "builder") {
    renderBuilderView(el("view-builder"), lang);
  } else if (activeView === "troubleshoot") {
    renderTroubleshootingView(el("view-troubleshoot"), lang);
  }
}

function renderModuleList() {
  const list = el("module-list");
  list.innerHTML = "";
  const q = searchQuery.trim().toLowerCase();

  const visible = MODULES.filter((m) => {
    if (filterLevel !== "all" && m.level !== filterLevel) return false;
    if (favsOnly && !favorites.has(m.id)) return false;
    if (q) {
      const hay = `${m.title.en} ${m.title.fr} ${m.title.ar} ${m.formula}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (visible.length === 0) {
    list.innerHTML = `<p style="font-size:12px;color:#64748b;padding:12px 8px;">${tx("No matching modules.", "Aucun module trouvé.", "لا توجد دروس مطابقة.")}</p>`;
    return;
  }

  visible.forEach((m) => {
    const btn = document.createElement("button");
    btn.className = `module-card ${m.id === activeModuleId ? "active" : ""}`;
    const doneMark = completedQuizzes.has(m.id) ? `<span class="done-dot" title="Quiz completed">●</span>` : "";
    const favMark = favorites.has(m.id) ? `<span style="color:#f59e0b;">★</span>` : "";
    btn.innerHTML = `
      <div class="module-card-top">
        <span class="module-num">${m.num} ${doneMark} ${favMark}</span>
        <span class="level-tag ${m.level}">${UI_TEXT[lang][m.level]}</span>
      </div>
      <h3>${m.title[lang]}</h3>
      <div class="module-formula">${m.formula}</div>
    `;
    btn.addEventListener("click", () => {
      activeModuleId = m.id;
      persist();
      renderModuleList();
      renderActiveModule(true);
    });
    list.appendChild(btn);
  });
}

function renderResultsOnly() {
  const m = getActiveModule();
  const mode = activeModeByModule[m.id] || null;
  const computed = m.compute(paramState[m.id], mode);

  el("readout-strip").innerHTML = computed.readouts
    .map(
      (r) => `
      <div class="readout-chip">
        <div class="label">${r.label}</div>
        <div class="value">${r.value}</div>
      </div>`
    )
    .join("");

  el("results-grid").innerHTML = computed.results
    .map((r) => {
      const val = typeof r.value === "object" ? r.value[lang] : r.value;
      return `
      <div class="result-box ${r.tone}">
        <div class="r-label">${r.label[lang]}</div>
        <div class="r-val">${val}</div>
      </div>`;
    })
    .join("");

  el("explain-steps").innerHTML = explain(m.id, paramState[m.id], computed)
    .map(([title, line]) => `<li><span>${title[lang]}</span><code dir="ltr">${line}</code></li>`)
    .join("");
  renderModuleChart(el("live-chart"), m.id, paramState[m.id], computed);
  engine.setLang(lang);
  engine.updateState(computed);
}

function renderActiveModule(reloadScene = false) {
  const m = getActiveModule();
  const mode = activeModeByModule[m.id] || null;

  // HUD
  const badge = el("hud-level");
  badge.textContent = UI_TEXT[lang][m.level].toUpperCase();
  badge.className = `level-badge ${m.level}`;
  el("hud-title").textContent = m.title[lang];
  el("hud-formula").textContent = m.formula;

  const favBtn = el("hud-fav-btn");
  const isFav = favorites.has(m.id);
  favBtn.textContent = isFav ? "★" : "☆";
  favBtn.classList.toggle("active", isFav);

  // Mode toggle
  const modeWrap = el("mode-toggle");
  if (m.modes && m.modes.length > 0) {
    modeWrap.hidden = false;
    modeWrap.innerHTML = "";
    m.modes.forEach((md) => {
      const b = document.createElement("button");
      b.className = `mode-btn ${mode === md.id ? "active" : ""}`;
      b.textContent = md[lang];
      b.addEventListener("click", () => {
        activeModeByModule[m.id] = md.id;
        renderActiveModule(true);
      });
      modeWrap.appendChild(b);
    });
  } else {
    modeWrap.hidden = true;
    modeWrap.innerHTML = "";
  }

  // Simulation presets
  const presetWrap = el("presets-row");
  const modPresets = PRESETS[m.id] || [];
  if (modPresets.length > 0) {
    presetWrap.hidden = false;
    presetWrap.innerHTML = "";
    modPresets.forEach((pr) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "preset-btn";
      b.textContent = pr.label[lang];
      b.addEventListener("click", () => {
        Object.entries(pr.values).forEach(([k, v]) => {
          paramState[m.id][k] = v;
        });
        renderActiveModule(false);
      });
      presetWrap.appendChild(b);
    });
  } else {
    presetWrap.hidden = true;
    presetWrap.innerHTML = "";
  }

  // Sliders
  const slidersWrap = el("sliders-group");
  slidersWrap.innerHTML = "";
  m.sliders.forEach((s) => {
    const val = paramState[m.id][s.key];
    const div = document.createElement("div");
    div.className = "slider-item";
    div.innerHTML = `
      <div class="slider-header">
        <span class="slider-label">${s[lang]}</span>
        <span class="slider-val" id="val-${s.key}">${val} ${s.unit}</span>
      </div>
      <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${val}" aria-label="${s[lang]}" />
    `;
    const input = div.querySelector("input");
    input.addEventListener("input", (e) => {
      const num = parseFloat(e.target.value);
      paramState[m.id][s.key] = num;
      div.querySelector(`#val-${s.key}`).textContent = `${num} ${s.unit}`;
      renderResultsOnly();
    });
    slidersWrap.appendChild(div);
  });

  // Learn tab & tip
  el("tip-text").textContent = m.tip[lang];
  el("learn-summary").innerHTML = annotate(m.summary[lang], lang);
  el("learn-analogy").innerHTML = annotate(m.analogy[lang], lang);
  el("learn-example").textContent = WORKED_EXAMPLES[m.id]?.[lang] || "";
  el("learn-mistakes").textContent = COMMON_MISTAKES[m.id]?.[lang] || "";
  el("learn-model").textContent = MODEL_NOTES[m.id]?.[lang] || "";
  el("learn-experiment").innerHTML = (GUIDED_EXPERIMENTS[m.id]?.[lang] || [])
    .map((step) => `<li>${step}</li>`)
    .join("");
  el("learn-formulas").innerHTML = m.formulas.map((f) => `<div class="formula-row">${f}</div>`).join("");
  el("learn-variables").innerHTML = m.variables
    .map((v) => `<div class="var-row"><span class="var-sym">${v.sym}</span><span>${v[lang]}</span></div>`)
    .join("");

  // Quiz tab (supports multiple questions per module!)
  const quizList = [
    ...(QUIZZES[m.id] ? [QUIZZES[m.id]] : []),
    ...(EXTRA_QUIZZES[m.id] || [])
  ];
  const quizWrap = el("tab-quiz");
  quizWrap.innerHTML = "";
  let correctCount = 0;
  quizList.forEach((quiz, qIdx) => {
    const card = document.createElement("div");
    card.className = "learn-card quiz-card";
    card.innerHTML = `
      <div class="inspector-heading">${UI_TEXT[lang].quizTitle} • ${qIdx + 1} / ${quizList.length}</div>
      <p class="quiz-question">${quiz.q[lang]}</p>
      <div class="quiz-options"></div>
      <div class="quiz-feedback" hidden></div>
    `;
    const optWrap = card.querySelector(".quiz-options");
    const qFeedback = card.querySelector(".quiz-feedback");
    quiz.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt";
      btn.textContent = opt[lang];
      btn.addEventListener("click", () => {
        optWrap.querySelectorAll(".quiz-opt").forEach((b) => {
          b.disabled = true;
          b.classList.remove("correct", "wrong");
        });
        btn.classList.add(opt.ok ? "correct" : "wrong");
        qFeedback.hidden = false;
        qFeedback.textContent = (opt.ok ? "✅ " : "❌ ") + quiz.explain[lang];
        if (opt.ok) {
          correctCount++;
          if (correctCount >= 1) {
            completedQuizzes.add(m.id);
            persist();
            updateProgressUI();
            renderModuleList();
          }
        }
      });
      optWrap.appendChild(btn);
    });
    quizWrap.appendChild(card);
  });

  const computed = m.compute(paramState[m.id], mode);
  if (reloadScene) {
    engine.loadModule(m.id, mode, computed);
    engine.resetCamera();
  }
  renderResultsOnly();
}

function setView(view) {
  activeView = view;
  const isLab = view === "lab";
  el("view-lab").hidden = !isLab;
  el("view-transient").hidden = view !== "transient";
  el("view-instruments").hidden = view !== "instruments";
  el("view-troubleshoot").hidden = view !== "troubleshoot";
  el("view-tools").hidden = view !== "tools";
  el("view-builder").hidden = view !== "builder";
  el("view-lessons").hidden = view !== "lessons";
  el("view-practice").hidden = view !== "practice";
  el("view-plc").hidden = view !== "plc";
  for (const v of Object.keys(EXTRA_VIEWS)) el(`view-${v}`).hidden = view !== v;
  if (view !== "lessons") dispose3d();
  el("level-filter").style.visibility = isLab ? "visible" : "hidden";
  ["lab", "lessons", "practice", "plc", "grafcet", "iiot", "exam", "builder", "transient", "instruments", "troubleshoot", "tools"].forEach((v) => {
    el(`nav-${v}`).classList.toggle("active", view === v);
  });
  if (isLab) {
    requestAnimationFrame(() => {
      engine.resize();
      renderResultsOnly();
    });
  } else if (EXTRA_VIEWS[view]) {
    EXTRA_VIEWS[view](el(`view-${view}`), lang);
  } else if (view === "plc") {
    renderPlcView(el("view-plc"), lang);
  } else if (view === "practice") {
    showPractice();
  } else if (view === "lessons") {
    renderLessonsView(el("view-lessons"), lang, moduleTitles());
  } else if (view === "builder") {
    renderBuilderView(el("view-builder"), lang);
  } else if (view === "transient") {
    renderTransientView(el("view-transient"), lang);
  } else if (view === "instruments") {
    const m = getActiveModule();
    renderInstrumentsView(el("view-instruments"), lang, m, paramState[m.id], m.compute(paramState[m.id], activeModeByModule[m.id] || null));
  } else if (view === "troubleshoot") {
    renderTroubleshootingView(el("view-troubleshoot"), lang);
  } else {
    renderToolsView(el("view-tools"), lang, UI_TEXT[lang]);
  }
}

function togglePause() {
  isPaused = !isPaused;
  engine.setPaused(isPaused);
  const t = UI_TEXT[lang];
  el("pause-btn").innerHTML = `${isPaused ? "▶" : "⏸"} <span id="ui-pause">${isPaused ? t.resume : t.pause}</span>`;
}

function toggleFullscreen() {
  const panel = el("viewport-panel");
  if (!document.fullscreenElement) {
    panel.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

// Event bindings
for (const v of Object.keys(EXTRA_VIEWS)) el(`nav-${v}`).addEventListener("click", () => setView(v));
el("nav-lab").addEventListener("click", () => setView("lab"));
el("nav-transient").addEventListener("click", () => setView("transient"));
el("nav-instruments").addEventListener("click", () => setView("instruments"));
el("nav-troubleshoot").addEventListener("click", () => setView("troubleshoot"));
el("nav-tools").addEventListener("click", () => setView("tools"));
el("nav-lessons").addEventListener("click", () => setView("lessons"));
el("nav-practice").addEventListener("click", () => setView("practice"));
el("nav-plc").addEventListener("click", () => setView("plc"));
el("nav-builder").addEventListener("click", () => setView("builder"));

el("save-project-btn").addEventListener("click", () => {
  const project = buildProject({
    params: paramState,
    modes: activeModeByModule,
    favorites: [...favorites],
    completedQuizzes: [...completedQuizzes],
    lastModule: activeModuleId,
    lang,
    theme,
    circuit: getCircuit()
  });
  downloadFile("electro3d-project.json", JSON.stringify(project, null, 2), "application/json");
});

el("open-project-btn").addEventListener("click", () => el("project-file").click());

el("project-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  let p;
  try {
    if (file.size > 1_000_000) throw new Error("too large");
    p = parseProject(await file.text(), MODULES);
  } catch {
    alert(tx("This file is not a valid Electro3D project.", "Ce fichier n'est pas un projet Electro3D valide.", "هذا الملف ليس مشروع Electro3D صالحاً."));
    return;
  }
  Object.assign(paramState, p.params);
  Object.assign(activeModeByModule, p.modes);
  favorites.clear();
  p.favorites.forEach((id) => favorites.add(id));
  completedQuizzes.clear();
  p.completedQuizzes.forEach((id) => completedQuizzes.add(id));
  ({ lastModule: activeModuleId, lang, theme } = p);
  document.documentElement.setAttribute("data-theme", theme);
  setCircuit(p.circuit);
  persist();
  updateProgressUI();
  renderStaticText();
  renderModuleList();
  renderActiveModule(true);
});

el("report-btn").addEventListener("click", () => {
  const m = getActiveModule();
  const mode = activeModeByModule[m.id] || null;
  const computed = m.compute(paramState[m.id], mode);
  renderModuleChart(el("live-chart"), m.id, paramState[m.id], computed);
  const figures = [engine.snapshot(), el("live-chart").toDataURL("image/png")]
    .filter(Boolean)
    .map((src) => `<img src="${src}" alt="">`);
  const text = (v) => (typeof v === "object" ? v[lang] : v);
  printReport({
    lang,
    title: m.title[lang],
    figures,
    tables: [
      { heading: tx("Parameters", "Paramètres", "المعطيات"), rows: m.sliders.map((s) => [s[lang], `${paramState[m.id][s.key]} ${s.unit}`]) },
      { heading: tx("Results", "Résultats", "النتائج"), rows: computed.results.map((r) => [r.label[lang], text(r.value)]) }
    ],
    notes: MODEL_NOTES[m.id]?.[lang] || ""
  });
});

el("module-search").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderModuleList();
});

el("fav-filter-btn").addEventListener("click", (e) => {
  favsOnly = !favsOnly;
  e.currentTarget.classList.toggle("active", favsOnly);
  e.currentTarget.setAttribute("aria-pressed", String(favsOnly));
  renderModuleList();
});

el("hud-fav-btn").addEventListener("click", () => {
  if (favorites.has(activeModuleId)) favorites.delete(activeModuleId);
  else favorites.add(activeModuleId);
  persist();
  renderModuleList();
  renderActiveModule(false);
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filterLevel = btn.dataset.level;
    renderModuleList();
    renderActiveModule(true);
  });
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    el(`tab-${btn.dataset.tab}`).classList.add("active");
    if (btn.dataset.tab === "controls") {
      requestAnimationFrame(() => renderResultsOnly());
    }
  });
});

el("theme-toggle").addEventListener("click", () => {
  theme = theme === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  el("theme-toggle").textContent = theme === "dark" ? "☀" : "☾";
  persist();
});

el("export-csv-btn").addEventListener("click", () => {
  const m = getActiveModule();
  const mode = activeModeByModule[m.id] || "";
  const computed = m.compute(paramState[m.id], mode || null);
  const rows = [["Parameter/Metric", "Value"]];
  m.sliders.forEach((s) => rows.push([s.en, `${paramState[m.id][s.key]} ${s.unit}`]));
  computed.results.forEach((r) => {
    const val = typeof r.value === "object" ? r.value.en : r.value;
    rows.push([r.label.en, val]);
  });
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  downloadFile(`electro3d-${m.id}.csv`, csv, "text/csv;charset=utf-8;");
});

el("skip-link").addEventListener("click", (e) => {
  e.preventDefault();
  setView("lab");
  el("tab-controls-btn").focus();
});
document.querySelector('[role="tablist"]')?.addEventListener("keydown", (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const tabs = [...e.currentTarget.querySelectorAll('[role="tab"]')];
  const next = tabs[(tabs.indexOf(document.activeElement) + step * (lang === "ar" ? -1 : 1) + tabs.length) % tabs.length];
  next.focus();
  next.click();
});

el("lang-toggle").addEventListener("click", () => {
  lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
  persist();
  renderStaticText();
  renderModuleList();
  renderActiveModule(false);
});

el("reset-exp-btn").addEventListener("click", () => {
  const m = getActiveModule();
  m.sliders.forEach((s) => { paramState[m.id][s.key] = s.default; });
  renderActiveModule(false);
});

el("speed-btn").addEventListener("click", () => {
  speedIdx = (speedIdx + 1) % SPEED_STEPS.length;
  const spd = SPEED_STEPS[speedIdx];
  engine.setSpeed(spd);
  el("speed-btn").textContent = `${spd}×`;
});
el("pause-btn").addEventListener("click", togglePause);
el("reset-cam-btn").addEventListener("click", () => engine.resetCamera());
el("fullscreen-btn").addEventListener("click", toggleFullscreen);

document.addEventListener("fullscreenchange", () => {
  setTimeout(() => engine.resize(), 120);
});

window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || activeView !== "lab") return;
  if (e.code === "Space") { e.preventDefault(); togglePause(); }
  else if (e.key.toLowerCase() === "r") engine.resetCamera();
  else if (e.key.toLowerCase() === "f") toggleFullscreen();
});

el("glossary-btn").addEventListener("click", () => openGlossary(lang));
bindTermPopovers();

// Initial render
updateProgressUI();
renderStaticText();
renderModuleList();
renderActiveModule(true);
