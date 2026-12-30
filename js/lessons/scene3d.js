// Builds a 3D bench from a lesson's schematic, so it follows the sliders like the flat drawing does.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { makeWireTube, createBindingNode, createResistor, rod } from "../parts.js";

const S = 1 / 80; // schematic units to scene units
let view = null;

export function dispose3d() {
  if (!view) return;
  view.renderer.setAnimationLoop(null);
  view.controls.dispose();
  view.clear();
  view.renderer.dispose();
  view.renderer.forceContextLoss();
  view.renderer.domElement.remove();
  view = null;
}

function createView(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2, 4, 5);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 100);
  camera.position.set(1.8, -2.2, 6);
  const root = new THREE.Group();
  scene.add(root);
  host.appendChild(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 14;
  const clear = () => {
    root.traverse((o) => {
      o.geometry?.dispose();
      [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); });
    });
    root.clear();
  };
  renderer.setAnimationLoop(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return; // hidden view: nothing to draw
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    controls.update();
    renderer.render(scene, camera);
  });
  return { host, renderer, root, controls, clear };
}

function label(text, color) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = "700 34px Inter, Cairo, sans-serif";
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(text).width) + 12;
  canvas.height = 48;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(text, 6, 25);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set((canvas.width / 48) * 0.2, 0.2, 1);
  return sprite;
}

/** Reads the drawn SVG and rebuilds every wire, part and label as a solid object. */
export function show3d(host, svgEl) {
  if (view?.host !== host) { dispose3d(); view = createView(host); }
  view.clear();
  const { root } = view;
  const [, , W, H] = svgEl.getAttribute("viewBox").split(/\s+/).map(Number);
  const at = (x, y, z = 0) => new THREE.Vector3((x - W / 2) * S, (H / 2 - y) * S, z);
  const ink = getComputedStyle(host).color;
  const num = (el, name) => Number(el.getAttribute(name));
  const solid = (color, glow = 0) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.45, metalness: 0.2 });
  const add = (mesh) => root.add(mesh);
  const run = (points, on) => {
    for (let i = 1; i < points.length; i++) {
      if (points[i - 1].distanceTo(points[i]) > 1e-3) add(rod(points[i - 1], points[i], 0.028, solid(on ? 0x22c55e : 0x94a3b8, on ? 0.7 : 0), 10));
    }
  };

  svgEl.querySelectorAll("polyline").forEach((el) => {
    const pts = el.getAttribute("points").trim().split(/\s+/).map((p) => at(...p.split(",").map(Number)));
    run(pts, el.classList.contains("on"));
  });
  // paths are sampled along their length; a jump between subpaths is not a wire
  svgEl.querySelectorAll("path").forEach((el) => {
    el.getAttribute("d").split(/(?=M)/).forEach((d) => {
      const part = document.createElementNS("http://www.w3.org/2000/svg", "path");
      part.setAttribute("d", d.startsWith("m") ? d.replace("m", "M") : d);
      svgEl.appendChild(part);
      const length = part.getTotalLength();
      const steps = Math.max(1, Math.ceil(length / 4));
      let last = null;
      for (let i = 0; i <= steps; i++) {
        const p = part.getPointAtLength((length * i) / steps);
        if (last && Math.hypot(p.x - last.x, p.y - last.y) <= 6) add(rod(at(last.x, last.y), at(p.x, p.y), 0.024, solid(el.classList.contains("on") ? 0x22c55e : 0x94a3b8), 8));
        last = p;
      }
      part.remove();
    });
  });
  svgEl.querySelectorAll("rect").forEach((el) => {
    const x = num(el, "x"), y = num(el, "y"), w = num(el, "width"), h = num(el, "height");
    const long = Math.max(w, h), short = Math.min(w, h);
    if (long === 44 && short === 18) { // the schematic's resistor symbol
      const r = createResistor(long * S, short * S * 0.6, 1000);
      r.group.position.copy(at(x + w / 2, y + h / 2));
      if (h > w) r.group.rotation.z = Math.PI / 2;
      add(r.group);
      return;
    }
    const box = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, 0.3), solid(el.classList.contains("glow") ? 0x22c55e : 0x334155, el.classList.contains("glow") ? 0.6 : 0.1));
    box.position.copy(at(x + w / 2, y + h / 2, -0.16));
    add(box);
  });
  svgEl.querySelectorAll("circle").forEach((el) => {
    const r = num(el, "r"), p = at(num(el, "cx"), num(el, "cy"));
    if (el.classList.contains("dot")) { add(createBindingNode(p, 0xe0b553, 0.07, false)); return; }
    const glow = el.classList.contains("glow");
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r * S, 24, 18), solid(glow ? 0xfbbf24 : 0x2563eb, glow ? 1 : 0.15));
    ball.scale.z = 0.7;
    ball.position.copy(p).z = -r * S * 0.75;
    add(ball);
  });
  svgEl.querySelectorAll("text").forEach((el) => {
    const s = label(el.textContent, ink);
    const half = s.scale.x / 2, anchor = el.getAttribute("text-anchor");
    s.position.copy(at(num(el, "x"), num(el, "y") - 4, 0.25));
    s.position.x += anchor === "start" ? half : anchor === "end" ? -half : 0;
    add(s);
  });
}
