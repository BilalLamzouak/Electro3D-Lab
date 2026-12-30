// Ready-made Grafcets for the simulated processes.
import { t } from "../lessons/svg.js";

const step = (id, actions = [], initial = false) => ({ id, actions, ...(initial && { initial }) });
const tr = (from, to, cond) => ({ from, to, cond });

export const CHARTS = {
  tank: {
    plant: "tank",
    title: t("Tank filling cycle", "Cycle de remplissage", "دورة ملء الخزان"),
    note: t("One step at a time: wait, fill, hold. Start launches the cycle and Stop (NC) sends it back to the initial step.",
      "Une étape à la fois : attente, remplissage, maintien. Marche lance le cycle, Arrêt (NF) revient à l'étape initiale.",
      "خطوة واحدة في كل مرة: انتظار ثم ملء ثم تثبيت. زر التشغيل يطلق الدورة، وزر الإيقاف (NC) يعيدها إلى الخطوة الابتدائية."),
    steps: [step(0, [], true), step(1, ["Q0.0"]), step(2)],
    transitions: [tr([0], [1], "I0.0 . I0.1"), tr([1], [2], "I0.3 . I0.1"), tr([2], [1], "!I0.2 . I0.1"), tr([1], [0], "!I0.1"), tr([2], [0], "!I0.1")]
  },
  conveyor: {
    plant: "conveyor",
    title: t("Count and pause", "Comptage et pause", "العدّ ثم التوقف"),
    note: t("The belt runs until a part reaches the sensor, stops three seconds as if it were being worked on, then restarts.",
      "Le tapis avance jusqu'à la pièce, s'arrête trois secondes comme pour l'usinage, puis repart.",
      "يتحرك السير حتى تصل قطعة إلى الحساس، فيتوقف ثلاث ثوانٍ كأنها تُعالج، ثم يستأنف."),
    steps: [step(0, [], true), step(1, ["Q0.0"]), step(2, ["Q0.1"]), step(3, ["Q0.0"])],
    transitions: [tr([0], [1], "I0.0 . I0.1"), tr([1], [2], "I0.2"), tr([2], [3], "t>3s"), tr([3], [1], "!I0.2"), tr([1], [0], "!I0.1"), tr([2], [0], "!I0.1"), tr([3], [0], "!I0.1")]
  },
  parallel: {
    plant: "conveyor",
    title: t("Two branches in parallel (AND)", "Deux branches en parallèle (ET)", "فرعان متوازيان (AND)"),
    note: t("One transition activates steps 1 and 2 together; the closing transition waits for both branches.",
      "Une transition active les étapes 1 et 2 ensemble ; la convergence attend les deux branches.",
      "انتقال واحد يفعّل الخطوتين 1 و 2 معاً، وانتقال التجميع ينتظر انتهاء الفرعين."),
    steps: [step(0, [], true), step(1, ["Q0.0"]), step(2, ["Q0.1"]), step(3), step(4)],
    transitions: [tr([0], [1, 2], "I0.0"), tr([1], [3], "t>4s"), tr([2], [4], "t>2s"), tr([3, 4], [0], "1")]
  }
};
