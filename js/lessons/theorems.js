// Level "advanced" (1): network theorems.
import { t, n, svg, wire, res, source, dot, text } from "./svg.js";
import { thevenin, superposition, powerTransfer, deltaToStar, par } from "./math.js";

const slider = (k, label, min, max, step, def) => ({ k, label, min, max, step, def });
const Vs = (def = 24) => slider("V", t("Source V (V)", "Source V (V)", "جهد المنبع V (V)"), 1, 48, 1, def);
const R = (k, name, def, max = 100) => slider(k, t(`${name} (Ω)`, `${name} (Ω)`, `${name} (Ω)`), 1, max, 1, def);

const divider = (s, load) => source(70, 40, 200, `${s.V} V`) + res(70, 40, 230, 40, `R₁ = ${s.R1} Ω`) + res(230, 40, 230, 200, `R₂ = ${s.R2} Ω`) +
  wire([230, 40], [400, 40]) + wire([70, 200], [400, 200]) + res(400, 40, 400, 200, load) + dot(230, 40) + dot(230, 200) + text(340, 28, "A") + text(340, 220, "B");

export const THEOREMS = [
  {
    id: "thevenin", unit: "theorems", requires: ["series_parallel", "voltage_divider"],
    title: t("Thévenin's theorem", "Théorème de Thévenin", "نظرية ثيفنان"),
    intro: t("Any linear circuit seen from two terminals behaves like one voltage source V_th in series with one resistance R_th. Find it once, then any load is a one-line calculation.",
      "Tout circuit linéaire vu de deux bornes équivaut à une source V_th en série avec une résistance R_th. On la calcule une fois, puis chaque charge se calcule en une ligne.",
      "أي دائرة خطية منظورة من طرفين تكافئ منبع جهد واحداً V_th على التوالي مع مقاومة واحدة R_th. تحسبه مرة واحدة، ثم يصبح حساب أي حمل سطراً واحداً."),
    law: ["V_th = V_open-circuit (A–B)", "R_th = R_AB  (V → short circuit)", "I_L = V_th / (R_th + R_L)"],
    controls: [Vs(), R("R1", "R₁", 20), R("R2", "R₂", 30), R("RL", "R_L", 12)],
    diagram: (s) => svg(divider(s, `R_L = ${s.RL} Ω`)),
    steps: (s) => {
      const r = thevenin(s.V, s.R1, s.R2, s.RL);
      return [
        [t("1. Remove the load: open-circuit voltage", "1. Retirer la charge : tension à vide", "1. انزع الحمل: جهد الدائرة المفتوحة"), `V_th = ${s.V} × ${s.R2} / (${s.R1} + ${s.R2}) = ${n(r.Vth)} V`],
        [t("2. Replace the source by a wire: resistance seen from A–B", "2. Remplacer la source par un fil : résistance vue de A–B", "2. استبدل المنبع بسلك: المقاومة المنظورة من A–B"), `R_th = R₁ ∥ R₂ = ${n(r.Rth)} Ω`],
        [t("3. Reconnect the load", "3. Rebrancher la charge", "3. أعد وصل الحمل"), `I_L = ${n(r.Vth)} / (${n(r.Rth)} + ${s.RL}) = ${n(r.IL, 3)} A ;  V_L = ${n(r.VL)} V`]
      ];
    },
    mistake: t("Forgetting to switch off the sources when computing R_th (a voltage source becomes a wire, a current source becomes open).",
      "Oublier d'éteindre les sources pour calculer R_th (source de tension → fil, source de courant → circuit ouvert).",
      "نسيان إطفاء المنابع عند حساب R_th (منبع الجهد يصبح سلكاً، ومنبع التيار يصبح دائرة مفتوحة)."),
    quiz: {
      q: t("To compute R_th, an ideal voltage source is replaced by:", "Pour calculer R_th, une source de tension idéale est remplacée par :", "لحساب R_th يُستبدل منبع الجهد المثالي بـ:"),
      options: [t("A wire", "Un fil", "سلك"), t("An open circuit", "Un circuit ouvert", "دائرة مفتوحة"), t("The load", "La charge", "الحمل")], answer: 0,
      explain: t("An ideal voltage source has zero internal resistance.", "Une source de tension idéale a une résistance interne nulle.", "منبع الجهد المثالي مقاومته الداخلية منعدمة.")
    }
  },
  {
    id: "norton", unit: "theorems", requires: ["thevenin"],
    title: t("Norton's theorem", "Théorème de Norton", "نظرية نورتون"),
    intro: t("The twin of Thévenin: a current source I_N in parallel with R_N. I_N is the current through a wire placed across A–B.",
      "Le jumeau de Thévenin : une source de courant I_N en parallèle avec R_N. I_N est le courant dans un fil placé entre A et B.",
      "توأم ثيفنان: منبع تيار I_N على التوازي مع R_N. و I_N هو التيار المار في سلك يقصر الطرفين A و B."),
    law: ["I_N = I_short-circuit (A–B)", "R_N = R_th", "V_th = I_N × R_N"],
    controls: [Vs(), R("R1", "R₁", 20), R("R2", "R₂", 30), R("RL", "R_L", 12)],
    diagram: (s) => {
      const r = thevenin(s.V, s.R1, s.R2, s.RL);
      return svg(`<circle class="c" cx="90" cy="120" r="20"/><path class="w" d="M90 132v-24m-6 8l6 -8l6 8"/>` + wire([90, 100], [90, 40], [380, 40], [380, 60]) + wire([90, 140], [90, 200], [380, 200], [380, 180]) +
        res(240, 40, 240, 200, `R_N = ${n(r.Rth)} Ω`) + res(380, 60, 380, 180, `R_L = ${s.RL} Ω`) + text(62, 124, `${n(r.IN, 3)} A`, "end") + dot(240, 40) + dot(240, 200));
    },
    steps: (s) => {
      const r = thevenin(s.V, s.R1, s.R2, s.RL);
      return [
        [t("1. Short A–B: the current in the short", "1. Court-circuiter A–B", "1. اقصر A و B: تيار القصر"), `I_N = V / R₁ = ${s.V} / ${s.R1} = ${n(r.IN, 3)} A`],
        [t("2. Same resistance as Thévenin", "2. Même résistance que Thévenin", "2. المقاومة نفسها في ثيفنان"), `R_N = R₁ ∥ R₂ = ${n(r.Rth)} Ω`],
        [t("3. Current divider to the load", "3. Diviseur de courant vers la charge", "3. مقسّم التيار نحو الحمل"), `I_L = I_N × R_N / (R_N + R_L) = ${n(r.IL, 3)} A`]
      ];
    },
    mistake: t("Using the load current as I_N. I_N is measured with the load replaced by a short circuit.", "Confondre I_N avec le courant de charge : I_N se mesure en court-circuit.", "الخلط بين I_N وتيار الحمل: I_N يقاس والحمل مستبدل بقصر."),
    quiz: {
      q: t("V_th = 12 V and R_th = 4 Ω. I_N is:", "V_th = 12 V et R_th = 4 Ω. I_N vaut :", "V_th = 12 V و R_th = 4 Ω. قيمة I_N:"),
      options: [t("48 A", "48 A", "48 A"), t("3 A", "3 A", "3 A"), t("0.33 A", "0,33 A", "0.33 A")], answer: 1,
      explain: t("I_N = V_th / R_th = 3 A.", "I_N = V_th / R_th = 3 A.", "I_N = V_th / R_th = 3 A.")
    }
  },
  {
    id: "superposition", unit: "theorems", requires: ["kirchhoff"],
    title: t("Superposition", "Théorème de superposition", "نظرية التراكب"),
    intro: t("In a linear circuit with several sources, the result is the sum of what each source produces alone (the others switched off).",
      "Dans un circuit linéaire à plusieurs sources, le résultat est la somme des effets de chaque source seule (les autres éteintes).",
      "في دائرة خطية فيها عدة منابع، النتيجة هي مجموع ما ينتجه كل منبع وحده (مع إطفاء البقية)."),
    law: ["V = V′ (V₁ only) + V″ (V₂ only)", "P ≠ P′ + P″"],
    controls: [slider("V1", t("Source V₁ (V)", "Source V₁ (V)", "المنبع V₁ (V)"), 0, 48, 1, 24), slider("V2", t("Source V₂ (V)", "Source V₂ (V)", "المنبع V₂ (V)"), 0, 48, 1, 12), R("R1", "R₁", 10), R("R2", "R₂", 20), R("R3", "R₃", 30)],
    diagram: (s) => svg(source(70, 40, 200, `V₁ ${s.V1} V`) + res(70, 40, 260, 40, `R₁ = ${s.R1}`) + res(260, 40, 450, 40, `R₂ = ${s.R2}`) + res(260, 40, 260, 200, `R₃ = ${s.R3}`) +
      wire([450, 40], [450, 102]) + `<circle class="c" cx="450" cy="120" r="18"/><path class="w" d="M444 113h12m-6 -6v12M444 129h12"/>` + wire([450, 138], [450, 200], [70, 200]) + text(476, 124, `V₂ ${s.V2} V`, "start") + dot(260, 40) + dot(260, 200), 540, 230),
    steps: (s) => {
      const r = superposition(s.V1, s.V2, s.R1, s.R2, s.R3);
      return [
        [t("1. V₁ alone (V₂ replaced by a wire)", "1. V₁ seule (V₂ remplacée par un fil)", "1. المنبع V₁ وحده (و V₂ سلك)"), `V′ = ${s.V1} × (R₂∥R₃) / (R₁ + R₂∥R₃) = ${n(r.fromV1)} V`],
        [t("2. V₂ alone (V₁ replaced by a wire)", "2. V₂ seule (V₁ remplacée par un fil)", "2. المنبع V₂ وحده (و V₁ سلك)"), `V″ = ${s.V2} × (R₁∥R₃) / (R₂ + R₁∥R₃) = ${n(r.fromV2)} V`],
        [t("3. Add them", "3. Additionner", "3. اجمع النتيجتين"), `V = V′ + V″ = ${n(r.total)} V ;  I₃ = V / R₃ = ${n(r.I3, 3)} A`]
      ];
    },
    mistake: t("Adding powers. Power depends on I², so superpose voltages and currents first, then compute P.", "Additionner les puissances : superposer d'abord V et I, puis calculer P.", "جمع القدرات: القدرة تتبع I²، لذا ركّب الجهود والتيارات أولاً ثم احسب P."),
    quiz: {
      q: t("Which quantity can NOT be superposed directly?", "Quelle grandeur ne se superpose PAS directement ?", "أي مقدار لا يقبل التراكب مباشرة؟"),
      options: [t("Voltage", "Tension", "الجهد"), t("Current", "Courant", "التيار"), t("Power", "Puissance", "القدرة")], answer: 2,
      explain: t("Power is quadratic, not linear.", "La puissance est quadratique.", "القدرة علاقة تربيعية وليست خطية.")
    }
  },
  {
    id: "max_power", unit: "theorems", requires: ["thevenin", "power"],
    title: t("Maximum power transfer", "Transfert maximal de puissance", "نقل القدرة الأعظمي"),
    intro: t("A source with internal resistance R_s gives the most power to a load when R_L = R_s. At that point efficiency is only 50%.",
      "Une source de résistance interne R_s fournit le maximum de puissance quand R_L = R_s. Le rendement n'est alors que de 50 %.",
      "منبع مقاومته الداخلية R_s يعطي الحمل أكبر قدرة عندما R_L = R_s، لكن المردود حينها 50% فقط."),
    law: ["R_L = R_s", "P_max = V² / (4·R_s)", "η = R_L / (R_s + R_L)"],
    controls: [Vs(), R("Rs", "R_s", 20), R("RL", "R_L", 8)],
    diagram: (s) => {
      const max = powerTransfer(s.V, s.Rs, s.Rs).Pmax;
      const pts = Array.from({ length: 100 }, (_, i) => [280 + i * 2.3, 195 - (powerTransfer(s.V, s.Rs, i + 1).P / max) * 150]);
      const p = powerTransfer(s.V, s.Rs, s.RL).P;
      return svg(source(60, 40, 200, `${s.V} V`) + res(60, 40, 200, 40, `R_s = ${s.Rs}`) + res(200, 40, 200, 200, `R_L = ${s.RL}`) + wire([60, 200], [200, 200]) +
        wire([280, 30], [280, 195], [510, 195]) + `<polyline class="curve" points="${pts.map((q) => q.join(",")).join(" ")}"/>` +
        `<circle class="mark" cx="${280 + (s.RL - 1) * 2.3}" cy="${195 - (p / max) * 150}" r="6"/>` + text(395, 215, "R_L (1 → 100 Ω)") + text(286, 28, "P (W)", "start"));
    },
    steps: (s) => {
      const r = powerTransfer(s.V, s.Rs, s.RL);
      return [
        [t("Current in the loop", "Courant de la boucle", "تيار الحلقة"), `I = V / (R_s + R_L) = ${n(r.I, 3)} A`],
        [t("Power in the load", "Puissance dans la charge", "قدرة الحمل"), `P = I² × R_L = ${n(r.P)} W  (${n((100 * r.P) / r.Pmax, 0)} % of P_max)`],
        [t("Maximum possible, and efficiency now", "Maximum possible et rendement actuel", "القدرة العظمى والمردود الحالي"), `P_max = ${s.V}² / (4×${s.Rs}) = ${n(r.Pmax)} W ;  η = ${n(100 * r.eff, 1)} %`]
      ];
    },
    mistake: t("Matching loads in power distribution. Grids want high efficiency (R_L ≫ R_s); matching is for signals and antennas.",
      "Adapter la charge en distribution d'énergie : on y veut un bon rendement (R_L ≫ R_s). L'adaptation sert aux signaux.",
      "مواءمة الحمل في توزيع الطاقة: الشبكات تريد مردوداً عالياً (R_L ≫ R_s)، أما المواءمة فللإشارات والهوائيات."),
    quiz: {
      q: t("R_s = 50 Ω. Which load receives the most power?", "R_s = 50 Ω. Quelle charge reçoit le plus de puissance ?", "R_s = 50 Ω. أي حمل يستقبل أكبر قدرة؟"),
      options: [t("5 Ω", "5 Ω", "5 Ω"), t("50 Ω", "50 Ω", "50 Ω"), t("500 Ω", "500 Ω", "500 Ω")], answer: 1,
      explain: t("Maximum at R_L = R_s.", "Maximum pour R_L = R_s.", "القيمة العظمى عند R_L = R_s.")
    }
  },
  {
    id: "delta_star", unit: "theorems", requires: ["series_parallel"],
    title: t("Delta–star transformation", "Transformation triangle–étoile", "تحويل مثلث–نجمة"),
    intro: t("Three resistors in a triangle can be replaced by three in a star with identical behaviour at the terminals. It unlocks bridges that series/parallel rules cannot reduce.",
      "Trois résistances en triangle peuvent être remplacées par trois en étoile, équivalentes aux bornes. Cela débloque les ponts irréductibles.",
      "يمكن استبدال ثلاث مقاومات على شكل مثلث بثلاث على شكل نجمة لها السلوك نفسه عند الأطراف، فتُحل القناطر التي لا تختزل بالتوالي والتوازي."),
    law: ["R_a = R_ab·R_ca / ΣR", "R_b = R_ab·R_bc / ΣR", "R_c = R_bc·R_ca / ΣR"],
    controls: [R("Rab", "R_ab", 30), R("Rbc", "R_bc", 60), R("Rca", "R_ca", 90)],
    diagram: (s) => {
      const r = deltaToStar(s.Rab, s.Rbc, s.Rca);
      return svg(wire([130, 30], [40, 190], [220, 190], [130, 30]) + text(58, 105, `R_ab=${s.Rab}`) + text(204, 105, `R_ca=${s.Rca}`) + text(130, 208, `R_bc=${s.Rbc}`) +
        text(130, 20, "A") + text(28, 200, "B") + text(232, 200, "C") + text(260, 120, "⇄") +
        wire([400, 30], [400, 130]) + wire([310, 190], [400, 130], [490, 190]) + dot(400, 130) + text(408, 85, `R_a=${n(r.Ra, 1)}`, "start") + text(340, 150, `R_b=${n(r.Rb, 1)}`) + text(462, 150, `R_c=${n(r.Rc, 1)}`) + text(400, 20, "A") + text(298, 200, "B") + text(502, 200, "C"));
    },
    steps: (s) => {
      const r = deltaToStar(s.Rab, s.Rbc, s.Rca);
      return [
        [t("Sum of the delta", "Somme du triangle", "مجموع مقاومات المثلث"), `ΣR = ${s.Rab} + ${s.Rbc} + ${s.Rca} = ${r.sum} Ω`],
        [t("Star resistors: product of the two neighbours / sum", "Étoile : produit des deux voisines / somme", "مقاومات النجمة: جداء الجارتين / المجموع"), `R_a = ${n(r.Ra)} Ω ; R_b = ${n(r.Rb)} Ω ; R_c = ${n(r.Rc)} Ω`],
        [t("Check between A and B", "Vérification entre A et B", "التحقق بين A و B"), `R_a + R_b = ${n(r.Ra + r.Rb)} = R_ab ∥ (R_bc + R_ca) = ${n(par(s.Rab, s.Rbc + s.Rca))} Ω`]
      ];
    },
    mistake: t("Using the opposite delta resistor. R_a uses the two resistors touching node A.", "Prendre la résistance opposée : R_a utilise les deux résistances touchant le nœud A.", "استعمال المقاومة المقابلة: R_a تستعمل المقاومتين المتصلتين بالعقدة A."),
    quiz: {
      q: t("A delta of three 30 Ω resistors equals a star of:", "Un triangle de trois 30 Ω équivaut à une étoile de :", "مثلث من ثلاث مقاومات 30 Ω يكافئ نجمة قيمة كل منها:"),
      options: [t("10 Ω", "10 Ω", "10 Ω"), t("30 Ω", "30 Ω", "30 Ω"), t("90 Ω", "90 Ω", "90 Ω")], answer: 0,
      explain: t("30×30 / 90 = 10 Ω (R_Y = R_Δ / 3).", "30×30/90 = 10 Ω.", "30×30 / 90 = 10 Ω أي R_Y = R_Δ / 3.")
    }
  }
];
