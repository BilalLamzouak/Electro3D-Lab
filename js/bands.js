// 4-band resistor colour code (pure, unit-tested): digit, digit, multiplier, tolerance (gold, 5%).
const DIGITS = [0x111111, 0x7b3f00, 0xd62828, 0xf77f00, 0xffd60a, 0x2b9348, 0x1d4ed8, 0x8338ec, 0x8d99ae, 0xf8f9fa];
const GOLD = 0xd4af37;
const SILVER = 0xc0c0c0;

export function resistorBands(ohms) {
  const r = Math.max(0.1, Number(ohms) || 0.1);
  let exp = Math.floor(Math.log10(r)) - 1;
  let two = Math.round(r / 10 ** exp);
  if (two >= 100) { two = Math.round(two / 10); exp += 1; }
  const mult = exp === -1 ? GOLD : exp === -2 ? SILVER : DIGITS[Math.min(9, exp)];
  return [DIGITS[Math.floor(two / 10)], DIGITS[two % 10], mult, GOLD];
}
