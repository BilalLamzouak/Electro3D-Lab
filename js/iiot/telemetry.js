// Supervision data from a simulated process: samples, alarms and CSV (pure, unit-tested).
import { t } from "../lessons/svg.js";

export const ALARMS = {
  overflow: t("Tank overflow", "Débordement du réservoir", "فيضان الخزان"),
  high: t("Level above 92 %", "Niveau au-dessus de 92 %", "المستوى أعلى من 92 %"),
  low: t("Level below 10 %", "Niveau sous 10 %", "المستوى أقل من 10 %"),
  sensors: t("High sensor on while low sensor off (inconsistent)", "Capteur haut actif, capteur bas inactif (incohérent)", "الحساس الأعلى مفعّل والأدنى لا (تناقض)"),
  stalled: t("Motor commanded but no part delivered for 20 s", "Moteur commandé mais aucune pièce depuis 20 s", "المحرك مأمور بالعمل ولا قطعة منذ 20 s"),
  blocked: t("Part sensor on for more than 4 s", "Capteur pièce actif plus de 4 s", "حساس القطعة مفعّل أكثر من 4 s")
};

export const newLog = () => ({ time: 0, samples: [], events: [], active: {}, idle: 0, held: 0, made: 0 });

const LIMIT = 600; // one minute at 10 samples per second

export function record(log, plant, bits, dt = 0.1) {
  log.time = Math.round((log.time + dt) * 10) / 10;
  let now;
  if (plant.kind === "tank") {
    log.samples.push({ t: log.time, level: Math.round(plant.level * 10) / 10, out: bits["Q0.0"] ? 1 : 0 });
    now = { overflow: plant.overflow, high: plant.level > 92, low: plant.level < 10, sensors: Boolean(bits["I0.3"] && !bits["I0.2"]) };
  } else {
    log.idle = bits["Q0.0"] && plant.made === log.made ? log.idle + dt : 0;
    log.made = plant.made;
    log.held = bits["I0.2"] ? log.held + dt : 0;
    log.samples.push({ t: log.time, made: plant.made, out: bits["Q0.0"] ? 1 : 0 });
    now = { stalled: log.idle > 20, blocked: log.held > 4 };
  }
  if (log.samples.length > LIMIT) log.samples.shift();
  for (const [id, on] of Object.entries(now)) {
    if (Boolean(log.active[id]) === Boolean(on)) continue;
    log.active[id] = Boolean(on);
    log.events.unshift({ t: log.time, id, on: Boolean(on) });
  }
  log.events.length = Math.min(log.events.length, 50);
  return log;
}

export function toCsv(log) {
  if (!log.samples.length) return "";
  const keys = Object.keys(log.samples[0]);
  return [keys.join(","), ...log.samples.map((s) => keys.map((k) => s[k]).join(","))].join("\n");
}
