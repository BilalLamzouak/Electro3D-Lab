// Tiny schematic drawing kit for the advanced lessons.
export const t = (en, fr, ar) => ({ en, fr, ar });
export const n = (x, d = 2) => (Number.isFinite(x) ? +x.toFixed(d) : "∞");

export const svg = (body, w = 520, h = 240) => `<svg viewBox="0 0 ${w} ${h}" class="ls-svg" role="img">${body}</svg>`;
export const wire = (...pts) => `<polyline class="w" points="${pts.map((p) => p.join(",")).join(" ")}"/>`;
export const live = (on, ...pts) => `<polyline class="w${on ? " on" : ""}" points="${pts.map((p) => p.join(",")).join(" ")}"/>`;
export const dot = (x, y) => `<circle class="dot" cx="${x}" cy="${y}" r="3.5"/>`;
export const text = (x, y, s, anchor = "middle", cls = "") => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${s}</text>`;
export const box = (x, y, w, h, cls = "") => `<rect class="c ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
export const ground = (x, y) => `<path class="w" d="M${x} ${y}v10m-12 0h24m-18 6h12m-8 6h4"/>`;

/** Resistor between two points on a horizontal or vertical line. */
export function res(x1, y1, x2, y2, label) {
  const vert = x1 === x2;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const body = vert ? box(mx - 9, my - 22, 18, 44) : box(mx - 22, my - 9, 44, 18);
  const leads = vert ? wire([x1, y1], [mx, my - 22]) + wire([mx, my + 22], [x2, y2]) : wire([x1, y1], [mx - 22, my]) + wire([mx + 22, my], [x2, y2]);
  return leads + body + (vert ? text(mx + 14, my + 4, label, "start") : text(mx, my - 15, label));
}

/** DC source drawn on a vertical line, + on top. */
export const source = (x, y1, y2, label) => {
  const m = (y1 + y2) / 2;
  return `${wire([x, y1], [x, m - 18])}${wire([x, m + 18], [x, y2])}<circle class="c" cx="${x}" cy="${m}" r="18"/><path class="w" d="M${x - 6} ${m - 7}h12m-6 -6v12M${x - 6} ${m + 9}h12"/>${text(x - 24, m + 4, label, "end")}`;
};

export const lamp = (x, y, on) => `<circle class="c${on ? " glow" : ""}" cx="${x}" cy="${y}" r="15"/><path class="w" d="M${x - 10} ${y - 10}l20 20m0 -20l-20 20"/>`;
