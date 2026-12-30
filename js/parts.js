// Electro3D Lab — 3D component library: wires, terminals and electronic parts.
import * as THREE from "three";
import { resistorBands } from "./bands.js";

export const BENCH_Y = -0.75;
const V3 = THREE.Vector3;
const UP = new V3(0, 1, 0);

const std = (color, roughness, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const gloss = (color, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.2, ...extra });
const tin = () => std(0xd7dee8, 0.26, 0.92);
const brass = () => std(0xd9a94c, 0.28, 0.92);

function shadowed(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Cylinder running from point a to point b. */
export function rod(a, b, radius, material, sides = 20) {
  const dir = new V3().subVectors(b, a);
  const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), sides), material));
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  return mesh;
}

/** Straight runs joined by rounded bends, like a real formed wire. */
function routedPath(points, bend) {
  const path = new THREE.CurvePath();
  let from = points[0].clone();
  for (let k = 1; k < points.length - 1; k++) {
    const corner = points[k];
    const inDir = new V3().subVectors(points[k - 1], corner);
    const outDir = new V3().subVectors(points[k + 1], corner);
    const r = Math.min(bend, inDir.length() / 2, outDir.length() / 2);
    const start = corner.clone().addScaledVector(inDir.normalize(), r);
    const end = corner.clone().addScaledVector(outDir.normalize(), r);
    if (from.distanceTo(start) > 1e-4) path.add(new THREE.LineCurve3(from, start));
    path.add(new THREE.QuadraticBezierCurve3(start, corner.clone(), end));
    from = end;
  }
  path.add(new THREE.LineCurve3(from, points[points.length - 1].clone()));
  return path;
}

/** Insulated cable with metal ferrules at both ends. Returns { mesh, curve }. */
export function makeWireTube(points, radius = 0.068, color = 0x5f7d9e, emissive = 0x000000, emissiveIntensity = 0, ferrules = true) {
  const curve = routedPath(points, 0.24);
  const insulation = gloss(color, { emissive, emissiveIntensity: emissiveIntensity * 0.7 });
  const mesh = shadowed(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(96, Math.round(curve.getLength() * 28)), radius, 16, false), insulation));
  if (ferrules) {
    const metal = tin();
    [[0, 1], [1, -1]].forEach(([u, sign]) => {
      const end = curve.getPointAt(u);
      const inward = curve.getTangentAt(u).multiplyScalar(sign);
      mesh.add(rod(end, end.clone().addScaledVector(inward, 0.16), radius * 1.22, metal, 16));
    });
  }
  return { mesh, curve };
}

/** Screw terminal on an insulating standoff that stands on the bench. */
export function createBindingNode(pos, color = 0xd9a94c, radius = 0.12, post = true) {
  const g = new THREE.Group();
  const metal = std(color, 0.28, 0.92);
  g.add(shadowed(new THREE.Mesh(new THREE.SphereGeometry(radius * 0.92, 22, 18), metal)));
  const washer = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.95, radius * 0.22, 10, 24), metal);
  washer.rotation.x = Math.PI / 2;
  g.add(washer);
  const height = pos.y - BENCH_Y;
  if (post && height > 0.3) {
    const plastic = std(0x2b364a, 0.55, 0.15);
    g.add(rod(new V3(0, -height, 0), new V3(0, -radius * 0.6, 0), 0.034, plastic, 12));
    const foot = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.07, 20), plastic));
    foot.position.y = -height + 0.035;
    g.add(foot);
  }
  g.position.copy(pos);
  return g;
}

function withTerminals(group, terminals) {
  group.userData.terminals = terminals;
  group.getTerminalWorldPosition = (name) => {
    group.updateMatrixWorld(true);
    const local = terminals[name];
    return local ? local.clone().applyMatrix4(group.matrixWorld) : group.position.clone();
  };
  return group;
}

