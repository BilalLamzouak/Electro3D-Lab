// Level "advanced" (3): protection of industrial installations.
import { t, n, svg, wire, res, dot, text, ground, box } from "./svg.js";
import { breakerResponse, BREAKER_BANDS, overloadTripTime, ttFault } from "./math.js";

const slider = (k, label, min, max, step, def) => ({ k, label, min, max, step, def });
const RESPONSE = {
  hold: t("Holds: no trip expected", "Ne déclenche pas", "لا يفصل"),
  thermal: t("Thermal (bimetal) trip: delayed, faster as current rises", "Déclenchement thermique retardé", "فصل حراري متأخر يتسارع بازدياد التيار"),
  either: t("Inside the magnetic band: may trip instantly or thermally", "Zone magnétique : instantané possible", "داخل المجال المغناطيسي: قد يفصل فوراً أو حرارياً"),
  magnetic: t("Magnetic trip: instantaneous", "Déclenchement magnétique instantané", "فصل مغناطيسي فوري")
};

export const INDUSTRIAL = [
  {
    id: "breaker", unit: "industrial", requires: ["power"],
    title: t("Circuit breaker curves", "Courbes de disjoncteur", "منحنيات القاطع الآلي"),
    intro: t("A miniature circuit breaker protects the cable twice: a thermal element for overloads and a magnetic one for short circuits. The letter B, C or D sets the magnetic band.",
      "Un disjoncteur modulaire protège le câble deux fois : thermique pour les surcharges, magnétique pour les courts-circuits. B, C ou D fixe la zone magnétique.",
      "يحمي القاطع الآلي الكابل بطريقتين: عنصر حراري للحمل الزائد وعنصر مغناطيسي للقصر. والحرف B أو C أو D يحدد مجال الفصل المغناطيسي."),
    law: ["B: 3–5 × I_n", "C: 5–10 × I_n", "D: 10–20 × I_n", "I_b ≤ I_n ≤ I_z  (load ≤ breaker ≤ cable)"],
    controls: [{ k: "curve", label: t("Curve", "Courbe", "المنحنى"), def: "C", options: ["B", "C", "D"].map((c) => [c, t(c, c, c)]) },
      { k: "In", label: t("Rating I_n (A)", "Calibre I_n (A)", "التيار الاسمي I_n (A)"), def: "16", options: ["6", "10", "16", "20", "32"].map((c) => [c, t(`${c} A`, `${c} A`, `${c} A`)]) },
      slider("m", t("Current as a multiple of I_n", "Courant en multiple de I_n", "التيار كمضاعف لـ I_n"), 0.5, 25, 0.1, 1.5)],
    diagram: (s) => {
      const x = (m) => 40 + (m / 25) * 440;
      const [lo, hi] = BREAKER_BANDS[s.curve];
      return svg(`<rect x="${x(0.5)}" y="60" width="${x(1.13) - x(0.5)}" height="50" fill="#22c55e" opacity=".35"/><rect x="${x(1.13)}" y="60" width="${x(lo) - x(1.13)}" height="50" fill="#f59e0b" opacity=".35"/><rect x="${x(lo)}" y="60" width="${x(hi) - x(lo)}" height="50" fill="#f97316" opacity=".6"/><rect x="${x(hi)}" y="60" width="${x(25) - x(hi)}" height="50" fill="#ef4444" opacity=".55"/>` +
        wire([40, 110], [480, 110]) + [1, 5, 10, 15, 20, 25].map((m) => wire([x(m), 110], [x(m), 116]) + text(x(m), 132, `${m}×`)).join("") +
        wire([x(s.m), 45], [x(s.m), 110]) + `<circle class="mark" cx="${x(s.m)}" cy="45" r="6"/>` + text(x(s.m), 30, `${n(s.m * s.In, 0)} A`), 520, 145);
    },
    steps: (s) => {
      const I = s.m * Number(s.In);
      const [lo, hi] = BREAKER_BANDS[s.curve];
      return [
        [t("Fault current", "Courant", "التيار المار"), `I = ${n(s.m, 1)} × ${s.In} = ${n(I, 1)} A`],
        [t("Magnetic band of this curve", "Zone magnétique de la courbe", "المجال المغناطيسي لهذا المنحنى"), `${s.curve}: ${lo * s.In} A … ${hi * s.In} A`],
        [RESPONSE[breakerResponse(s.curve, Number(s.In), I)], `I / I_n = ${n(s.m, 1)}`]
      ];
    },
    mistake: t("Fitting a larger breaker because the small one trips. The breaker protects the cable: check the cable section first.", "Augmenter le calibre parce que ça saute : le disjoncteur protège le câble.", "تركيب قاطع أكبر لأن الصغير يفصل. القاطع يحمي الكابل، فتحقق من مقطع السلك أولاً."),
    quiz: {
      q: t("A motor with a high inrush current usually needs curve:", "Un moteur à fort courant d'appel demande souvent la courbe :", "المحرك ذو تيار الإقلاع العالي يحتاج عادة المنحنى:"),
      options: [t("B", "B", "B"), t("D", "D", "D"), t("No breaker", "Aucun", "بلا قاطع")], answer: 1,
      explain: t("D tolerates 10–20 × I_n for an instant.", "D tolère 10–20 × I_n.", "المنحنى D يتحمل 10–20 ضعفاً للحظة.")
    }
  },
  {
    id: "thermal_relay", unit: "industrial", requires: ["breaker", "dc_motor"],
    title: t("Motor thermal overload relay", "Relais thermique moteur", "المرحل الحراري للمحرك"),
    intro: t("The relay imitates the motor's heating: the larger the overload, the sooner it opens. It does not protect against short circuits; a breaker or fuses do that.",
      "Le relais imite l'échauffement du moteur : plus la surcharge est forte, plus il ouvre vite. Il ne protège pas des courts-circuits.",
      "يحاكي المرحل تسخين المحرك: كلما زاد الحمل فصل أسرع. وهو لا يحمي من القصر، فذلك عمل القاطع أو المنصهرات."),
    law: ["I_r = motor nameplate current", "Class 10 / 20 / 30: trip time at 7.2 × I_r (s)", "t → ∞ when I ≤ 1.14 × I_r (teaching model)"],
    controls: [{ k: "cls", label: t("Trip class", "Classe", "صنف الفصل"), def: "10", options: ["10", "20", "30"].map((c) => [c, t(`Class ${c}`, `Classe ${c}`, `الصنف ${c}`)]) },
      slider("Ir", t("Setting I_r (A)", "Réglage I_r (A)", "ضبط I_r (A)"), 1, 50, 0.5, 9), slider("m", t("Current as a multiple of I_r", "Courant en multiple de I_r", "التيار كمضاعف لـ I_r"), 1, 8, 0.1, 2)],
    diagram: (s) => {
      const x = (m) => 60 + ((m - 1) / 7) * 420;
      const y = (sec) => 190 - (Math.log10(Math.min(1000, Math.max(1, sec))) / 3) * 160;
      const pts = Array.from({ length: 120 }, (_, i) => 1.2 + (i / 119) * 6.8).map((m) => `${x(m).toFixed(1)},${y(overloadTripTime(Number(s.cls), 1, m)).toFixed(1)}`);
      const now = overloadTripTime(Number(s.cls), 1, s.m);
      return svg(wire([60, 25], [60, 190], [485, 190]) + [1, 10, 100, 1000].map((v) => text(52, y(v) + 4, `${v} s`, "end")).join("") + [1, 2, 4, 6, 8].map((m) => text(x(m), 208, `${m}×`)).join("") +
        `<polyline class="curve" points="${pts.join(" ")}"/>` + (Number.isFinite(now) ? `<circle class="mark" cx="${x(s.m)}" cy="${y(now)}" r="6"/>` : ""), 520, 220);
    },
    steps: (s) => {
      const time = overloadTripTime(Number(s.cls), s.Ir, s.m * s.Ir);
      return [
        [t("Motor current", "Courant moteur", "تيار المحرك"), `I = ${n(s.m, 1)} × ${s.Ir} = ${n(s.m * s.Ir, 1)} A`],
        [t("Cold-start trip time (model)", "Temps de déclenchement à froid (modèle)", "زمن الفصل من حالة باردة (نموذج)"), Number.isFinite(time) ? `t ≈ ${n(time, 1)} s` : "t = ∞"]
      ];
    },
    mistake: t("Setting the relay above the nameplate current to stop nuisance trips. The motor then burns without protection.", "Régler au-dessus du courant plaqué : le moteur n'est plus protégé.", "ضبط المرحل فوق تيار لوحة المحرك لتفادي الفصل، فيحترق المحرك بلا حماية."),
    quiz: {
      q: t("A thermal relay protects against:", "Le relais thermique protège contre :", "يحمي المرحل الحراري من:"),
      options: [t("Short circuits", "Les courts-circuits", "القصر"), t("Prolonged overload", "La surcharge prolongée", "الحمل الزائد المستمر"), t("Electric shock", "L'électrocution", "الصعق الكهربائي")], answer: 1,
      explain: t("It reacts to heating over time.", "Il réagit à l'échauffement.", "لأنه يستجيب للتسخين عبر الزمن.")
    }
  },
  {
    id: "earthing", unit: "industrial", requires: ["ohm", "breaker"],
    title: t("Earthing and residual-current devices (TT)", "Mise à la terre et différentiel (TT)", "التأريض والقاطع التفاضلي (نظام TT)"),
    intro: t("If a live wire touches a metal frame, earthing gives the current a path and the residual-current device (RCD) sees the leak and opens the circuit.",
      "Si une phase touche une masse métallique, la terre offre un chemin au courant et le différentiel détecte la fuite et coupe.",
      "إذا لامس سلك الطور هيكلاً معدنياً، يوفر التأريض مساراً للتيار ويكشف القاطع التفاضلي التسرب فيفصل الدائرة."),
    law: ["I_f = U₀ / (R_A + R_B)", "U_c = I_f × R_A", "R_A × I_Δn ≤ 50 V"],
    controls: [slider("Ra", t("Frame earth R_A (Ω)", "Terre des masses R_A (Ω)", "تأريض الهياكل R_A (Ω)"), 5, 2000, 5, 100), slider("Rb", t("Supply earth R_B (Ω)", "Terre du neutre R_B (Ω)", "تأريض المحايد R_B (Ω)"), 1, 50, 1, 10),
      { k: "Idn", label: t("RCD sensitivity I_Δn", "Sensibilité I_Δn", "حساسية القاطع I_Δn"), def: "30", options: ["30", "300", "500"].map((c) => [c, t(`${c} mA`, `${c} mA`, `${c} mA`)]) }],
    diagram: (s) => {
      const r = ttFault(230, s.Ra, s.Rb, Number(s.Idn));
      return svg(wire([60, 50], [150, 50]) + box(150, 30, 70, 40) + text(185, 55, "RCD") + wire([220, 50], [360, 50]) + box(360, 30, 110, 80, r.safe ? "on" : "") + text(415, 75, "M") + text(60, 40, "L 230 V", "start") +
        res(415, 110, 415, 185, `R_A = ${s.Ra}`) + ground(415, 185) + res(60, 110, 60, 185, `R_B = ${s.Rb}`) + ground(60, 185) + wire([60, 50], [60, 110]) + dot(360, 50) + text(300, 40, "⚡"), 540, 215);
    },
    steps: (s) => {
      const r = ttFault(230, s.Ra, s.Rb, Number(s.Idn));
      return [
        [t("Fault current", "Courant de défaut", "تيار العطل"), `I_f = 230 / (${s.Ra} + ${s.Rb}) = ${n(r.If, 3)} A`],
        [t("Voltage on the frame before tripping", "Tension sur la masse avant coupure", "الجهد على الهيكل قبل الفصل"), `U_c = ${n(r.If, 3)} × ${s.Ra} = ${n(r.Uc, 1)} V`],
        [r.safe ? t("Condition met: the RCD disconnects dangerous faults", "Condition respectée", "الشرط محقق: القاطع يفصل الأعطال الخطرة") : t("Condition NOT met: improve the earth or use a more sensitive RCD", "Condition NON respectée", "الشرط غير محقق: حسّن التأريض أو استعمل قاطعاً أكثر حساسية"), `R_A × I_Δn = ${n(s.Ra * (Number(s.Idn) / 1000), 1)} V ${r.safe ? "≤" : ">"} 50 V`]
      ];
    },
    mistake: t("Relying on the ordinary breaker for earth faults. In TT the fault current is often far too small to trip it: an RCD is required.", "Compter sur le disjoncteur seul : en TT le courant de défaut est trop faible.", "الاعتماد على القاطع العادي لأعطال الأرضي. في نظام TT يكون تيار العطل غالباً أصغر من أن يفصله، فلا بد من قاطع تفاضلي."),
    quiz: {
      q: t("With a 30 mA RCD, the highest R_A allowed by R_A·I_Δn ≤ 50 V is about:", "Avec 30 mA, R_A maximale selon R_A·I_Δn ≤ 50 V :", "مع قاطع 30 mA، أقصى R_A يسمح به الشرط R_A·I_Δn ≤ 50 V تقريباً:"),
      options: [t("167 Ω", "167 Ω", "167 Ω"), t("1667 Ω", "1667 Ω", "1667 Ω"), t("16 Ω", "16 Ω", "16 Ω")], answer: 1,
      explain: t("50 / 0.03 = 1667 Ω. In practice aim much lower.", "50/0,03 = 1667 Ω ; viser bien moins.", "50 / 0.03 = 1667 Ω، وعملياً يُستهدف أقل من ذلك بكثير.")
    }
  }
];
