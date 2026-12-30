// Random numeric exercises with mistake diagnosis (pure, unit-tested).
import { t } from "../lessons/svg.js";

const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const fmt = (x) => +x.toPrecision(4);

// Messages reused by several exercises
const PAR_SUM = t("You added the resistances directly. In parallel use R₁·R₂/(R₁+R₂).", "Vous avez additionné : en parallèle, R₁·R₂/(R₁+R₂).", "جمعت المقاومتين مباشرة. في التوازي استعمل R₁·R₂/(R₁+R₂).");
const INVERTED = t("The ratio is upside down: check which quantity divides which.", "Rapport inversé : vérifiez qui divise qui.", "النسبة مقلوبة: تحقق من البسط والمقام.");
const PREFIX = t("Right digits, wrong power of ten: convert to base units first.", "Bons chiffres, mauvaise puissance de dix : convertissez d'abord.", "الأرقام صحيحة لكن القوة العشرية خاطئة: حوّل إلى الوحدات الأساسية أولاً.");

export const EXERCISES = [
  { id: "ohm", title: t("Ohm's law", "Loi d'Ohm", "قانون أوم"), unit: "A", make(rng) {
    const R = pick(rng, [4, 6, 8, 12, 24, 48]), I = pick(rng, [0.5, 1.5, 2, 3]), V = R * I;
    return { q: t(`A ${R} Ω resistor is connected to ${V} V. Current?`, `Une résistance de ${R} Ω sous ${V} V. Courant ?`, `مقاومة ${R} Ω على جهد ${V} V. ما التيار؟`), answer: I,
      traps: [[R / V, INVERTED], [V * R, t("Current is V divided by R, not multiplied.", "I = V divisé par R.", "التيار = V مقسوماً على R وليس مضروباً.")]], solution: `I = V / R = ${V} / ${R} = ${I} A` };
  } },
  { id: "power", title: t("Power", "Puissance", "القدرة"), unit: "W", make(rng) {
    const V = pick(rng, [12, 24, 48, 230]), R = pick(rng, [10, 23, 48, 100]), P = (V * V) / R;
    return { q: t(`${V} V across ${R} Ω. Dissipated power?`, `${V} V aux bornes de ${R} Ω. Puissance ?`, `جهد ${V} V على مقاومة ${R} Ω. ما القدرة المبددة؟`), answer: fmt(P),
      traps: [[V / R, t("That is the current. Multiply it by V.", "C'est le courant : multipliez par V.", "هذا هو التيار، اضربه في V.")], [V * R, t("P = V²/R, not V×R.", "P = V²/R.", "القدرة P = V²/R وليست V×R.")]], solution: `P = V² / R = ${V}² / ${R} = ${fmt(P)} W` };
  } },
  { id: "parallel", title: t("Parallel resistors", "Résistances en parallèle", "مقاومات التوازي"), unit: "Ω", make(rng) {
    const [a, b] = pick(rng, [[6, 3], [12, 4], [20, 30], [60, 40], [100, 25]]), r = (a * b) / (a + b);
    return { q: t(`${a} Ω in parallel with ${b} Ω. Equivalent resistance?`, `${a} Ω en parallèle avec ${b} Ω. Résistance équivalente ?`, `مقاومة ${a} Ω على التوازي مع ${b} Ω. ما المقاومة المكافئة؟`), answer: fmt(r),
      traps: [[a + b, PAR_SUM]], solution: `R = ${a}×${b} / (${a}+${b}) = ${fmt(r)} Ω` };
  } },
  { id: "divider", title: t("Voltage divider", "Pont diviseur", "مقسّم الجهد"), unit: "V", make(rng) {
    const V = pick(rng, [5, 9, 12, 24]), [a, b] = pick(rng, [[10, 20], [30, 10], [1, 4], [47, 33]]), out = (V * b) / (a + b);
    return { q: t(`V_in = ${V} V, R₁ = ${a} kΩ (top), R₂ = ${b} kΩ (bottom). V_out?`, `V_in = ${V} V, R₁ = ${a} kΩ (haut), R₂ = ${b} kΩ (bas). V_out ?`, `V_in = ${V} V و R₁ = ${a} kΩ (العليا) و R₂ = ${b} kΩ (السفلى). ما V_out؟`), answer: fmt(out),
      traps: [[(V * a) / (a + b), t("That is the voltage on R₁. The output is across R₂.", "C'est la tension sur R₁.", "هذا هو الجهد على R₁، والخرج على R₂.")], [(V * b) / a, t("Divide by the sum R₁ + R₂.", "Divisez par R₁ + R₂.", "اقسم على المجموع R₁ + R₂.")]], solution: `V_out = ${V} × ${b} / (${a}+${b}) = ${fmt(out)} V` };
  } },
  { id: "tau", title: t("RC time constant", "Constante de temps RC", "الثابت الزمني RC"), unit: "s", make(rng) {
    const R = pick(rng, [1, 4.7, 10, 22]), C = pick(rng, [10, 47, 100, 470]), tau = R * C * 1e-3;
    return { q: t(`R = ${R} kΩ, C = ${C} µF. Time constant τ?`, `R = ${R} kΩ, C = ${C} µF. Constante τ ?`, `R = ${R} kΩ و C = ${C} µF. ما الثابت الزمني τ؟`), answer: fmt(tau),
      traps: [[R * C, PREFIX], [5 * tau, t("That is 5τ (full charge), not τ.", "C'est 5τ.", "هذه قيمة 5τ (الشحن الكامل) لا τ.")]], solution: `τ = R·C = ${R}·10³ × ${C}·10⁻⁶ = ${fmt(tau)} s` };
  } },
  { id: "thevenin", title: t("Thévenin voltage", "Tension de Thévenin", "جهد ثيفنان"), unit: "V", make(rng) {
    const V = pick(rng, [12, 24, 36]), [a, b] = pick(rng, [[10, 20], [20, 30], [40, 10], [6, 12]]), v = (V * b) / (a + b);
    return { q: t(`Source ${V} V, R₁ = ${a} Ω in series, R₂ = ${b} Ω to ground. V_th across R₂?`, `Source ${V} V, R₁ = ${a} Ω en série, R₂ = ${b} Ω à la masse. V_th ?`, `منبع ${V} V و R₁ = ${a} Ω على التوالي و R₂ = ${b} Ω نحو الأرضي. ما V_th على طرفي R₂؟`), answer: fmt(v),
      traps: [[V, t("V_th is not the source voltage: R₁ and R₂ divide it.", "V_th n'est pas la source.", "V_th ليس جهد المنبع: المقاومتان تقسمانه.")], [(a * b) / (a + b), t("That is R_th, in ohms.", "C'est R_th.", "هذه هي R_th بالأوم.")]], solution: `V_th = ${V}×${b}/(${a}+${b}) = ${fmt(v)} V` };
  } },
  { id: "max_power", title: t("Maximum power", "Puissance maximale", "القدرة العظمى"), unit: "W", make(rng) {
    const V = pick(rng, [10, 12, 20, 24]), R = pick(rng, [2, 4, 8, 50]), P = (V * V) / (4 * R);
    return { q: t(`Source ${V} V with internal resistance ${R} Ω. Maximum load power?`, `Source ${V} V, résistance interne ${R} Ω. Puissance maximale ?`, `منبع ${V} V مقاومته الداخلية ${R} Ω. ما أقصى قدرة يمكن نقلها للحمل؟`), answer: fmt(P),
      traps: [[(V * V) / R, t("With R_L = R_s the loop has 2R_s: divide by 4R_s.", "Divisez par 4R_s.", "عند R_L = R_s تصبح مقاومة الحلقة 2R_s، فاقسم على 4R_s.")], [(V * V) / (2 * R), t("The load takes only half of that: V²/(4R_s).", "V²/(4R_s).", "الحمل يأخذ نصف هذه القيمة: V²/(4R_s).")]], solution: `P = V²/(4R_s) = ${V}²/(4×${R}) = ${fmt(P)} W` };
  } },
  { id: "bjt_switch", title: t("Transistor base current", "Courant de base", "تيار القاعدة"), unit: "mA", make(rng) {
    const Vin = pick(rng, [3.3, 5, 12]), Rb = pick(rng, [1, 4.7, 10]), Ib = (Vin - 0.7) / Rb;
    return { q: t(`NPN: V_in = ${Vin} V, R_b = ${Rb} kΩ, V_BE = 0.7 V. Base current?`, `NPN : V_in = ${Vin} V, R_b = ${Rb} kΩ, V_BE = 0,7 V. Courant de base ?`, `ترانزستور NPN: ‏V_in = ${Vin} V و R_b = ${Rb} kΩ و V_BE = 0.7 V. ما تيار القاعدة؟`), answer: fmt(Ib),
      traps: [[Vin / Rb, t("Subtract the 0.7 V base-emitter drop first.", "Retirez d'abord 0,7 V.", "اطرح أولاً هبوط القاعدة–الباعث 0.7 V.")]], solution: `I_b = (${Vin} − 0.7) / ${Rb} kΩ = ${fmt(Ib)} mA` };
  } },
  { id: "rc_filter", title: t("Filter cut-off", "Fréquence de coupure", "تردد القطع"), unit: "Hz", make(rng) {
    const R = pick(rng, [1, 10, 100]), C = pick(rng, [0.1, 1, 10]), f = 1 / (2 * Math.PI * R * 1e3 * C * 1e-6);
    return { q: t(`RC filter: R = ${R} kΩ, C = ${C} µF. Cut-off frequency?`, `Filtre RC : R = ${R} kΩ, C = ${C} µF. Fréquence de coupure ?`, `مرشح RC: ‏R = ${R} kΩ و C = ${C} µF. ما تردد القطع؟`), answer: fmt(f),
      traps: [[f * 2 * Math.PI, t("You forgot the 2π.", "Vous avez oublié 2π.", "نسيت المعامل 2π.")]], solution: `f_c = 1/(2πRC) = ${fmt(f)} Hz` };
  } }
];

/** Reads "1,5" or "1.5"; returns NaN for anything else. */
export const parseAnswer = (text) => (/^\s*-?\d+([.,]\d+)?(e-?\d+)?\s*$/i.test(text) ? Number(text.trim().replace(",", ".")) : NaN);

const close = (a, b) => Math.abs(a - b) <= Math.max(Math.abs(b) * 0.01, 1e-9);

/** { ok } when within 1 %, otherwise { ok: false, message } naming the likely mistake. */
export function grade(problem, value) {
  if (close(value, problem.answer)) return { ok: true };
  const trap = problem.traps.find(([v]) => close(value, v));
  if (trap) return { ok: false, message: trap[1] };
  if (value && problem.answer && Number.isFinite(value / problem.answer)) {
    const decades = Math.log10(Math.abs(value / problem.answer));
    if (Math.abs(decades) > 0.5 && Math.abs(decades - Math.round(decades)) < 0.004) return { ok: false, message: PREFIX };
  }
  return { ok: false, message: null };
}