/** Axial resistor along X with colour bands that follow its value. */
export function createResistor(length = 1.65, radius = 0.25, ohms = 1000) {
  const group = new THREE.Group();
  const h = length / 2;
  // "dog-bone" profile: swollen ends, slimmer waist
  const profile = [[0, -h - 0.1], [0.55, -h - 0.08], [0.95, -h + 0.02], [1.08, -h + 0.16], [1.06, -h + 0.26], [0.86, -h + 0.4],
    [0.86, h - 0.4], [1.06, h - 0.26], [1.08, h - 0.16], [0.95, h - 0.02], [0.55, h + 0.08], [0, h + 0.1]]
    .map(([r, y]) => new THREE.Vector2(r * radius, y));
  const bodyMat = gloss(0xd9b98a, { emissive: 0xff3b00, emissiveIntensity: 0 });
  const bodyGeo = new THREE.LatheGeometry(profile, 40);
  bodyGeo.rotateZ(-Math.PI / 2);
  group.add(shadowed(new THREE.Mesh(bodyGeo, bodyMat)));

  const slots = [[-h + 0.2, 1.1], [-h + 0.43, 0.88], [-h + 0.64, 0.88], [h - 0.2, 1.1]];
  const bandMats = slots.map(([x, r]) => {
    const mat = gloss(0x111111, { metalness: 0.2 });
    const geo = new THREE.CylinderGeometry(radius * r * 1.015, radius * r * 1.015, Math.min(0.12, length * 0.075), 40, 1, true);
    geo.rotateZ(Math.PI / 2);
    const band = new THREE.Mesh(geo, mat);
    band.position.x = x;
    group.add(band);
    return mat;
  });
  let shown = null;
  const setValue = (value) => {
    if (value === shown) return;
    shown = value;
    resistorBands(value).forEach((c, k) => bandMats[k].color.setHex(c));
  };
  setValue(ohms);

  const lead = tin();
  const end = h + 0.42;
  [-1, 1].forEach((s) => group.add(rod(new V3(s * h, 0, 0), new V3(s * end, 0, 0), 0.036, lead, 14)));
  withTerminals(group, { A: new V3(-end, 0, 0), B: new V3(end, 0, 0) });
  return { group, bodyMat, setValue };
}

/** Diode from anode a to cathode b. The band marks the cathode. */
export function createDiode(a, b, { bodyColor = 0x1b2028, bandColor = 0xd9e1ea, radius = 0.2, length = 0.8 } = {}) {
  const group = new THREE.Group();
  const dir = new V3().subVectors(b, a).normalize();
  const mid = new V3().addVectors(a, b).multiplyScalar(0.5);
  const at = (d) => mid.clone().addScaledVector(dir, d);
  const material = gloss(bodyColor, { emissive: 0x000000, emissiveIntensity: 0 });
  const lead = tin();
  group.add(rod(a, at(-length / 2), 0.036, lead, 14), rod(at(length / 2), b, 0.036, lead, 14));
  group.add(rod(at(-length / 2), at(length / 2), radius, material, 32));
  [-1, 1].forEach((s) => group.add(rod(at(s * length / 2), at(s * (length / 2 + 0.05)), radius * 0.82, material, 32)));
  group.add(rod(at(length * 0.22), at(length * 0.38), radius * 1.03, std(bandColor, 0.3, 0.6), 32));
  return { group, material };
}

/** Radial electrolytic capacitor standing upright, with + and − leads. */
export function createElectrolytic(radius = 0.6, height = 1.6) {
  const group = new THREE.Group();
  const sleeve = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 48), gloss(0x17408f)));
  const groove = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.04, 10, 48), gloss(0x0d285c));
  groove.rotation.x = Math.PI / 2;
  groove.position.y = -height / 2 + 0.22;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.008, radius * 1.008, height * 0.98, 16, 1, true, -0.28, 0.56), std(0xcfd8e6, 0.4));
  const marks = std(0x17233a, 0.5);
  [-0.4, 0, 0.4].forEach((y) => {
    const minus = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.02), marks);
    minus.position.set(0, y * height, radius * 1.012);
    group.add(minus);
  });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.04, 48), tin());
  lid.position.y = height / 2 + 0.01;
  const vent = std(0x596579, 0.5, 0.7);
  [0, Math.PI / 2].forEach((r) => {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.2, 0.012, 0.035), vent);
    slot.position.y = height / 2 + 0.035;
    slot.rotation.y = r + Math.PI / 4;
    group.add(slot);
  });
  group.add(sleeve, groove, stripe, lid);
  return group;
}

