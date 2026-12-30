// Learning path: prerequisites between modules (pure, unit-tested).
/** What to know before each of the 3D modules. */
export const MODULE_REQUIRES = {
  ohm: [], power: ["ohm"], kirchhoff: ["ohm"], series_parallel: ["kirchhoff"], voltage_divider: ["series_parallel"],
  capacitor_rc: ["voltage_divider"], faraday: ["ohm"], ac_power: ["power"], transformer: ["faraday", "ac_power"],
  rlc_series: ["capacitor_rc", "faraday", "ac_power"], three_phase: ["ac_power"], diode_rectifier: ["ohm"],
  bridge_rectifier: ["diode_rectifier"], cap_filter: ["bridge_rectifier", "capacitor_rc"], zener_regulator: ["diode_rectifier", "voltage_divider"],
  dc_motor: ["faraday", "power"], star_delta: ["three_phase"], solar_pv: ["power"]
};

/** items: [{ id, title, done, requires, level, kind }] in teaching order; the first open one with all prerequisites met. */
export const nextStep = (items) => {
  const done = new Set(items.filter((i) => i.done).map((i) => i.id));
  return items.find((i) => !i.done && i.requires.every((r) => done.has(r))) || null;
};
