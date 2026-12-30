// Hands-on tools inside a 3D scene: a knife switch you can click, and a two-probe voltmeter.
import * as THREE from "three";
import { createBindingNode, rod } from "./parts.js";
import { potential } from "./probe-math.js";

const V3 = THREE.Vector3;
const TEXT = {
  en: { open: "⏻ Open switch", close: "⏻ Close switch", meter: "Voltmeter", isOpen: "Circuit open: I = 0 A. Panel values are for the closed circuit.",
    red: "Tap a ring for the red probe (+)", black: "Now tap a ring for the black probe (−)" },
  fr: { open: "⏻ Ouvrir", close: "⏻ Fermer", meter: "Voltmètre", isOpen: "Circuit ouvert : I = 0 A. Les valeurs du panneau concernent le circuit fermé.",
    red: "Touchez un anneau pour la sonde rouge (+)", black: "Puis un anneau pour la sonde noire (−)" },
  ar: { open: "⏻ افتح القاطع", close: "⏻ أغلق القاطع", meter: "فولتميتر", isOpen: "الدائرة مفتوحة: I = 0 A. قيم اللوحة تخص الدائرة المغلقة.",
    red: "المس حلقة للمجس الأحمر (+)", black: "الآن المس حلقة للمجس الأسود (−)" }
};

function knifeSwitch(left, right) {
  const group = new THREE.Group();
  group.add(createBindingNode(left, 0xe0b553, 0.09), createBindingNode(right, 0xe0b553, 0.09));
  const lever = new THREE.Group();
  lever.position.copy(left);
  const span = right.x - left.x;
  lever.add(rod(new V3(0, 0.07, 0), new V3(span, 0.07, 0), 0.045, new THREE.MeshStandardMaterial({ color: 0xd9894a, metalness: 0.9, roughness: 0.25 })));
  lever.add(rod(new V3(span * 0.62, 0.07, 0), new V3(span * 0.9, 0.07, 0), 0.085, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })));
  group.add(lever);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(span + 0.3, 0.6, 0.55), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.copy(left).add(new V3(span / 2, 0.2, 0));
  hit.userData.action = { type: "switch" };
  group.add(hit);
  return { group, hit, set: (open) => { lever.rotation.z = open ? 0.75 : 0; } };
}

function ring(at, index) {
  const group = new THREE.Group();
  group.position.copy(at);
  const mark = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 32), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.action = { type: "probe", index };
  group.add(mark, hit);
  return { group, hit, mark };
}

function probeTip(color) {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color, roughness: 0.35, emissive: color, emissiveIntensity: 0.25 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xd7dee8, metalness: 0.9, roughness: 0.25 });
  group.add(rod(new V3(0, 0, 0), new V3(0, 0.22, 0), 0.022, metal), rod(new V3(0, 0.22, 0), new V3(0, 0.75, 0), 0.07, body));
  group.visible = false;
  return group;
}

export class SceneTools {
  constructor(engine) {
    this.engine = engine;
    this.lang = "en";
    this.spec = null;
    this.ray = new THREE.Raycaster();

    const panel = (this.panel = document.createElement("div"));
    panel.className = "sim-tools";
    panel.hidden = true;
    panel.innerHTML = `<div class="sim-buttons"><button type="button" data-act="switch"></button><button type="button" data-act="meter" aria-pressed="false"></button></div><div class="sim-probes" role="group"></div><output aria-live="polite"></output>`;
    engine.container.appendChild(panel);
    panel.querySelector('[data-act="switch"]').addEventListener("click", () => this.toggleSwitch());
    panel.querySelector('[data-act="meter"]').addEventListener("click", () => {
      this.meter = !this.meter;
      this.picked = [];
      this.render();
    });

    // A click is a press and release without dragging, so orbiting the camera never flips the switch
    const canvas = engine.renderer.domElement;
    let down = null;
    canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener("pointerup", (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
      const action = this.pick(e);
      if (action?.type === "switch") this.toggleSwitch();
      else if (action?.type === "probe") this.probe(action.index);
    });
    canvas.addEventListener("pointermove", (e) => { canvas.style.cursor = !e.buttons && this.pick(e) ? "pointer" : ""; });
  }

  pick(e) {
    if (!this.spec) return null;
    const box = this.engine.renderer.domElement.getBoundingClientRect();
    const point = new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    this.ray.setFromCamera(point, this.engine.camera);
    const targets = [this.knife.hit, ...(this.meter ? this.rings.map((r) => r.hit) : [])];
    // Probe rings win over the switch body where the two overlap
    const hits = this.ray.intersectObjects(targets, false).map((h) => h.object.userData.action);
    return hits.find((a) => a.type === "probe") || hits[0] || null;
  }

  /** spec: { switchFrom, switchTo, points: [{ at, closed, neg }] } or null for scenes without tools. */
  attach(spec) {
    this.spec = spec;
    this.open = false;
    this.meter = false;
    this.picked = [];
    if (spec) {
      this.knife = knifeSwitch(spec.switchFrom, spec.switchTo);
      this.rings = spec.points.map((p, i) => ring(p.at, i));
      this.tips = [probeTip(0xef4444), probeTip(0x111827)];
      this.engine.root.add(this.knife.group, ...this.rings.map((r) => r.group), ...this.tips);
    }
    this.panel.hidden = !spec;
    this.render();
  }

  toggleSwitch() {
    this.open = !this.open;
    this.render();
  }

  probe(index) {
    this.picked = this.picked.length === 1 ? [this.picked[0], index] : [index];
    this.render();
  }

  render() {
    this.engine.container.parentElement?.classList.toggle("circuit-open", !!(this.spec && this.open));
    if (!this.spec) return;
    const T = TEXT[this.lang];
    this.knife.set(this.open);
    this.rings.forEach((r) => { r.group.visible = this.meter; });
    this.tips.forEach((tip, k) => {
      const i = this.picked[k];
      tip.visible = this.meter && i !== undefined;
      if (tip.visible) tip.position.copy(this.spec.points[i].at);
    });
    this.panel.querySelector('[data-act="switch"]').textContent = this.open ? T.close : T.open;
    const meterButton = this.panel.querySelector('[data-act="meter"]');
    meterButton.textContent = T.meter;
    meterButton.setAttribute("aria-pressed", String(this.meter));

    const probes = this.panel.querySelector(".sim-probes");
    probes.hidden = !this.meter;
    probes.setAttribute("aria-label", T.meter);
    // Built once per scene so keyboard focus survives a click
    if (probes.childElementCount !== this.spec.points.length) {
      probes.replaceChildren(...this.spec.points.map((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = i + 1;
        b.addEventListener("click", () => this.probe(i));
        return b;
      }));
    }
    [...probes.children].forEach((b, i) => {
      b.setAttribute("aria-label", `${T.meter} ${i + 1}`);
      b.setAttribute("aria-pressed", String(this.picked.includes(i)));
    });

    let text = "";
    if (this.meter) {
      const [a, b] = this.picked.map((i) => potential(this.spec.points[i], this.engine.state, this.open));
      if (a === undefined) text = T.red;
      else if (b === undefined) text = T.black;
      else text = `V = ${(Math.abs(a - b) < 5e-3 ? 0 : a - b).toFixed(2)} V`;
    }
    const out = this.panel.querySelector("output");
    out.textContent = [text, this.open ? T.isOpen : ""].filter(Boolean).join("  ·  ");
    out.hidden = !out.textContent;
  }
}
