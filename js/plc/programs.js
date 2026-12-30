// Ready-made industrial control programs.
import { t } from "../lessons/svg.js";

const no = (v) => ({ v, nc: false });
const nc = (v) => ({ v, nc: true });
const rung = (branches, type, v, preset) => ({ branches, out: { type, v, ...(preset !== undefined && { preset }) } });

// kind: push = momentary, normally open; stop = momentary, wired normally closed; switch = stays where put
const push = (label) => ({ kind: "push", label });
const stop = (label) => ({ kind: "stop", label });
const toggle = (label) => ({ kind: "switch", label });

const START = t("Start", "Marche", "تشغيل");
const STOP = t("Stop (NC)", "Arrêt (NF)", "إيقاف (NC)");

export const PROGRAMS = {
  seal_in: {
    title: t("Motor start / stop (self-holding)", "Marche / arrêt moteur (auto-maintien)", "تشغيل وإيقاف محرك (التغذية الذاتية)"),
    note: t("Q0 holds itself through its own contact. The stop button and the thermal relay are wired normally closed, so a broken wire stops the motor.",
      "Q0 s'auto-maintient par son contact. L'arrêt et le relais thermique sont câblés NF : un fil coupé arrête le moteur.",
      "يحافظ Q0 على نفسه عبر تماسه. زر الإيقاف والمرحل الحراري موصولان NC، فإذا انقطع سلك توقف المحرك."),
    inputs: { "I0.0": push(START), "I0.1": stop(STOP), "I0.2": stop(t("Thermal relay (NC)", "Relais thermique (NF)", "المرحل الحراري (NC)")) },
    outputs: { "Q0.0": t("Motor contactor KM1", "Contacteur moteur KM1", "ملامس المحرك KM1") },
    rungs: [rung([[no("I0.0"), no("I0.1"), no("I0.2")], [no("Q0.0"), no("I0.1"), no("I0.2")]], "coil", "Q0.0")]
  },
  reversing: {
    title: t("Forward / reverse with interlock", "Inversion de sens avec verrouillage", "عكس اتجاه الدوران مع التعشيق"),
    note: t("Each direction is blocked by the other (interlock). In a real panel add an electrical and mechanical interlock on the contactors too: software alone is not enough.",
      "Chaque sens bloque l'autre. En réel, ajouter aussi un verrouillage électrique et mécanique des contacteurs.",
      "كل اتجاه يمنع الآخر (تعشيق). في اللوحة الحقيقية أضف تعشيقاً كهربائياً وميكانيكياً للملامسات، فالبرنامج وحده لا يكفي."),
    inputs: { "I0.0": push(t("Forward", "Avant", "أمام")), "I0.1": push(t("Reverse", "Arrière", "خلف")), "I0.2": stop(STOP) },
    outputs: { "Q0.0": t("KM1 forward", "KM1 avant", "KM1 أمامي"), "Q0.1": t("KM2 reverse", "KM2 arrière", "KM2 خلفي") },
    rungs: [
      rung([[no("I0.0"), no("I0.2"), nc("Q0.1")], [no("Q0.0"), no("I0.2"), nc("Q0.1")]], "coil", "Q0.0"),
      rung([[no("I0.1"), no("I0.2"), nc("Q0.0")], [no("Q0.1"), no("I0.2"), nc("Q0.0")]], "coil", "Q0.1")
    ]
  },
  star_delta: {
    title: t("Star–delta starter", "Démarrage étoile–triangle", "إقلاع نجمة–مثلث"),
    note: t("The motor starts in star; after T1 the star contactor drops, and T2 leaves a short pause before delta so the two never close together.",
      "Démarrage en étoile ; après T1 l'étoile s'ouvre, et T2 ménage une pause avant le triangle.",
      "يقلع المحرك نجمة، وبعد T1 يفصل ملامس النجمة، ثم يترك T2 مهلة قصيرة قبل المثلث حتى لا يغلقا معاً أبداً."),
    inputs: { "I0.0": push(START), "I0.1": stop(STOP) },
    outputs: { "Q0.0": t("Main KM1", "Ligne KM1", "الرئيسي KM1"), "Q0.1": t("Star KM3", "Étoile KM3", "النجمة KM3"), "Q0.2": t("Delta KM2", "Triangle KM2", "المثلث KM2") },
    rungs: [
      rung([[no("I0.0"), no("I0.1")], [no("Q0.0"), no("I0.1")]], "coil", "Q0.0"),
      rung([[no("Q0.0")]], "ton", "T1", 5),
      rung([[no("Q0.0"), nc("T1"), nc("Q0.2")]], "coil", "Q0.1"),
      rung([[no("T1")]], "ton", "T2", 0.5),
      rung([[no("Q0.0"), no("T2"), nc("Q0.1")]], "coil", "Q0.2")
    ]
  },
  counter: {
    title: t("Conveyor with part counter", "Convoyeur avec comptage", "سير ناقل مع عدّاد قطع"),
    note: t("The counter counts rising edges of the sensor. After 5 parts the belt stops until the counter is reset.",
      "Le compteur compte les fronts montants. Après 5 pièces le tapis s'arrête jusqu'à la remise à zéro.",
      "يعد العداد الحواف الصاعدة للحساس، وبعد 5 قطع يتوقف السير حتى تصفير العداد."),
    inputs: { "I0.0": toggle(t("Run switch", "Sélecteur marche", "مفتاح التشغيل")), "I0.1": push(t("Part sensor", "Capteur pièce", "حساس القطعة")), "I0.2": push(t("Reset", "Remise à zéro", "تصفير")) },
    outputs: { "Q0.0": t("Belt motor", "Moteur tapis", "محرك السير"), "Q0.1": t("Box full lamp", "Voyant caisse pleine", "لمبة امتلاء الصندوق") },
    rungs: [
      rung([[no("I0.1")]], "ctu", "C1", 5),
      rung([[no("I0.2")]], "reset", "C1"),
      rung([[no("I0.0"), nc("C1")]], "coil", "Q0.0"),
      rung([[no("C1")]], "coil", "Q0.1")
    ]
  },
  plant_conveyor: {
    plant: "conveyor",
    title: t("Process: conveyor line", "Procédé : convoyeur", "عملية: خط السير الناقل"),
    note: t("The animated belt obeys Q0.0 and its sensor drives I0.2. Press Start; after 5 parts the belt stops until you press New box.",
      "Le tapis animé obéit à Q0.0 et son capteur pilote I0.2. Appuyez sur Marche ; après 5 pièces il s'arrête jusqu'à « Nouvelle caisse ».",
      "السير المتحرك يطيع Q0.0 وحساسه يتحكم في I0.2. اضغط تشغيل، وبعد 5 قطع يتوقف حتى تضغط «صندوق جديد»."),
    inputs: { "I0.0": push(START), "I0.1": stop(STOP), "I0.3": push(t("New box", "Nouvelle caisse", "صندوق جديد")) },
    outputs: { "Q0.0": t("Belt motor", "Moteur tapis", "محرك السير"), "Q0.1": t("Box full lamp", "Voyant caisse pleine", "لمبة امتلاء الصندوق") },
    rungs: [
      rung([[no("I0.0"), no("I0.1")], [no("M0.0"), no("I0.1")]], "coil", "M0.0"),
      rung([[no("I0.2")]], "ctu", "C1", 5),
      rung([[no("I0.3")]], "reset", "C1"),
      rung([[no("M0.0"), nc("C1")]], "coil", "Q0.0"),
      rung([[no("C1")]], "coil", "Q0.1")
    ]
  },
  plant_tank: {
    plant: "tank",
    title: t("Process: water tank", "Procédé : réservoir d'eau", "عملية: خزان الماء"),
    note: t("The inlet valve opens when the level falls under the low sensor and closes at the high sensor. The level sensors are wired to I0.2 and I0.3.",
      "La vanne s'ouvre sous le capteur bas et se ferme au capteur haut. Les capteurs sont sur I0.2 et I0.3.",
      "يفتح صمام الملء عندما ينزل الماء تحت الحساس الأدنى ويغلق عند الحساس الأعلى. الحساسان موصولان بـ I0.2 و I0.3."),
    inputs: { "I0.0": push(START), "I0.1": stop(STOP) },
    outputs: { "Q0.0": t("Inlet valve", "Vanne d'entrée", "صمام الملء") },
    rungs: [
      rung([[no("I0.0"), no("I0.1")], [no("M0.0"), no("I0.1")]], "coil", "M0.0"),
      rung([[no("M0.0"), nc("I0.2")]], "set", "Q0.0"),
      rung([[no("I0.3")], [nc("M0.0")]], "reset", "Q0.0")
    ]
  },
  blinker: {
    title: t("Flashing warning lamp", "Voyant clignotant", "لمبة تحذير وامضة"),
    note: t("Two on-delay timers restart each other: the lamp is on for one second and off for one second.", "Deux temporisateurs se relancent : une seconde allumé, une seconde éteint.", "مؤقتان يعيد كل منهما تشغيل الآخر، فتضيء اللمبة ثانية وتنطفئ ثانية."),
    inputs: { "I0.0": toggle(t("Enable", "Validation", "تفعيل")) },
    outputs: { "Q0.0": t("Warning lamp", "Voyant", "لمبة التحذير") },
    rungs: [
      rung([[no("I0.0"), nc("T2")]], "ton", "T1", 1),
      rung([[no("T1")]], "ton", "T2", 1),
      rung([[no("T1")]], "coil", "Q0.0")
    ]
  }
};

export const restValue = (input) => (input.kind === "stop" ? 1 : 0);
export const VARS = ["I0.0", "I0.1", "I0.2", "I0.3", "Q0.0", "Q0.1", "Q0.2", "Q0.3", "M0.0", "M0.1", "T1", "T2", "C1"];
export const OUT_VARS = { coil: ["Q0.0", "Q0.1", "Q0.2", "Q0.3", "M0.0", "M0.1"], set: ["Q0.0", "Q0.1", "Q0.2", "Q0.3", "M0.0", "M0.1"], reset: ["Q0.0", "Q0.1", "Q0.2", "Q0.3", "M0.0", "M0.1", "T1", "T2", "C1"], ton: ["T1", "T2"], ctu: ["C1"] };
