// PLC ladder view: run a program, press the inputs and edit the rungs.
import { scan, newState } from "./engine.js";
import { PROGRAMS, VARS, OUT_VARS, restValue } from "./programs.js";
import { newPlant, stepPlant, sensors } from "../plant/models.js";
import { mountPlant } from "../plant/view.js";

const UI = {
  en: { h: "PLC Ladder Simulator", sub: "Press the inputs and watch power flow (green). Edit any contact or output; the program keeps scanning every 0.1 s.", prog: "Program", inputs: "Inputs", outputs: "Outputs", edit: "Edit program", rung: "Rung", addRung: "+ Rung", addBranch: "+ Parallel branch", addContact: "+ Contact", del: "Delete", reload: "Restore program", invert: "Toggle NO / NC", preset: "Preset", safety: "Teaching simulator only. Real machines need a hard-wired emergency stop and protection devices.", types: { coil: "Coil ( )", set: "Set (S)", reset: "Reset (R)", ton: "Timer TON", ctu: "Counter CTU" } },
  fr: { h: "Simulateur d'automate (Ladder)", sub: "Actionnez les entrées et suivez le courant (vert). Modifiez contacts et sorties ; le cycle tourne toutes les 0,1 s.", prog: "Programme", inputs: "Entrées", outputs: "Sorties", edit: "Modifier", rung: "Réseau", addRung: "+ Réseau", addBranch: "+ Branche parallèle", addContact: "+ Contact", del: "Supprimer", reload: "Restaurer", invert: "NO / NF", preset: "Consigne", safety: "Simulateur pédagogique. Une machine réelle exige un arrêt d'urgence câblé et des protections.", types: { coil: "Bobine ( )", set: "Set (S)", reset: "Reset (R)", ton: "Tempo TON", ctu: "Compteur CTU" } },
  ar: { h: "محاكي PLC بلغة Ladder", sub: "اضغط المداخل وراقب مرور الإشارة (بالأخضر). يمكنك تعديل أي تماس أو مخرج، والبرنامج يُمسح كل 0.1 s.", prog: "البرنامج", inputs: "المداخل", outputs: "المخارج", edit: "تعديل البرنامج", rung: "السطر", addRung: "+ سطر", addBranch: "+ فرع موازٍ", addContact: "+ تماس", del: "حذف", reload: "استرجاع البرنامج", invert: "تبديل NO / NC", preset: "القيمة المضبوطة", safety: "محاكي تعليمي فقط. الآلات الحقيقية تحتاج زر طوارئ موصولاً سلكياً وعناصر حماية.", types: { coil: "ملف ( )", set: "تثبيت (S)", reset: "تصفير (R)", ton: "مؤقت TON", ctu: "عداد CTU" } }
};

const copy = (x) => JSON.parse(JSON.stringify(x));
let key = "seal_in";
let rungs = copy(PROGRAMS[key].rungs);
let state = newState();
let inputs = {};
let editing = false;
let timer = null;
let plant = null;

const resetRun = () => {
  state = newState();
  plant = PROGRAMS[key].plant ? newPlant(PROGRAMS[key].plant) : null;
  inputs = Object.fromEntries(Object.entries(PROGRAMS[key].inputs).map(([v, i]) => [v, restValue(i)]));
};
resetRun();

