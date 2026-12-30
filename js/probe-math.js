// Potentials for the in-scene voltmeter (pure, unit-tested). The switch sits in the return wire.

/** Source voltage from a module's computed state. */
export const sourceVoltage = (s) => s.V ?? (s.mode === "parallel" ? s.V1 : (s.V1 || 0) + (s.V2 || 0));

/**
 * point: { closed: (state) => volts, neg: true if it stays tied to the battery's − terminal }
 * With the switch open no current flows, so everything on the + side floats up to the source voltage.
 */
export const potential = (point, state, open) =>
  open ? (point.neg ? 0 : sourceVoltage(state)) : point.closed(state);

/** What the circuit does with the switch open: no current, no drop across any load. */
export const openState = (s) => ({ ...s, I: 0, I1: 0, I2: 0, Itot: 0, P: 0, Ptot: 0, V1: 0, V2: 0 });
