// Simulated processes driven by the controller outputs (pure, unit-tested).
import { t } from "../lessons/svg.js";

export const FAULTS = {
  conveyor: {
    none: t("No fault", "Aucun défaut", "لا يوجد عطل"),
    sensor_dead: t("Part sensor I0.2 never switches", "Le capteur I0.2 ne commute jamais", "حساس القطعة I0.2 لا يشتغل أبداً"),
    sensor_stuck: t("Part sensor I0.2 stuck at 1", "Capteur I0.2 bloqué à 1", "حساس I0.2 عالق على 1"),
    motor: t("Belt motor does not turn", "Le moteur du tapis ne tourne pas", "محرك السير لا يدور"),
    stop_wire: t("Broken wire on the stop button", "Fil coupé sur le bouton d'arrêt", "سلك زر الإيقاف مقطوع")
  },
  tank: {
    none: t("No fault", "Aucun défaut", "لا يوجد عطل"),
    low_dead: t("Low level sensor I0.2 stuck at 0", "Capteur bas I0.2 bloqué à 0", "حساس المستوى الأدنى I0.2 عالق على 0"),
    high_dead: t("High level sensor I0.3 stuck at 0", "Capteur haut I0.3 bloqué à 0", "حساس المستوى الأعلى I0.3 عالق على 0"),
    valve: t("Inlet valve does not open", "La vanne d'entrée ne s'ouvre pas", "صمام الملء لا يفتح"),
    stop_wire: t("Broken wire on the stop button", "Fil coupé sur le bouton d'arrêt", "سلك زر الإيقاف مقطوع")
  }
};

export const newPlant = (kind) => kind === "tank"
  ? { kind, fault: "none", level: 40, demand: 6, filling: false, overflow: false }
  : { kind, fault: "none", parts: [], next: 0.5, made: 0, running: false };

export const SENSOR_AT = 62;   // position of the part sensor, % of belt
const BELT_SPEED = 22;         // % per second
const FILL_RATE = 14;          // % per second

/** Advances the process by dt seconds using outputs `q`. Mutates `plant`. */
export function stepPlant(plant, q, dt) {
  if (plant.kind === "tank") {
    plant.filling = Boolean(q["Q0.0"]) && plant.fault !== "valve";
    const level = plant.level + ((plant.filling ? FILL_RATE : 0) - plant.demand) * dt;
    plant.overflow = level > 100;
    plant.level = Math.min(100, Math.max(0, level));
    return plant;
  }
  plant.running = Boolean(q["Q0.0"]) && plant.fault !== "motor";
  if (!plant.running) return plant;
  plant.next -= dt;
  if (plant.next <= 0) { plant.parts.push(0); plant.next = 2.2; }
  plant.parts = plant.parts.map((x) => x + BELT_SPEED * dt).filter((x) => {
    if (x < 100) return true;
    plant.made++;
    return false;
  });
  return plant;
}

/** Sensor bits as the controller sees them, faults included. */
export function sensors(plant) {
  const f = plant.fault;
  const out = f === "stop_wire" ? { "I0.1": 0 } : {};
  if (plant.kind === "tank") {
    out["I0.2"] = f !== "low_dead" && plant.level > 20 ? 1 : 0;
    out["I0.3"] = f !== "high_dead" && plant.level > 85 ? 1 : 0;
  } else {
    const seen = plant.parts.some((x) => Math.abs(x - SENSOR_AT) < 5);
    out["I0.2"] = f === "sensor_stuck" || (f !== "sensor_dead" && seen) ? 1 : 0;
  }
  return out;
}

export const faultList = (kind) => Object.keys(FAULTS[kind]).filter((f) => f !== "none");