export function renderPlcView(container, lang) {
  const ui = UI[lang];
  const program = PROGRAMS[key];
  const options = (list, value) => list.map((v) => `<option${v === value ? " selected" : ""}>${v}</option>`).join("");

  const contact = (c, r, b, k) => editing
    ? `<span class="ld-contact" data-c="${r}.${b}.${k}"><select data-var="${r}.${b}.${k}">${options(VARS, c.v)}</select><button type="button" data-inv="${r}.${b}.${k}" title="${ui.invert}">${c.nc ? "┤/├" : "┤ ├"}</button><button type="button" data-delc="${r}.${b}.${k}" title="${ui.del}">✕</button></span>`
    : `<span class="ld-contact" data-c="${r}.${b}.${k}"><small>${c.v}</small><b>${c.nc ? "┤/├" : "┤ ├"}</b></span>`;

  const coil = (rung, r) => {
    const { type, v, preset } = rung.out;
    const timed = type === "ton" || type === "ctu";
    if (editing) return `<span class="ld-coil" data-o="${r}"><select data-type="${r}">${Object.entries(ui.types).map(([id, l]) => `<option value="${id}"${id === type ? " selected" : ""}>${l}</option>`).join("")}</select><select data-out="${r}">${options(OUT_VARS[type], v)}</select>${timed ? `<input data-preset="${r}" type="number" min="${type === "ton" ? 0.1 : 1}" step="${type === "ton" ? 0.1 : 1}" value="${preset}" aria-label="${ui.preset}">` : ""}</span>`;
    const mark = { coil: "( )", set: "(S)", reset: "(R)", ton: "TON", ctu: "CTU" }[type];
    return `<span class="ld-coil" data-o="${r}"><small>${v}</small><b>${mark}</b>${timed ? `<small class="ld-acc" data-acc="${r}"></small>` : ""}</span>`;
  };

  container.innerHTML = `
    <div class="tools-shell">
      <div class="tools-header"><h2>${ui.h}</h2><p>${ui.sub}</p></div>
      <div class="ld-bar">
        <label>${ui.prog} <select id="ld-program">${Object.entries(PROGRAMS).map(([id, p]) => `<option value="${id}"${id === key ? " selected" : ""}>${p.title[lang]}</option>`).join("")}</select></label>
        <button type="button" class="ghost-btn${editing ? " active" : ""}" id="ld-edit">✎ ${ui.edit}</button>
        <button type="button" class="ghost-btn" id="ld-reload">↺ ${ui.reload}</button>
      </div>
      <section class="tool-card"><p>${program.note[lang]}</p></section>
      ${program.plant ? `<section class="tool-card pl-card"></section>` : ""}
      <div class="ld-io">
        <section class="tool-card"><h3>${ui.inputs}</h3>${Object.entries(program.inputs).map(([v, i]) => `<button type="button" class="ld-input ${i.kind}" data-in="${v}" aria-pressed="false"><bdi dir="ltr">${v}</bdi> ${i.label[lang]}</button>`).join("")}</section>
        <section class="tool-card"><h3>${ui.outputs}</h3>${Object.entries(program.outputs).map(([v, label]) => `<div class="ld-output" data-q="${v}"><i></i><bdi dir="ltr">${v}</bdi> ${label[lang]}</div>`).join("")}</section>
      </div>
      <section class="tool-card ld-ladder" dir="ltr">
        ${rungs.map((rung, r) => `
          <div class="ld-rung">
            <div class="ld-num">${r + 1}${editing ? `<button type="button" data-delr="${r}" title="${ui.del}">✕</button>` : ""}</div>
            <div class="ld-branches">${rung.branches.map((b, bi) => `<div class="ld-branch" data-b="${r}.${bi}">${b.map((c, k) => contact(c, r, bi, k)).join("")}${editing ? `<button type="button" class="ld-add" data-addc="${r}.${bi}">${ui.addContact}</button>` : ""}<span class="ld-line"></span></div>`).join("")}${editing ? `<button type="button" class="ld-add" data-addb="${r}">${ui.addBranch}</button>` : ""}</div>
            ${coil(rung, r)}
          </div>`).join("")}
        ${editing ? `<button type="button" class="ghost-btn" id="ld-addr">${ui.addRung}</button>` : ""}
      </section>
      <p class="cb-note">⚠ ${ui.safety}</p>
    </div>`;

  const $ = (s) => container.querySelector(s);
  const all = (s, f) => container.querySelectorAll(s).forEach(f);
  const path = (s) => s.split(".").map(Number);
  const redraw = () => renderPlcView(container, lang);

  // Only classes and counters change while running, so buttons stay pressable
  const paint = (flow) => {
    flow.forEach((f, r) => {
      f.branches.forEach((on, b) => $(`[data-b="${r}.${b}"]`)?.classList.toggle("on", on));
      $(`[data-o="${r}"]`)?.classList.toggle("on", f.power);
      const acc = $(`[data-acc="${r}"]`);
      const { type, v, preset } = rungs[r].out;
      if (acc) acc.textContent = type === "ton" ? `${(state.timers[v]?.acc || 0).toFixed(1)} / ${preset} s` : `${state.counters[v]?.count || 0} / ${preset}`;
    });
    all("[data-c]", (el) => {
      const [r, b, k] = path(el.dataset.c);
      const c = rungs[r].branches[b][k];
      el.classList.toggle("on", Boolean(state.bits[c.v]) !== c.nc);
    });
    all("[data-q]", (el) => el.classList.toggle("on", Boolean(state.bits[el.dataset.q])));
    all("[data-in]", (el) => {
      const pressed = inputs[el.dataset.in] !== restValue(program.inputs[el.dataset.in]);
      el.classList.toggle("on", pressed);
      el.setAttribute("aria-pressed", String(pressed));
    });
  };
  let drawPlant = null;
  const step = (dt) => {
    // sensors are read, the program runs, then the process moves with the new outputs
    const read = plant ? { ...inputs, ...sensors(plant) } : inputs;
    paint(scan(rungs, state, read, dt));
    if (plant) { stepPlant(plant, state.bits, dt); drawPlant(state.bits); }
  };
  if (plant) drawPlant = mountPlant($(".pl-card"), plant, lang, () => step(0));

  all("[data-in]", (el) => {
    const v = el.dataset.in;
    const input = program.inputs[v];
    if (input.kind === "switch") {
      el.addEventListener("click", () => { inputs[v] ^= 1; step(0); });
      return;
    }
    // Removing a focused button fires blur: ignore events left over from a program that was replaced
    const mine = inputs;
    const set = (down) => {
      if (inputs !== mine) return;
      const value = down ? 1 - restValue(input) : restValue(input);
      if (inputs[v] === value) return;
      inputs[v] = value;
      step(0);
    };
    el.addEventListener("pointerdown", (e) => { el.setPointerCapture?.(e.pointerId); set(true); });
    ["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach((n) => el.addEventListener(n, () => set(false)));
    el.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(true); } });
    el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") set(false); });
  });

  const edit = (change) => { change(); redraw(); };
  $("#ld-program").addEventListener("change", (e) => edit(() => { key = e.target.value; rungs = copy(PROGRAMS[key].rungs); resetRun(); }));
  $("#ld-edit").addEventListener("click", () => edit(() => { editing = !editing; }));
  $("#ld-reload").addEventListener("click", () => edit(() => { rungs = copy(PROGRAMS[key].rungs); resetRun(); }));
  $("#ld-addr")?.addEventListener("click", () => edit(() => rungs.push({ branches: [[{ v: "I0.0", nc: false }]], out: { type: "coil", v: "M0.0" } })));
  all("[data-var]", (el) => el.addEventListener("change", () => edit(() => { const [r, b, k] = path(el.dataset.var); rungs[r].branches[b][k].v = el.value; })));
  all("[data-inv]", (el) => el.addEventListener("click", () => edit(() => { const [r, b, k] = path(el.dataset.inv); rungs[r].branches[b][k].nc = !rungs[r].branches[b][k].nc; })));
  all("[data-delc]", (el) => el.addEventListener("click", () => edit(() => {
    const [r, b, k] = path(el.dataset.delc);
    rungs[r].branches[b].splice(k, 1);
    // an empty branch would be a permanent short, so it goes away with its last contact
    if (!rungs[r].branches[b].length) rungs[r].branches.splice(b, 1);
    if (!rungs[r].branches.length) rungs.splice(r, 1);
  })));
  all("[data-addc]", (el) => el.addEventListener("click", () => edit(() => { const [r, b] = path(el.dataset.addc); rungs[r].branches[b].push({ v: "I0.0", nc: false }); })));
  all("[data-addb]", (el) => el.addEventListener("click", () => edit(() => rungs[el.dataset.addb].branches.push([{ v: "I0.0", nc: false }]))));
  all("[data-delr]", (el) => el.addEventListener("click", () => edit(() => rungs.splice(Number(el.dataset.delr), 1))));
  all("[data-type]", (el) => el.addEventListener("change", () => edit(() => {
    const out = rungs[el.dataset.type].out;
    out.type = el.value;
    if (!OUT_VARS[out.type].includes(out.v)) out.v = OUT_VARS[out.type][0];
    out.preset = out.type === "ton" ? 2 : out.type === "ctu" ? 3 : undefined;
  })));
  all("[data-out]", (el) => el.addEventListener("change", () => edit(() => { rungs[el.dataset.out].out.v = el.value; })));
  all("[data-preset]", (el) => el.addEventListener("change", () => edit(() => {
    const out = rungs[el.dataset.preset].out;
    const x = Number(el.value);
    if (x > 0) out.preset = out.type === "ctu" ? Math.max(1, Math.round(x)) : Math.min(3600, x);
  })));

  step(0);
  clearInterval(timer);
  timer = setInterval(() => {
    // stop as soon as the view is hidden or replaced
    if (container.hidden || !container.isConnected) { clearInterval(timer); return; }
    step(0.1);
  }, 100);
}