/** Parallel-plate capacitor centred at the origin, plates facing X. */
export function createPlateCapacitor(gap, height, depth, dielectricMat) {
  const group = new THREE.Group();
  const metal = std(0xc9d3e0, 0.3, 0.85);
  [-1, 1].forEach((s) => {
    const plate = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.09, height, depth), metal));
    plate.position.x = (s * gap) / 2;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry), new THREE.LineBasicMaterial({ color: 0xf1f5f9 }));
    plate.add(edges);
    group.add(plate);
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(gap - 0.14, height * 0.86, depth * 0.86), dielectricMat);
  group.add(slab);
  return { group, slab };
}

/** Helical winding between a and b with straight leads to the two ends. */
export function createCoil(a, b, { turns = 8, radius = 0.3, wire = 0.042, color = 0xd97a2b, lead = 0.18, core = true } = {}) {
  const group = new THREE.Group();
  const dir = new V3().subVectors(b, a);
  const length = dir.length();
  dir.normalize();
  const side = Math.abs(dir.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
  const u = new V3().crossVectors(dir, side).normalize();
  const v = new V3().crossVectors(dir, u);
  const span = length - 2 * lead;
  const points = [a.clone(), a.clone().addScaledVector(dir, lead * 0.6)];
  const steps = turns * 24;
  for (let k = 0; k <= steps; k++) {
    const f = k / steps;
    const ang = f * turns * Math.PI * 2;
    const r = radius * Math.min(1, f * turns * 2, (1 - f) * turns * 2);
    points.push(a.clone().addScaledVector(dir, lead + f * span)
      .addScaledVector(u, Math.cos(ang) * r).addScaledVector(v, Math.sin(ang) * r));
  }
  points.push(b.clone().addScaledVector(dir, -lead * 0.6), b.clone());
  const copper = std(color, 0.24, 0.9, { emissive: 0x431d05, emissiveIntensity: 0.35 });
  group.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), steps * 2, wire, 10, false), copper)));
  if (core) {
    group.add(rod(a.clone().addScaledVector(dir, lead), b.clone().addScaledVector(dir, -lead), radius * 0.62, std(0x3b465a, 0.45, 0.7)));
  }
  return group;
}

/** E27-style lamp: threaded brass base (same footprint as before) and a pear-shaped glass envelope. */
export function createBulb() {
  const group = new THREE.Group();
  const metal = brass();
  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.34, 32), metal));
  base.position.y = 0.21;
  group.add(base);
  for (let k = 0; k < 5; k++) {
    const thread = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.024, 10, 32), metal);
    thread.rotation.x = Math.PI / 2 + 0.05;
    thread.position.y = 0.08 + k * 0.065;
    group.add(thread);
  }
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.1, 0.09, 24), std(0x111827, 0.4, 0.3));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), tin());
  tip.position.y = -0.045;
  group.add(foot, tip);

  const support = tin();
  [-1, 1].forEach((s) => group.add(rod(new V3(s * 0.05, 0.38, 0), new V3(s * 0.15, 0.82, 0), 0.011, support, 8)));
  const filamentMat = std(0xffb703, 0.3, 0.1, { emissive: 0xffb703, emissiveIntensity: 1.4 });
  const coil = [];
  for (let k = 0; k <= 120; k++) {
    const f = k / 120;
    coil.push(new V3(-0.15 + 0.3 * f, 0.82 + Math.sin(f * Math.PI * 2 * 9) * 0.035, Math.cos(f * Math.PI * 2 * 9) * 0.035));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 240, 0.012, 6, false), filamentMat));

  const profile = [[0.24, 0.37], [0.24, 0.45], [0.29, 0.55], [0.4, 0.68], [0.47, 0.82], [0.48, 0.93], [0.44, 1.07], [0.34, 1.18], [0.19, 1.25], [0, 1.27]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff6d8, emissive: 0xffc83d, emissiveIntensity: 0.32, roughness: 0.03, clearcoat: 1,
    transparent: true, opacity: 0.34, depthWrite: false
  });
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 48), glassMat));

  const light = new THREE.PointLight(0xffcf55, 1.5, 9);
  light.position.y = 0.82;
  group.add(light);
  return { group, glassMat, filamentMat, light };
}
