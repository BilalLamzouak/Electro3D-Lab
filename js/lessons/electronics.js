// Level "advanced" (2): transistors, op-amp, filters and logic.
import { t, n, svg, wire, live, res, dot, text, box, ground, lamp } from "./svg.js";
import { bjtSwitch, mosfetSwitch, opamp, rcFilter, GATES, halfAdder } from "./math.js";

const slider = (k, label, min, max, step, def) => ({ k, label, min, max, step, def });
const REGION = {
  cutoff: t("Cut-off: the switch is open", "Bloqué : interrupteur ouvert", "حالة القطع: المفتاح مفتوح"),
  active: t("Active region: amplifying, heats up", "Régime linéaire : amplifie et chauffe", "المنطقة الفعالة: تضخيم وتسخين"),
  saturation: t("Saturation: fully on", "Saturé : fermé", "الإشباع: المفتاح مغلق تماماً"),
  off: t("Off: V_GS below threshold", "Bloqué : V_GS sous le seuil", "مطفأ: V_GS أقل من العتبة"),
  partial: t("Partly on: dissipates a lot", "Partiellement passant : dissipe beaucoup", "توصيل جزئي: تبديد كبير"),
  on: t("On: V_GS well above threshold", "Passant : V_GS bien au-dessus du seuil", "موصل: V_GS أعلى من العتبة بوضوح")
};

const switchDrawing = (on, input, top, symbol) => svg(
  wire([300, 30], [300, 45]) + text(300, 22, top) + lamp(300, 60, on) + text(326, 65, "R_L", "start") + wire([300, 75], [300, 100]) + symbol +
  wire([300, 160], [300, 190]) + ground(300, 190) + res(100, 130, 240, 130, input) + wire([240, 130], [272, 130]) + text(88, 134, "V_in", "end"), 520, 225);

const transistor = `<circle class="c" cx="292" cy="130" r="30"/>` + wire([278, 110], [278, 150]) + wire([278, 122], [300, 100]) + wire([278, 138], [300, 160]) + `<path class="w" d="M298 152l2 8l-9 -1"/>`;
const mosfet = `<circle class="c" cx="292" cy="130" r="30"/>` + wire([276, 112], [276, 148]) + wire([284, 108], [284, 152]) + wire([284, 115], [300, 115], [300, 100]) + wire([284, 145], [300, 145], [300, 160]);

// --- Bode plot of the RC filter (1 Hz to 1 MHz) ----------------------------
const bode = (s) => {
  const x = (f) => 60 + (Math.log10(f) / 6) * 420;
  const y = (db) => 30 + (Math.min(60, -db) / 60) * 160;
  const pts = Array.from({ length: 121 }, (_, i) => 10 ** (i / 20)).map((f) => `${x(f).toFixed(1)},${y(rcFilter(s.kind, s.R * 1000, s.C * 1e-6, f).db).toFixed(1)}`);
  const now = rcFilter(s.kind, s.R * 1000, s.C * 1e-6, 10 ** s.f);
  return svg([0, -20, -40, -60].map((db) => wire([60, y(db)], [64, y(db)]) + text(52, y(db) + 4, `${db} dB`, "end")).join("") +
    ["1", "10", "100", "1k", "10k", "100k", "1M"].map((l, i) => text(60 + i * 70, 208, l)).join("") + wire([60, 30], [60, 190], [480, 190]) +
    `<polyline class="curve" points="${pts.join(" ")}"/><circle class="mark" cx="${x(10 ** s.f)}" cy="${y(now.db)}" r="6"/>` +
    (now.fc >= 1 && now.fc <= 1e6 ? `<line x1="${x(now.fc)}" x2="${x(now.fc)}" y1="30" y2="190" stroke="#f59e0b" stroke-dasharray="4 4"/>` + text(x(now.fc), 22, "f_c") : "") + text(500, 208, "Hz"), 520, 220);
};

const ioNode = (x, y, v, key, label) => `<g${key ? ` data-toggle="${key}"` : ""}><circle class="c${v ? " on" : ""}" cx="${x}" cy="${y}" r="17"/>${text(x, y + 4, String(v))}</g>` + text(x, y - 24, label);

export const ELECTRONICS = [
  {
    id: "bjt_switch", unit: "electronics", requires: ["ohm", "diode_rectifier"],
    title: t("BJT as a switch", "Transistor BJT en commutation", "الترانزستور BJT كمفتاح"),
    intro: t("A small base current controls a much larger collector current. As a switch we want only two states: cut-off or saturation.",
      "Un petit courant de base commande un courant de collecteur bien plus grand. En commutation on veut deux états : bloqué ou saturé.",
      "تيار قاعدة صغير يتحكم في تيار مجمّع أكبر بكثير. وعند استعماله كمفتاح نريد حالتين فقط: القطع أو الإشباع."),
    law: ["I_b = (V_in − 0.7) / R_b", "I_c = β × I_b  (≤ I_c,sat)", "I_c,sat = (V_cc − 0.2) / R_L"],
    controls: [slider("Vin", t("Control V_in (V)", "Commande V_in (V)", "جهد التحكم V_in (V)"), 0, 12, 0.1, 5), slider("Rb", t("R_b (kΩ)", "R_b (kΩ)", "R_b (kΩ)"), 0.5, 100, 0.5, 4.7), slider("beta", t("Gain β", "Gain β", "معامل التكبير β"), 20, 300, 10, 100), slider("Rc", t("Load R_L (Ω)", "Charge R_L (Ω)", "الحمل R_L (Ω)"), 20, 1000, 10, 100), slider("Vcc", t("V_cc (V)", "V_cc (V)", "V_cc (V)"), 5, 24, 1, 12)],
    diagram: (s) => { const r = bjtSwitch(s.Vin, s.Rb * 1000, s.beta, s.Vcc, s.Rc); return switchDrawing(r.region === "saturation", `R_b = ${s.Rb}k`, `+${s.Vcc} V`, transistor); },
    steps: (s) => {
      const r = bjtSwitch(s.Vin, s.Rb * 1000, s.beta, s.Vcc, s.Rc);
      return [
        [t("Base current", "Courant de base", "تيار القاعدة"), `I_b = ${n(r.Ib * 1000, 3)} mA`],
        [t("What the gain could deliver vs what the load allows", "Ce que permet le gain face à la charge", "ما يسمح به التكبير مقابل ما يسمح به الحمل"), `β·I_b = ${n(s.beta * r.Ib * 1000, 1)} mA ;  I_c,sat = ${n(r.IcSat * 1000, 1)} mA`],
        [REGION[r.region], `I_c = ${n(r.Ic * 1000, 1)} mA ;  V_CE = ${n(r.Vce)} V ;  P = ${n(r.Pq * 1000, 0)} mW`]
      ];
    },
    mistake: t("Choosing R_b so that β·I_b barely equals I_c,sat. Keep a margin of 2 to 10 times to guarantee saturation.", "Dimensionner R_b trop juste : prévoir une marge de 2 à 10 sur β·I_b.", "اختيار R_b بحيث يساوي β·I_b تيار الإشباع بالضبط. اترك هامشاً من 2 إلى 10 أضعاف لضمان الإشباع."),
    quiz: {
      q: t("A transistor used as a switch wastes the most power when it is:", "En commutation, le transistor chauffe le plus quand il est :", "يبدد الترانزستور المستعمل كمفتاح أكبر قدرة عندما يكون:"),
      options: [t("Cut off", "Bloqué", "في حالة القطع"), t("In the active region", "En régime linéaire", "في المنطقة الفعالة"), t("Saturated", "Saturé", "مشبعاً")], answer: 1,
      explain: t("There both V_CE and I_c are significant.", "V_CE et I_c y sont tous deux importants.", "لأن V_CE و I_c كلاهما كبيران فيها.")
    }
  },
  {
    id: "mosfet_switch", unit: "electronics", requires: ["bjt_switch"],
    title: t("MOSFET as a switch", "MOSFET en commutation", "الموسفت MOSFET كمفتاح"),
    intro: t("A MOSFET is driven by voltage, not current. Once V_GS is well above the threshold it behaves like a tiny resistance R_DS(on).",
      "Un MOSFET se commande en tension. Bien au-delà du seuil, il se comporte comme une petite résistance R_DS(on).",
      "يُقاد الموسفت بالجهد لا بالتيار. وعندما يتجاوز V_GS العتبة بوضوح يتصرف كمقاومة صغيرة جداً R_DS(on)."),
    law: ["V_GS ≤ V_th → off", "V_GS ≫ V_th → R = R_DS(on)", "P = I_D² × R_DS(on)"],
    controls: [slider("Vgs", t("Gate V_GS (V)", "Grille V_GS (V)", "جهد البوابة V_GS (V)"), 0, 12, 0.1, 3.3), slider("Vth", t("Threshold V_th (V)", "Seuil V_th (V)", "جهد العتبة V_th (V)"), 1, 5, 0.1, 2.5), slider("Rds", t("R_DS(on) (mΩ)", "R_DS(on) (mΩ)", "R_DS(on) (mΩ)"), 5, 500, 5, 50), slider("RL", t("Load R_L (Ω)", "Charge R_L (Ω)", "الحمل R_L (Ω)"), 2, 100, 1, 6), slider("Vdd", t("V_DD (V)", "V_DD (V)", "V_DD (V)"), 5, 48, 1, 12)],
    diagram: (s) => { const r = mosfetSwitch(s.Vgs, s.Vth, s.Rds / 1000, s.Vdd, s.RL); return switchDrawing(r.region === "on", "R_g", `+${s.Vdd} V`, mosfet); },
    steps: (s) => {
      const r = mosfetSwitch(s.Vgs, s.Vth, s.Rds / 1000, s.Vdd, s.RL);
      return [
        [REGION[r.region], `V_GS = ${s.Vgs} V ;  V_th = ${s.Vth} V`],
        [t("Drain current (simplified model)", "Courant de drain (modèle simplifié)", "تيار المصرف (نموذج مبسط)"), `I_D = ${n(r.Id, 3)} A ;  V_DS = ${n(r.Vds)} V`],
        [t("Heat in the transistor", "Échauffement", "القدرة المبددة في الترانزستور"), `P = ${n(r.Pq, 3)} W`]
      ];
    },
    mistake: t("Driving a standard MOSFET from 3.3 V because V_th is 2.5 V. V_th is where it barely starts; choose a logic-level part.", "Commander un MOSFET standard en 3,3 V : V_th n'est que le début de conduction. Choisir un « logic level ».", "قيادة موسفت عادي بـ 3.3 V لأن V_th يساوي 2.5 V. العتبة هي بداية التوصيل فقط، فاختر نوع logic-level."),
    quiz: {
      q: t("The gate of a MOSFET in steady state draws:", "En régime établi, la grille d'un MOSFET consomme :", "في الحالة المستقرة تسحب بوابة الموسفت:"),
      options: [t("Almost no current", "Presque aucun courant", "تياراً يكاد ينعدم"), t("I_D / β", "I_D / β", "I_D / β"), t("The load current", "Le courant de charge", "تيار الحمل")], answer: 0,
      explain: t("The gate is insulated; current flows only while charging it.", "La grille est isolée.", "البوابة معزولة، ولا يمر تيار إلا أثناء شحنها.")
    }
  },
  {
    id: "opamp", unit: "electronics", requires: ["voltage_divider"],
    title: t("Operational amplifier", "Amplificateur opérationnel", "مضخم العمليات"),
    intro: t("With negative feedback an ideal op-amp keeps its two inputs at the same voltage and draws no input current. The output can never exceed its supply.",
      "Avec contre-réaction, l'AOP idéal maintient ses deux entrées au même potentiel sans courant d'entrée. La sortie ne dépasse pas l'alimentation.",
      "مع التغذية العكسية السالبة يجعل المضخم المثالي دخليه بالجهد نفسه دون أن يسحب تياراً، ولا يتجاوز خرجه جهد التغذية."),
    law: ["Inverting: V_out = −(R₂/R₁)·V_in", "Non-inverting: V_out = (1 + R₂/R₁)·V_in", "Comparator: V_out = ±V_sat"],
    controls: [{ k: "kind", label: t("Circuit", "Montage", "نوع التركيب"), def: "inverting", options: [["inverting", t("Inverting", "Inverseur", "عاكس")], ["noninverting", t("Non-inverting", "Non inverseur", "غير عاكس")], ["comparator", t("Comparator", "Comparateur", "مقارن")]] },
      slider("Vin", t("V_in (V)", "V_in (V)", "V_in (V)"), -5, 5, 0.1, 1), slider("R1", t("R₁ (kΩ)", "R₁ (kΩ)", "R₁ (kΩ)"), 1, 100, 1, 10), slider("R2", t("R₂ (kΩ)", "R₂ (kΩ)", "R₂ (kΩ)"), 1, 200, 1, 47), slider("Vsat", t("Supply ±V (V)", "Alimentation ±V (V)", "التغذية ±V (V)"), 5, 15, 1, 12)],
    diagram: (s) => {
      const r = opamp(s.kind, s.Vin, s.R1, s.R2, s.Vsat);
      const inv = s.kind === "inverting";
      let body = `<path class="c" d="M260 60v120l110 -60z"/>` + text(272, 95, "−", "start") + text(272, 156, "+", "start") + wire([370, 120], [460, 120]) + text(466, 124, `${n(r.Vout)} V`, "start") + dot(410, 120);
      if (s.kind === "comparator") body += wire([120, 150], [260, 150]) + text(112, 154, `V_in ${s.Vin}`, "end") + wire([200, 90], [260, 90]) + ground(200, 90);
      else {
        body += res(120, 90, 220, 90, `R₁ ${s.R1}k`) + wire([220, 90], [260, 90]) + dot(235, 90) + wire([235, 90], [235, 35]) + res(235, 35, 410, 35, `R₂ ${s.R2}k`) + wire([410, 35], [410, 120]);
        body += inv ? text(112, 94, `V_in ${s.Vin}`, "end") + wire([230, 150], [260, 150]) + ground(230, 150) : ground(120, 90) + wire([120, 150], [260, 150]) + text(112, 154, `V_in ${s.Vin}`, "end");
      }
      return svg(body, 540, 200);
    },
    steps: (s) => {
      const r = opamp(s.kind, s.Vin, s.R1, s.R2, s.Vsat);
      const formula = s.kind === "inverting" ? `A = −${s.R2}/${s.R1} = ${n(r.gain)}` : s.kind === "noninverting" ? `A = 1 + ${s.R2}/${s.R1} = ${n(r.gain)}` : `V_in ${s.Vin > 0 ? ">" : "≤"} 0 V`;
      return [
        [t("Gain or decision", "Gain ou décision", "التكبير أو القرار"), formula],
        [t("Output, limited by the supply", "Sortie, limitée par l'alimentation", "الخرج، محدوداً بجهد التغذية"), `V_out = ${n(r.Vout)} V`],
        [r.clipped ? t("Clipped: the ideal value is beyond the supply", "Écrêtage : valeur idéale au-delà de l'alimentation", "تشويه بالقص: القيمة المثالية تتجاوز التغذية") : t("Within range", "Dans la plage", "ضمن المجال"), r.clipped ? `|A × V_in| = ${n(Math.abs(r.gain * s.Vin))} V > ${s.Vsat} V` : `|V_out| ≤ ${s.Vsat} V`]
      ];
    },
    mistake: t("Applying the 'equal inputs' rule to a comparator. It only holds with negative feedback and an output that is not saturated.", "Appliquer V+ = V− à un comparateur : valable seulement avec contre-réaction et sans saturation.", "تطبيق قاعدة تساوي الدخلين على المقارن. لا تصح إلا مع تغذية عكسية سالبة وخرج غير مشبع."),
    quiz: {
      q: t("R₁ = 10 kΩ, R₂ = 40 kΩ, non-inverting. The gain is:", "R₁ = 10 kΩ, R₂ = 40 kΩ, non inverseur. Gain :", "R₁ = 10 kΩ و R₂ = 40 kΩ، تركيب غير عاكس. التكبير:"),
      options: [t("4", "4", "4"), t("−4", "−4", "−4"), t("5", "5", "5")], answer: 2,
      explain: t("1 + 40/10 = 5.", "1 + 40/10 = 5.", "1 + 40/10 = 5.")
    }
  },
  {
    id: "rc_filter", unit: "electronics", requires: ["capacitor_rc", "rlc_series"],
    title: t("RC filters and Bode plot", "Filtres RC et diagramme de Bode", "مرشحات RC ومخطط بود"),
    intro: t("A resistor and a capacitor favour some frequencies over others. Take the output across C for a low-pass, across R for a high-pass.",
      "Une résistance et un condensateur favorisent certaines fréquences. Sortie sur C : passe-bas ; sur R : passe-haut.",
      "مقاومة ومكثف يفضّلان ترددات على أخرى: الخرج على المكثف يعطي مرشح تمرير منخفض، وعلى المقاومة مرشح تمرير عالٍ."),
    law: ["f_c = 1 / (2πRC)", "|H(f_c)| = 0.707  (−3 dB)", "slope = ∓20 dB / decade"],
    controls: [{ k: "kind", label: t("Filter", "Filtre", "نوع المرشح"), def: "low", options: [["low", t("Low-pass", "Passe-bas", "تمرير منخفض")], ["high", t("High-pass", "Passe-haut", "تمرير عالٍ")]] },
      slider("R", t("R (kΩ)", "R (kΩ)", "R (kΩ)"), 0.1, 100, 0.1, 1.6), slider("C", t("C (µF)", "C (µF)", "C (µF)"), 0.001, 10, 0.001, 0.1), slider("f", t("Test frequency 10^x (Hz)", "Fréquence d'essai 10^x (Hz)", "تردد الاختبار 10^x (Hz)"), 0, 6, 0.05, 3)],
    diagram: bode,
    steps: (s) => {
      const f = 10 ** s.f;
      const r = rcFilter(s.kind, s.R * 1000, s.C * 1e-6, f);
      return [
        [t("Cut-off frequency", "Fréquence de coupure", "تردد القطع"), `f_c = 1/(2π × ${s.R}k × ${s.C}µF) = ${n(r.fc, 1)} Hz`],
        [t("Response at the test frequency", "Réponse à la fréquence d'essai", "الاستجابة عند تردد الاختبار"), `f = ${n(f, 0)} Hz ;  |H| = ${n(r.mag, 3)} = ${n(r.db, 1)} dB`],
        [t("Phase shift", "Déphasage", "إزاحة الطور"), `φ = ${n(r.phase, 1)}°`]
      ];
    },
    mistake: t("Thinking everything above f_c is removed. The filter attenuates gradually: 20 dB per decade.", "Croire que tout est coupé au-delà de f_c : l'atténuation est progressive.", "الظن أن كل ما فوق f_c يُحذف. المرشح يُضعف تدريجياً: 20 dB لكل عشرية."),
    quiz: {
      q: t("At f = f_c the output amplitude is about:", "À f = f_c, l'amplitude de sortie vaut environ :", "عند f = f_c تكون سعة الخرج تقريباً:"),
      options: [t("50 %", "50 %", "50 %"), t("70.7 %", "70,7 %", "70.7 %"), t("0 %", "0 %", "0 %")], answer: 1,
      explain: t("1/√2 = 0.707, that is −3 dB.", "1/√2, soit −3 dB.", "1/√2 = 0.707 أي −3 dB.")
    }
  },
  {
    id: "logic_gates", unit: "electronics", requires: ["ohm"],
    title: t("Logic gates and adder", "Portes logiques et additionneur", "البوابات المنطقية والجامع"),
    intro: t("Digital circuits work with two levels, 0 and 1. Tap the inputs A and B and watch the output; two gates together already add binary numbers.",
      "Les circuits numériques n'ont que deux niveaux, 0 et 1. Touchez les entrées A et B ; deux portes suffisent pour additionner.",
      "الدوائر الرقمية تعمل بمستويين فقط: 0 و 1. المس الدخلين A و B وراقب الخرج، وببوابتين يمكنك جمع عددين ثنائيين."),
    law: ["AND: Y = A·B", "OR: Y = A + B", "NAND: Y = ¬(A·B)", "XOR: Y = A ⊕ B", "Half adder: S = A ⊕ B, C = A·B"],
    controls: [{ k: "gate", label: t("Gate", "Porte", "البوابة"), def: "AND", options: [...Object.keys(GATES), "ADDER"].map((g) => [g, g === "ADDER" ? t("Half adder", "Demi-additionneur", "نصف جامع") : t(g, g, g)]) }],
    diagram: (s) => {
      s.a ??= 0; s.b ??= 0;
      const not = s.gate === "NOT";
      const inputs = ioNode(90, not ? 110 : 65, s.a, "a", "A") + (not ? "" : ioNode(90, 165, s.b, "b", "B"));
      if (s.gate === "ADDER") {
        const h = halfAdder(s.a, s.b);
        return svg(inputs + live(s.a, [107, 65], [230, 65]) + live(s.b, [107, 165], [160, 165], [160, 90], [230, 90]) + live(s.a, [190, 65], [190, 140], [230, 140]) + live(s.b, [160, 165], [230, 165]) +
          box(230, 45, 80, 60) + text(270, 80, "XOR") + box(230, 125, 80, 60) + text(270, 160, "AND") + live(h.sum, [310, 75], [403, 75]) + live(h.carry, [310, 155], [403, 155]) + ioNode(420, 75, h.sum, "", "S") + ioNode(420, 155, h.carry, "", "C"), 520, 215);
      }
      const y = GATES[s.gate](s.a, s.b);
      return svg(inputs + (not ? live(s.a, [107, 110], [220, 110]) : live(s.a, [107, 65], [180, 65], [180, 90], [220, 90]) + live(s.b, [107, 165], [180, 165], [180, 130], [220, 130])) +
        box(220, 70, 90, 80) + text(265, 115, s.gate) + live(y, [310, 110], [403, 110]) + ioNode(420, 110, y, "", "Y"), 520, 215);
    },
    steps: (s) => {
      const gate = s.gate;
      const rows = gate === "NOT" ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      const out = ([a, b]) => (gate === "ADDER" ? `${a ^ b}</td><td>${a & b}` : GATES[gate](a, b));
      const head = gate === "NOT" ? "<th>A</th><th>Y</th>" : gate === "ADDER" ? "<th>A</th><th>B</th><th>S</th><th>C</th>" : "<th>A</th><th>B</th><th>Y</th>";
      const table = `<table class="ls-table" dir="ltr"><tr>${head}</tr>${rows.map((r) => `<tr class="${r[0] === (s.a ?? 0) && (r.length < 2 || r[1] === (s.b ?? 0)) ? "now" : ""}">${r.map((v) => `<td>${v}</td>`).join("")}<td>${out(r)}</td></tr>`).join("")}</table>`;
      return [[t("Truth table (the highlighted row is the current input)", "Table de vérité (ligne active en surbrillance)", "جدول الحقيقة (السطر المميز هو الدخل الحالي)"), table]];
    },
    mistake: t("Confusing OR with XOR: OR is 1 when both inputs are 1, XOR is 0.", "Confondre OU et OU exclusif : avec 1 et 1, OU donne 1, XOR donne 0.", "الخلط بين OR و XOR: عند دخلين 1 و 1 يعطي OR القيمة 1 بينما يعطي XOR القيمة 0."),
    quiz: {
      q: t("Which gate alone can build all the others?", "Quelle porte permet à elle seule de construire toutes les autres ?", "أي بوابة تكفي وحدها لبناء كل البوابات الأخرى؟"),
      options: [t("AND", "ET", "AND"), t("NAND", "NON-ET", "NAND"), t("XOR", "OU exclusif", "XOR")], answer: 1,
      explain: t("NAND (like NOR) is universal.", "NAND (comme NOR) est universelle.", "بوابة NAND (ومثلها NOR) بوابة شاملة.")
    }
  }
];
