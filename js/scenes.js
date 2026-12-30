import * as THREE from "three";
import { SceneTools } from "./interact.js";
import { openState } from "./probe-math.js";
import { setCanvasLang, tc } from "./i18n/canvas.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  BENCH_Y, rod, makeWireTube, createBindingNode, createResistor, createBulb, createDiode,
  createElectrolytic, createPlateCapacitor, createCoil
} from "./parts.js";

function makeBrushedMetalTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#b8c4d4";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 165 + Math.floor(Math.sin(y * 0.7) * 14 + (Math.random() - 0.5) * 24);
    ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeLaminationTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  for (let y = 0; y < 256; y += 8) {
    const shade = (y / 8) % 2 === 0 ? 115 : 88;
    ctx.fillStyle = `rgb(${shade},${shade + 6},${shade + 14})`;
    ctx.fillRect(0, y, 256, 7);
    ctx.fillStyle = "#2b3648";
    ctx.fillRect(0, y + 7, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeBenchSurfaceTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, "#152338");
  grad.addColorStop(0.75, "#0d1727");
  grad.addColorStop(1, "#08101c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const sharedMetalTex = makeBrushedMetalTexture();
const sharedLamTex = makeLaminationTexture();
const sharedBenchTex = makeBenchSurfaceTexture();

function makeGlowMaterial(color, intensity = 1.1) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.2,
    metalness: 0.15
  });
}

function makeSpriteLabel(text, color = "#e2f1ff", bg = "rgba(7, 13, 24, 0.84)") {
  text = tc(text);
  const canvas = document.createElement("canvas");
  const tmpCtx = canvas.getContext("2d");
  tmpCtx.font = "700 30px Inter, Arial, sans-serif";
  const textW = Math.ceil(tmpCtx.measureText(text).width);
  canvas.width = Math.max(220, textW + 72);
  canvas.height = 80;
  const ctx = canvas.getContext("2d");

  // Rounded pill background
  const r = 18;
  ctx.fillStyle = bg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, 60, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = "700 30px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, 41);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const aspect = canvas.width / canvas.height;
  sprite.scale.set(0.42 * aspect, 0.42, 1);
  return sprite;
}

function makeElectronHaloTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(56,189,248,0.85)");
  grad.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

const sharedHaloTex = makeElectronHaloTexture();

function createElectrons(count, color = 0x38bdf8, radius = 0.095) {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(radius, 14, 14);
  const mat = makeGlowMaterial(color, 1.8);
  const haloMat = new THREE.SpriteMaterial({
    map: sharedHaloTex,
    color,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const items = [];
  for (let i = 0; i < count; i++) {
    const holder = new THREE.Group();
    const core = new THREE.Mesh(geo, mat);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(radius * 5.2, radius * 5.2, 1);
    holder.add(core, halo);
    group.add(holder);
    items.push({ mesh: holder, t: i / count });
  }
  return { group, items };
}

function createBattery(height = 1.65) {
  const group = new THREE.Group();
  const radius = 0.54;
  const topH = height * 0.44;
  const botH = height * 0.56;

  // Lower brushed-silver metallic casing
  const silverMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8d0da,
    map: sharedMetalTex,
    metalness: 0.78,
    roughness: 0.28,
    clearcoat: 0.35
  });
  const lower = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, botH, 40),
    silverMat
  );
  lower.position.y = -height / 2 + botH / 2;
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);

  // Upper glossy crimson-red battery wrap
  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xe52521,
    metalness: 0.22,
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18
  });
  const upper = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.004, radius + 0.004, topH, 40),
    redMat
  );
  upper.position.y = height / 2 - topH / 2;
  upper.castShadow = true;
  upper.receiveShadow = true;
  group.add(upper);

  // Flat metallic top collar & rolled rim
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xdce3ec,
    map: sharedMetalTex,
    metalness: 0.88,
    roughness: 0.22
  });
  const topDisk = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 0.05, 36), rimMat);
  topDisk.position.y = height / 2 + 0.015;
  group.add(topDisk);

  const topRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, 0.032, 12, 40), redMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = height / 2;
  group.add(topRing);

  // Raised brushed-metal positive (+) button terminal
  const posBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.15, 32), rimMat);
  posBtn.position.set(0, height / 2 + 0.095, 0);
  posBtn.castShadow = true;
  group.add(posBtn);

  // Crisp white "+" symbol on front of red wrap
  const plusMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.18 });
  const plusZ = radius + 0.018;
  const plusY = height / 2 - topH * 0.5;
  const plusH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.075, 0.03), plusMat);
  plusH.position.set(0, plusY, plusZ);
  const plusV = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.28, 0.03), plusMat);
  plusV.position.set(0, plusY, plusZ);
  group.add(plusH, plusV);

  // Subtle dark "-" marking on front of silver wrap + bottom metallic base ring
  const minusMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
  const minus = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.065, 0.028), minusMat);
  minus.position.set(0, -height / 2 + botH * 0.35, radius + 0.012);
  group.add(minus);

  const botRim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.99, radius * 0.97, 0.06, 36), rimMat);
  botRim.position.y = -height / 2 + 0.02;
  group.add(botRim);

  // Bottom metallic negative contact pad (center bottom, like a real battery!)
  const negBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 32), rimMat);
  negBtn.position.set(0, -height / 2 - 0.02, 0);
  group.add(negBtn);

  group.userData.addHolder = () => {
    const drop = group.position.y - height / 2 - BENCH_Y;
    const plastic = new THREE.MeshStandardMaterial({ color: 0x222d40, roughness: 0.5, metalness: 0.2 });
    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.14, radius * 1.2, Math.max(0.12, drop - 0.06), 40), plastic);
    cradle.position.y = -height / 2 - 0.06 - Math.max(0.12, drop - 0.06) / 2;
    cradle.castShadow = true;
    group.add(cradle);
  };

  // Terminals stand clear of the body: + on a copper strap from the top button, - on the holder's contact block
  const reach = radius + 0.24;
  const posY = height / 2 + 0.2;
  const negY = -height / 2 - 0.15;
  const V = (x, y) => new THREE.Vector3(x, y, 0);
  const copper = new THREE.MeshStandardMaterial({ color: 0xd9894a, metalness: 0.9, roughness: 0.28 });
  const nut = new THREE.MeshStandardMaterial({ color: 0xe0b553, metalness: 0.92, roughness: 0.28 });
  const terminal = (y, color) => {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.11, 24),
      new THREE.MeshStandardMaterial({ color, roughness: 0.4 }));
    boss.position.set(reach, y - 0.065, 0);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.13, 6), nut);
    screw.position.set(reach, y + 0.015, 0);
    boss.castShadow = screw.castShadow = true;
    group.add(boss, screw);
  };
  const strap = new THREE.Mesh(new THREE.BoxGeometry(reach, 0.045, 0.17), copper);
  strap.position.set(reach / 2, height / 2 + 0.165, 0);
  strap.castShadow = true;
  group.add(strap);
  terminal(posY, 0xdc2626);
  const block = new THREE.Mesh(new THREE.BoxGeometry(reach - radius + 0.3, 0.13, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 }));
  block.position.set((radius - 0.16 + reach + 0.14) / 2, negY - 0.14, 0);
  group.add(block);
  terminal(negY, 0x111827);
  group.userData.terminals = { POS: V(reach, posY), NEG: V(reach, negY) };
  group.getTerminalWorldPosition = (name) => {
    group.updateMatrixWorld(true);
    const local = group.userData.terminals[name];
    return local ? local.clone().applyMatrix4(group.matrixWorld) : group.position.clone();
  };

  return group;
}

/** Moving charges on one stretch of wire; speed in scene units per second follows the current. */
function createFlow(curve, color, radius = 0.08, spacing = 0.55) {
  const length = curve.getLength();
  const { group, items } = createElectrons(Math.max(1, Math.round(length / spacing)), color, radius);
  let travelled = 0;
  const move = (dt, speed) => {
    group.visible = speed > 0;
    travelled = (travelled + (speed * dt) / length) % 1;
    items.forEach((e) => e.mesh.position.copy(curve.getPointAt((e.t + travelled) % 1)));
  };
  return { group, move };
}
const driftSpeed = (amps) => (amps > 1e-6 ? Math.min(2.4, Math.max(0.15, amps * 0.45)) : 0);

const pt = (x, y, z = 0) => new THREE.Vector3(x, y, z);
/** A probe point: `closed` gives its potential with the switch closed. */
const at = (point, closed, neg = false) => ({ at: point, closed, neg });
const srcV = (s) => s.V ?? (s.V1 || 0) + (s.V2 || 0);
const zero = () => 0;
/** Return wire split around the switch; it runs in front of the standoff posts, not through them. */
function returnRun(lead, batNeg, radius, switchX = 0.6, z = 0.5) {
  const from = pt(switchX - 0.45, batNeg.y, z), to = pt(switchX + 0.45, batNeg.y, z);
  const first = makeWireTube([...lead, to], radius, 0x38bdf8, 0x0369a1, 0.25);
  const last = makeWireTube([from, pt(batNeg.x + 0.45, batNeg.y, z), batNeg], radius, 0x38bdf8, 0x0369a1, 0.25);
  return { first, last, from, to };
}

function createLabPlatform() {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.8, 5.15, 0.14, 64),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: sharedBenchTex,
      metalness: 0.45,
      roughness: 0.52
    })
  );
  base.position.y = -0.82;
  base.receiveShadow = true;
  group.add(base);

  // Brushed aluminum outer bevel ring
  const bevel = new THREE.Mesh(
    new THREE.TorusGeometry(4.86, 0.055, 14, 96),
    new THREE.MeshStandardMaterial({ color: 0x64748b, map: sharedMetalTex, metalness: 0.85, roughness: 0.26 })
  );
  bevel.rotation.x = Math.PI / 2;
  bevel.position.y = -0.76;
  group.add(bevel);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(4.82, 0.022, 12, 96),
    makeGlowMaterial(0x0ea5e9, 0.95)
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.74;
  group.add(rim);
  return group;
}

export class Electro3DEngine {
  constructor(container, onError) {
    this.container = container;
    this.activeId = null;
    this.activeMode = null;
    this.state = {};
    this.sceneObj = null;
    this.paused = false;
    this.speed = 1;
    this.simTime = 0;
    this.clock = new THREE.Clock();

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      try {
        this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "default" });
      } catch (e) {
        if (onError) onError(e);
        return;
      }
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);
    this.tools = new SceneTools(this);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060c18, 0.028);

    // Realistic PBR studio reflections (no external HDR files needed!)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 800) / Math.max(1, container.clientHeight || 500),
      0.1,
      100
    );
    this.defaultCamPos = new THREE.Vector3(0, 4.4, 8.6);
    this.camera.position.copy(this.defaultCamPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 20;
    this.controls.target.set(0, 0.5, 0);

    // Rich multi-point studio lighting + soft shadows
    this.scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.65));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(7, 11, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimCyan.position.set(-8, 5, -5);
    this.scene.add(rimCyan);

    const fillPurple = new THREE.DirectionalLight(0xa78bfa, 0.5);
    fillPurple.position.set(4, 2, -8);
    this.scene.add(fillPurple);

    // Grid floor + futuristic circular lab bench
    const grid = new THREE.GridHelper(28, 28, 0x1e40af, 0x0f2544);
    grid.position.y = -0.76;
    this.scene.add(grid);
    this.scene.add(createLabPlatform());

    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.fitFov();

    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize);
    this._animate();
  }

  resize() {
    if (!this.renderer) return;
    const w = this.container.clientWidth || 800;
    const h = Math.max(1, this.container.clientHeight || 500);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.fitFov();
  }

  // Widen the vertical field of view on narrow viewports so side components stay visible
  fitFov() {
    const half = Math.tan((21 * Math.PI) / 180);
    const k = Math.max(1, 1.5 / this.camera.aspect);
    this.camera.fov = (2 * Math.atan(half * k) * 180) / Math.PI;
    this.camera.updateProjectionMatrix();
  }

  /** PNG data URL of the current 3D view (render + read in the same task). */
  snapshot() {
    if (!this.renderer) return "";
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/png");
  }

  resetCamera() {
    if (!this.camera) return;
    // 0.9: a little closer than each scene's nominal position, so parts read larger
    this.camera.position.copy(this.defaultCamPos).multiplyScalar(0.9);
    this.controls.target.set(0, 0.7, 0);
    this.controls.update();
  }

  clearRoot() {
    while (this.root.children.length > 0) {
      const child = this.root.children[0];
      child.traverse?.((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else {
            if (obj.material.map && obj.material.map !== sharedHaloTex) obj.material.map.dispose();
            obj.material.dispose();
          }
        }
      });
      this.root.remove(child);
    }
  }

  setPaused(paused) {
    this.paused = !!paused;
  }

  setSpeed(speed) {
    this.speed = Math.max(0.25, Math.min(4, Number(speed) || 1));
  }

  loadModule(id, mode, state) {
    if (!this.renderer) return;
    this.activeId = id;
    this.activeMode = mode;
    this.state = state || {};
    this.simTime = 0;
    this.tools?.attach(null);
    this.clearRoot();

    if (id === "ohm") this.sceneObj = this.buildOhm();
    else if (id === "power") this.sceneObj = this.buildPower();
    else if (id === "kirchhoff") this.sceneObj = this.buildKirchhoff(mode || "kcl");
    else if (id === "series_parallel") this.sceneObj = this.buildSeriesParallel(mode || "series");
    else if (id === "ac_power") this.sceneObj = this.buildAcPower();
    else if (id === "faraday") this.sceneObj = this.buildFaraday(Math.round(this.state.N || 12));
    else if (id === "voltage_divider") this.sceneObj = this.buildVoltageDivider();
    else if (id === "capacitor_rc") this.sceneObj = this.buildCapacitorRC();
    else if (id === "transformer") this.sceneObj = this.buildTransformer(Math.round(this.state.N1 || 12), Math.round(this.state.N2 || 6));
    else if (id === "three_phase") this.sceneObj = this.buildThreePhase();
    else if (id === "rlc_series") this.sceneObj = this.buildRlcSeries();
    else if (id === "diode_rectifier") this.sceneObj = this.buildDiodeRectifier();
    else if (id === "bridge_rectifier") this.sceneObj = this.buildBridgeRectifier();
    else if (id === "cap_filter") this.sceneObj = this.buildCapFilter();
    else if (id === "zener_regulator") this.sceneObj = this.buildZenerRegulator();
    else if (id === "dc_motor") this.sceneObj = this.buildDcMotor();
    else if (id === "star_delta") this.sceneObj = this.buildStarDelta(mode || "star");
    else if (id === "solar_pv") this.sceneObj = this.buildSolarPv();

    this.tools.attach(this.sceneObj?.interactive || null);
    this.updateState(this.state);
  }

  setLang(lang) {
    if (!this.tools) return;
    const changed = this.tools.lang !== lang;
    this.tools.lang = lang;
    setCanvasLang(lang);
    // 3D labels are painted once, so a language change rebuilds the scene
    if (changed && this.activeId) this.loadModule(this.activeId, this.activeMode, this.state);
    else this.tools.render();
  }

  updateState(state) {
    this.state = state || {};
    if (this.activeId === "faraday" && this.sceneObj && Math.round(state.N) !== this.sceneObj.builtTurns) {
      this.clearRoot();
      this.sceneObj = this.buildFaraday(Math.round(state.N));
    }
    if (this.activeId === "transformer" && this.sceneObj &&
        (Math.round(state.N1) !== this.sceneObj.n1 || Math.round(state.N2) !== this.sceneObj.n2)) {
      this.clearRoot();
      this.sceneObj = this.buildTransformer(Math.round(state.N1), Math.round(state.N2));
    }
    this.tools?.render();
  }

  /* ================= 1. OHM'S LAW ================= */
  buildOhm() {
    this.defaultCamPos.set(0, 4.1, 8.2);
    const bat = createBattery(1.55);
    bat.position.set(-2.9, 0.56, 0);
    bat.userData.addHolder();
    this.root.add(bat);

    const lblV = makeSpriteLabel("V Source", "#fb7185");
    lblV.position.set(-2.9, 2.0, 0);
    this.root.add(lblV);

    const res = createResistor(1.95, 0.28, 12);
    res.group.position.set(0.2, 1.55, 0);
    this.root.add(res.group);

    const lblR = makeSpriteLabel("R Load", "#fbbf24");
    lblR.position.set(0.2, 2.35, 0);
    this.root.add(lblR);

    const heatLight = new THREE.PointLight(0xff4d00, 0, 6);
    heatLight.position.set(0.2, 1.55, 0.7);
    this.root.add(heatLight);

    // Query exact world-space terminal coordinates (zero wire overlap through resistor!)
    const batPos = bat.getTerminalWorldPosition("POS");
    const batNeg = bat.getTerminalWorldPosition("NEG");
    const resA = res.group.getTerminalWorldPosition("A");
    const resB = res.group.getTerminalWorldPosition("B");

    const topCorner = new THREE.Vector3(batPos.x, resA.y, 0);
    const rightTop = new THREE.Vector3(2.9, resB.y, 0);
    const rightBot = new THREE.Vector3(2.9, batNeg.y, 0.5);

    // Positive DC wire (orange-red): Battery(+) -> Resistor Terminal A
    const topWire = makeWireTube([batPos, topCorner, resA], 0.065, 0xf97316, 0x9a3412, 0.3);
    // Negative DC return wire (blue-cyan): Resistor Terminal B -> Battery(-)
    const ret = returnRun([resB, rightTop, rightBot], batNeg, 0.065);
    this.root.add(topWire.mesh, ret.first.mesh, ret.last.mesh);

    // Brass terminal lugs & corner clamps at exact physical joints
    [resA, resB, rightTop, rightBot].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.1));
    });

    // Electron drift path split around the resistor body (A -> B flows over/along lead surface cleanly)
    const curvePos = topWire.curve;

    const ePos = createFlow(curvePos, 0xfbbf24, 0.088);
    const eNeg = createFlow(ret.first.curve, 0x38bdf8, 0.088);
    const eBack = createFlow(ret.last.curve, 0x38bdf8, 0.088);
    this.root.add(ePos.group, eNeg.group, eBack.group);

    return {
      interactive: {
        switchFrom: ret.from, switchTo: ret.to,
        points: [at(batPos, srcV), at(resA, srcV), at(resB, zero), at(ret.to, zero), at(ret.from, zero, true)]
      },
      update: (dt, t, s) => {
        const P = s.P || 0;
        const v = driftSpeed(s.I || 0);
        ePos.move(dt, v);
        eNeg.move(dt, v);
        eBack.move(dt, v);
        const heat = Math.min(1, P / 500);
        res.setValue(s.R || 12);
        res.bodyMat.emissiveIntensity = heat * 2.5;
        heatLight.intensity = heat * 4.0;
      }
    };
  }

  /* ================= 2. POWER & ENERGY ================= */
  buildPower() {
    this.defaultCamPos.set(0, 3.9, 8.2);
    // Electricity meter: case, dial plate and terminal block
    const shell = new THREE.MeshPhysicalMaterial({ color: 0x26344d, roughness: 0.4, clearcoat: 0.6 });
    const meterBase = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.44, 3.1), shell);
    meterBase.position.set(-1.7, -0.53, 0);
    meterBase.castShadow = true;
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.05, 56), new THREE.MeshStandardMaterial({ color: 0x0c1424, roughness: 0.7 }));
    dial.position.set(-1.7, -0.29, 0);
    this.root.add(meterBase, dial);
    const tick = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      const mark = new THREE.Mesh(new THREE.BoxGeometry(k % 5 ? 0.06 : 0.12, 0.012, 0.022), tick);
      mark.position.set(-1.7 + Math.cos(a) * 1.44, -0.26, Math.sin(a) * 1.44);
      mark.rotation.y = -a;
      this.root.add(mark);
    }

    const rotor = new THREE.Group();
    rotor.position.set(-1.7, -0.16, 0);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 0.1, 56),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 })
    );
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.125, 0.12),
      makeGlowMaterial(0xf43f5e, 1.5)
    );
    stripe.position.x = 0.9;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 24), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 }));
    rotor.add(disc, stripe, hub);
    this.root.add(rotor);

    const lblM = makeSpriteLabel("kWh Meter", "#38bdf8");
    lblM.position.set(-1.7, 0.65, 0);
    this.root.add(lblM);

    // Smart Bulb
    const bulb = createBulb();
    bulb.group.position.set(1.9, -0.35, 0);
    bulb.group.scale.setScalar(1.4);
    this.root.add(bulb.group);
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.56, 0.42, 36), new THREE.MeshPhysicalMaterial({ color: 0xe5e7eb, roughness: 0.35, clearcoat: 0.6 }));
    socket.position.set(1.9, -0.55, 0);
    socket.castShadow = true;
    this.root.add(socket);

    // Physical insulated power cables connecting kWh Meter output -> Bulb screw base
    const pwrHot = makeWireTube([
      new THREE.Vector3(-0.05, -0.42, 0.22),
      new THREE.Vector3(0.95, -0.42, 0.22),
      new THREE.Vector3(1.56, -0.22, 0.14)
    ], 0.058, 0xf97316, 0x9a3412, 0.28);
    const pwrNeu = makeWireTube([
      new THREE.Vector3(-0.05, -0.48, -0.22),
      new THREE.Vector3(0.95, -0.48, -0.22),
      new THREE.Vector3(1.56, -0.26, -0.14)
    ], 0.058, 0x38bdf8, 0x0369a1, 0.25);
    this.root.add(pwrHot.mesh, pwrNeu.mesh);
    const lblL = makeSpriteLabel("Load (W)", "#fbbf24");
    lblL.position.set(1.9, 1.85, 0);
    this.root.add(lblL);

    // Glass tube power bar
    const barBg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 2.9, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x0f172a, transparent: true, opacity: 0.32, roughness: 0.1 })
    );
    barBg.position.set(0.15, 0.72, -1.1);
    this.root.add(barBg);

    const barMat = makeGlowMaterial(0x22c55e, 1.25);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 24), barMat);
    bar.position.set(0.15, -0.7, -1.1);
    this.root.add(bar);

    return {
      update: (dt, t, s) => {
        const P = s.P || 0;
        const norm = Math.min(1, P / 4000);
        rotor.rotation.y -= (0.45 + norm * 8.5) * dt;
        bulb.glassMat.emissiveIntensity = 0.2 + norm * 2.6;
        bulb.filamentMat.emissiveIntensity = 0.6 + norm * 3.0;
        bulb.light.intensity = 0.6 + norm * 6.0;
        const h = Math.max(0.14, norm * 2.75);
        bar.scale.y = h;
        bar.position.y = -0.7 + h / 2;
        const col = norm < 0.45 ? 0x22c55e : norm < 0.75 ? 0xf59e0b : 0xf43f5e;
        barMat.color.setHex(col);
        barMat.emissive.setHex(col);
      }
    };
  }

  /* ================= 3. KIRCHHOFF (KCL / KVL) ================= */
  buildKirchhoff(mode) {
    this.defaultCamPos.set(0, 4.5, 8.9);
    const bat = createBattery(1.48);
    bat.position.set(-3.2, 0.54, 0);
    bat.userData.addHolder();
    this.root.add(bat);

    const batPos = bat.getTerminalWorldPosition("POS");
    const batNeg = bat.getTerminalWorldPosition("NEG");

    if (mode === "kvl") {
      const kvlTop = new THREE.Vector3(batPos.x, 1.5, 0);
      const r1 = createResistor(1.3, 0.22, 12); r1.group.position.set(-0.9, 1.5, 0); this.root.add(r1.group);
      const r2 = createResistor(1.3, 0.22, 24); r2.group.position.set(1.4, 1.5, 0); this.root.add(r2.group);
      const r1A = r1.group.getTerminalWorldPosition("A");
      const r1B = r1.group.getTerminalWorldPosition("B");
      const r2A = r2.group.getTerminalWorldPosition("A");
      const r2B = r2.group.getTerminalWorldPosition("B");
      const cRT = new THREE.Vector3(3.2, 1.5, 0);
      const cRB = new THREE.Vector3(3.2, batNeg.y, 0.5);

      const wPos = makeWireTube([batPos, kvlTop, r1A], 0.06, 0xf97316, 0x9a3412, 0.28);
      const wMid = makeWireTube([r1B, r2A], 0.06, 0xf59e0b, 0x92400e, 0.22);
      const ret = returnRun([r2B, cRT, cRB], batNeg, 0.06);
      this.root.add(wPos.mesh, wMid.mesh, ret.first.mesh, ret.last.mesh);

      [r1A, r1B, r2A, r2B, cRT, cRB].forEach((p) => {
        this.root.add(createBindingNode(p, 0xe0b553, 0.088));
      });

      const pS = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), makeGlowMaterial(0x38bdf8, 1.1));
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), makeGlowMaterial(0xf59e0b, 1.1));
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), makeGlowMaterial(0x22c55e, 1.1));
      pS.position.set(-2.15, 0, -1.35);
      p1.position.set(-0.9, 0, -1.35);
      p2.position.set(1.4, 0, -1.35);
      this.root.add(pS, p1, p2);

      const lS = makeSpriteLabel("Vs", "#38bdf8"); lS.position.set(-2.15, 2.35, -1.35);
      const l1 = makeSpriteLabel("V₁", "#fbbf24"); l1.position.set(-0.9, 2.35, -1.35);
      const l2 = makeSpriteLabel("V₂", "#4ade80"); l2.position.set(1.4, 2.35, -1.35);
      this.root.add(lS, l1, l2);

      const ePos = createFlow(wPos.curve, 0xfbbf24, 0.082);
      const eMid = createFlow(wMid.curve, 0xfbbf24, 0.082);
      const eRet = createFlow(ret.first.curve, 0x38bdf8, 0.082);
      const eBack = createFlow(ret.last.curve, 0x38bdf8, 0.082);
      this.root.add(ePos.group, eMid.group, eRet.group, eBack.group);

      const afterR1 = (s) => s.V - s.V1;
      return {
        interactive: {
          switchFrom: ret.from, switchTo: ret.to,
          points: [at(r1A, srcV), at(r1B, afterR1), at(r2A, afterR1), at(r2B, zero), at(ret.from, zero, true)]
        },
        update: (dt, t, s) => {
          const speed = driftSpeed(s.I || 0);
          [ePos, eMid, eRet, eBack].forEach((f) => f.move(dt, speed));
          r1.setValue(s.R1); r2.setValue(s.R2);
          const V = Math.max(1, s.V || 24);
          const hS = 2.6;
          const h1 = Math.max(0.12, ((s.V1 || 0) / V) * hS);
          const h2 = Math.max(0.12, ((s.V2 || 0) / V) * hS);
          pS.scale.y = hS; pS.position.y = -0.7 + hS / 2;
          p1.scale.y = h1; p1.position.y = -0.7 + h1 / 2;
          p2.scale.y = h2; p2.position.y = -0.7 + h2 / 2;
        }
      };
    }

    // KCL branching view — routes cleanly from top brass POS post & back to side NEG post
    const nodeAPos = new THREE.Vector3(-1.4, 1.48, 0);
    const nodeBPos = new THREE.Vector3(2.2, batNeg.y, 0);
    const trunkIn = makeWireTube([batPos, new THREE.Vector3(batPos.x, 1.48, 0), nodeAPos], 0.066, 0xf97316, 0x9a3412, 0.3);
    const ret = returnRun([nodeBPos], batNeg, 0.066, 0.3, 0);
    const b1 = makeWireTube([
      nodeAPos,
      new THREE.Vector3(-1.4, 1.48, -1.25),
      new THREE.Vector3(2.2, 1.48, -1.25),
      nodeBPos
    ], 0.058, 0x22c55e, 0x15803d, 0.28);
    const b2 = makeWireTube([
      nodeAPos,
      new THREE.Vector3(-1.4, 1.48, 1.25),
      new THREE.Vector3(2.2, 1.48, 1.25),
      nodeBPos
    ], 0.058, 0xa78bfa, 0x6d28d9, 0.28);
    this.root.add(trunkIn.mesh, ret.first.mesh, ret.last.mesh, b1.mesh, b2.mesh);

    const nodeGeo = new THREE.SphereGeometry(0.18, 24, 24);
    const nodeMat = makeGlowMaterial(0xfbbf24, 1.5);
    const nA = new THREE.Mesh(nodeGeo, nodeMat); nA.position.copy(nodeAPos);
    const nB = new THREE.Mesh(nodeGeo, nodeMat); nB.position.copy(nodeBPos);
    this.root.add(nA, nB);

    const lblA = makeSpriteLabel("Node A", "#fbbf24"); lblA.position.set(-1.4, 2.25, 0);
    const lblB = makeSpriteLabel("Node B", "#fbbf24"); lblB.position.set(2.2, -0.82, 0.35);
    const lblI1 = makeSpriteLabel("I₁", "#4ade80"); lblI1.position.set(0.4, 2.52, -1.25);
    const lblI2 = makeSpriteLabel("I₂", "#c4b5fd"); lblI2.position.set(0.4, 0.98, 1.3);
    this.root.add(lblA, lblB, lblI1, lblI2);

    const r1 = createResistor(1.3, 0.21); r1.group.position.set(0.4, 1.48, -1.25);
    const r2 = createResistor(1.3, 0.21); r2.group.position.set(0.4, 1.48, 1.25);
    this.root.add(r1.group, r2.group);

    // Soldered brass ferrules at battery posts, branch corners, and resistor leads
    [
      new THREE.Vector3(-1.4, 1.48, -1.25),
      new THREE.Vector3(-1.4, 1.48, 1.25),
      r1.group.getTerminalWorldPosition("A"),
      r1.group.getTerminalWorldPosition("B"),
      r2.group.getTerminalWorldPosition("A"),
      r2.group.getTerminalWorldPosition("B"),
      new THREE.Vector3(2.2, 1.48, -1.25),
      new THREE.Vector3(2.2, 1.48, 1.25)
    ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.082)));

    const eIn = createFlow(trunkIn.curve, 0xfbbf24, 0.088);
    const eOut = createFlow(ret.first.curve, 0x38bdf8, 0.088);
    const eBack = createFlow(ret.last.curve, 0x38bdf8, 0.088);
    const e1 = createFlow(b1.curve, 0x4ade80, 0.08);
    const e2 = createFlow(b2.curve, 0xc4b5fd, 0.08);
    this.root.add(eIn.group, eOut.group, eBack.group, e1.group, e2.group);

    return {
      interactive: {
        switchFrom: ret.from, switchTo: ret.to,
        points: [at(nodeAPos, srcV), at(nodeBPos, zero), at(ret.from, zero, true)]
      },
      update: (dt, t, s) => {
        r1.setValue(s.R1); r2.setValue(s.R2);
        eBack.move(dt, driftSpeed(s.Itot || 0));
        eIn.move(dt, driftSpeed(s.Itot || 0));
        eOut.move(dt, driftSpeed(s.Itot || 0));
        e1.move(dt, driftSpeed(s.I1 || 0));
        e2.move(dt, driftSpeed(s.I2 || 0));
      }
    };
  }

  /* ================= 4. SERIES & PARALLEL ================= */
  buildSeriesParallel(mode) {
    this.defaultCamPos.set(0, 4.3, 8.8);
    const bat = createBattery(1.48);
    bat.position.set(-3.1, 0.54, 0);
    bat.userData.addHolder();
    this.root.add(bat);

    const bulb1 = createBulb();
    const bulb2 = createBulb();
    this.root.add(bulb1.group, bulb2.group);

    if (mode === "parallel") {
      bulb1.group.position.set(1.25, 0.5, -1.3);
      bulb2.group.position.set(-0.35, 0.5, 1.3);
      const l1 = makeSpriteLabel("R₁", "#4ade80"); l1.position.set(1.25, 2.05, -1.3);
      const l2 = makeSpriteLabel("R₂", "#c4b5fd"); l2.position.set(-0.35, 2.05, 1.3);
      this.root.add(l1, l2);

      const batPos = bat.getTerminalWorldPosition("POS");
      const batNeg = bat.getTerminalWorldPosition("NEG");
      const w1 = makeWireTube([
        batPos,
        new THREE.Vector3(-1.4, 0.56, -1.3),
        new THREE.Vector3(0.99, 0.56, -1.3)
      ], 0.056, 0x22c55e, 0x15803d, 0.25);
      const w1R = makeWireTube([
        new THREE.Vector3(1.51, 0.56, -1.3),
        new THREE.Vector3(2.5, 0.56, -1.3),
        new THREE.Vector3(2.5, batNeg.y, 0)
      ], 0.056, 0x22c55e, 0x15803d, 0.25);
      const w2 = makeWireTube([
        batPos,
        new THREE.Vector3(-1.4, 0.56, 1.3),
        new THREE.Vector3(-0.61, 0.56, 1.3)
      ], 0.056, 0xa78bfa, 0x6d28d9, 0.25);
      const w2R = makeWireTube([
        new THREE.Vector3(-0.09, 0.56, 1.3),
        new THREE.Vector3(2.5, 0.56, 1.3),
        new THREE.Vector3(2.5, batNeg.y, 0)
      ], 0.056, 0xa78bfa, 0x6d28d9, 0.25);
      const ret = returnRun([pt(2.5, batNeg.y)], batNeg, 0.056, 0.6, 0);
      this.root.add(w1.mesh, w1R.mesh, w2.mesh, w2R.mesh, ret.first.mesh, ret.last.mesh);
      // Brass terminal lugs on bulb sockets and battery/branch junctions
      [
        new THREE.Vector3(0.99, 0.56, -1.3),
        new THREE.Vector3(1.51, 0.56, -1.3),
        new THREE.Vector3(-0.61, 0.56, 1.3),
        new THREE.Vector3(-0.09, 0.56, 1.3),
        new THREE.Vector3(2.5, batNeg.y, 0)
      ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.085)));
      const branch1 = [createFlow(w1.curve, 0x4ade80, 0.082), createFlow(w1R.curve, 0x4ade80, 0.082)];
      const branch2 = [createFlow(w2.curve, 0xc4b5fd, 0.082), createFlow(w2R.curve, 0xc4b5fd, 0.082)];
      const trunk = [createFlow(ret.first.curve, 0x38bdf8, 0.082), createFlow(ret.last.curve, 0x38bdf8, 0.082)];
      [...branch1, ...branch2, ...trunk].forEach((f) => this.root.add(f.group));
      const supply = (s) => s.V1;
      return {
        interactive: {
          switchFrom: ret.from, switchTo: ret.to,
          points: [
            at(pt(0.99, 0.56, -1.3), supply), at(pt(1.51, 0.56, -1.3), zero),
            at(pt(-0.61, 0.56, 1.3), supply), at(pt(-0.09, 0.56, 1.3), zero), at(ret.from, zero, true)
          ]
        },
        update: (dt, t, s) => {
          trunk.forEach((f) => f.move(dt, driftSpeed(s.Itot || 0)));
          branch1.forEach((f) => f.move(dt, driftSpeed(s.I1 || 0)));
          branch2.forEach((f) => f.move(dt, driftSpeed(s.I2 || 0)));
          const g1 = Math.min(2.6, (s.V1 || 0) * (s.I1 || 0) / 140);
          const g2 = Math.min(2.6, (s.V2 || 0) * (s.I2 || 0) / 140);
          bulb1.glassMat.emissiveIntensity = g1 && 0.2 + g1;
          bulb1.light.intensity = g1 && 0.5 + g1 * 1.6;
          bulb2.glassMat.emissiveIntensity = g2 && 0.2 + g2;
          bulb2.light.intensity = g2 && 0.5 + g2 * 1.6;
        }
      };
    }

    bulb1.group.position.set(-0.7, 0.9, 0);
    bulb2.group.position.set(1.3, 0.9, 0);
    const l1 = makeSpriteLabel("R₁", "#fbbf24"); l1.position.set(-0.7, 2.45, 0);
    const l2 = makeSpriteLabel("R₂", "#fbbf24"); l2.position.set(1.3, 2.45, 0);
    this.root.add(l1, l2);

    // Connect strictly terminal-to-terminal (no wire cutting through bulb brass bases!)
    const batPos = bat.getTerminalWorldPosition("POS");
    const batNeg = bat.getTerminalWorldPosition("NEG");
    const b1L = new THREE.Vector3(-0.97, 1.09, 0);
    const b1R = new THREE.Vector3(-0.43, 1.09, 0);
    const b2L = new THREE.Vector3(1.03, 1.09, 0);
    const b2R = new THREE.Vector3(1.57, 1.09, 0);
    const cornerRT = new THREE.Vector3(2.85, 1.09, 0);
    const cornerRB = new THREE.Vector3(2.85, batNeg.y, 0.5);

    const wPos = makeWireTube([batPos, new THREE.Vector3(batPos.x, 1.09, 0), b1L], 0.058, 0xf97316, 0x9a3412, 0.25);
    const wMid = makeWireTube([b1R, b2L], 0.058, 0xf59e0b, 0x92400e, 0.22);
    const ret = returnRun([b2R, cornerRT, cornerRB], batNeg, 0.058);
    this.root.add(wPos.mesh, wMid.mesh, ret.first.mesh, ret.last.mesh);

    [b1L, b1R, b2L, b2R, cornerRT, cornerRB].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.082));
    });

    const ePos = createFlow(wPos.curve, 0xfbbf24, 0.078);
    const eMid = createFlow(wMid.curve, 0xfbbf24, 0.078);
    const eRet = createFlow(ret.first.curve, 0x38bdf8, 0.078);
    const eBack = createFlow(ret.last.curve, 0x38bdf8, 0.078);
    this.root.add(eBack.group);
    this.root.add(ePos.group, eMid.group, eRet.group);

    const between = (s) => s.V2;
    return {
      interactive: {
        switchFrom: ret.from, switchTo: ret.to,
        points: [at(b1L, srcV), at(b1R, between), at(b2L, between), at(b2R, zero), at(ret.from, zero, true)]
      },
      update: (dt, t, s) => {
        const speed = driftSpeed(s.Itot || 0);
        [ePos, eMid, eRet, eBack].forEach((f) => f.move(dt, speed));
        const g1 = Math.min(2.6, (s.V1 || 0) * (s.I1 || 0) / 120);
        const g2 = Math.min(2.6, (s.V2 || 0) * (s.I2 || 0) / 120);
        bulb1.glassMat.emissiveIntensity = g1 && 0.2 + g1;
        bulb1.light.intensity = g1 && 0.4 + g1 * 1.5;
        bulb2.glassMat.emissiveIntensity = g2 && 0.2 + g2;
        bulb2.light.intensity = g2 && 0.4 + g2 * 1.5;
      }
    };
  }

  /* ================= 5. AC POWER TRIANGLE ================= */
  buildAcPower() {
    this.defaultCamPos.set(0.3, 3.6, 10.6);
    const axis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 8.6, 12),
      new THREE.MeshBasicMaterial({ color: 0x475569 })
    );
    axis.rotation.z = Math.PI / 2;
    axis.position.set(0, 2.05, -1.0);
    this.root.add(axis);

    // Smooth dense glowing wave beads
    const waveCount = 72;
    const vMat = makeGlowMaterial(0x38bdf8, 1.8);
    const iMat = makeGlowMaterial(0xf59e0b, 1.8);
    const beadGeo = new THREE.SphereGeometry(0.058, 10, 10);
    const vBeads = [];
    const iBeads = [];
    for (let k = 0; k < waveCount; k++) {
      const vb = new THREE.Mesh(beadGeo, vMat);
      const ib = new THREE.Mesh(beadGeo, iMat);
      this.root.add(vb, ib);
      vBeads.push(vb);
      iBeads.push(ib);
    }

    const lblV = makeSpriteLabel("Voltage V(t)", "#38bdf8"); lblV.position.set(-2.9, 3.25, -1.0);
    const lblI = makeSpriteLabel("Current I(t)", "#fbbf24"); lblI.position.set(2.9, 3.25, -1.0);
    this.root.add(lblV, lblI);

    // 3D Power Triangle with crisp corner joints & translucent glass face
    const triGroup = new THREE.Group();
    triGroup.position.set(-1.95, -0.45, 0.9);
    const pBar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.18, 0.18), makeGlowMaterial(0x22c55e, 1.4));
    const qBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1, 0.18), makeGlowMaterial(0xa78bfa, 1.4));
    const sBar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.18, 0.18), makeGlowMaterial(0x38bdf8, 1.5));

    const jointGeo = new THREE.SphereGeometry(0.135, 16, 16);
    const j0 = new THREE.Mesh(jointGeo, makeGlowMaterial(0x22c55e, 1.6));
    const j1 = new THREE.Mesh(jointGeo, makeGlowMaterial(0xfbbf24, 1.6));
    const j2 = new THREE.Mesh(jointGeo, makeGlowMaterial(0x38bdf8, 1.6));

    const faceGeo = new THREE.BufferGeometry();
    const facePos = new Float32Array(9);
    faceGeo.setAttribute("position", new THREE.BufferAttribute(facePos, 3));
    const faceMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide
    });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);

    const lblP = makeSpriteLabel("P (W)", "#4ade80");
    const lblQ = makeSpriteLabel("Q (VAR)", "#c4b5fd");
    const lblS = makeSpriteLabel("S (VA)", "#38bdf8");
    triGroup.add(faceMesh, pBar, qBar, sBar, j0, j1, j2, lblP, lblQ, lblS);
    this.root.add(triGroup);

    return {
      update: (dt, t, s) => {
        const phi = s.rad || 0;
        // Strong, unmistakable visual scaling for V and I!
        const ampV = 0.2 + Math.min(1.0, ((s.V || 230) - 90) / 310);
        const ampI = 0.14 + Math.min(0.95, (s.I || 12) / 50);
        for (let k = 0; k < waveCount; k++) {
          const x = -4.0 + (k / (waveCount - 1)) * 8.0;
          const phase = k * 0.22 - t * 2.8;
          vBeads[k].position.set(x, 2.05 + Math.sin(phase) * ampV, -1.0);
          iBeads[k].position.set(x, 2.05 + Math.sin(phase - phi) * ampI, -0.78);
        }

        const lenS = 3.4;
        const lenP = Math.max(0.2, lenS * Math.cos(phi));
        const lenQ = Math.max(0.1, lenS * Math.sin(phi));

        pBar.scale.x = lenP;
        pBar.position.set(lenP / 2, 0, 0);

        qBar.scale.y = lenQ;
        qBar.position.set(lenP, lenQ / 2, 0);

        sBar.scale.x = lenS;
        sBar.position.set(lenP / 2, lenQ / 2, 0);
        sBar.rotation.z = phi;

        j0.position.set(0, 0, 0);
        j1.position.set(lenP, 0, 0);
        j2.position.set(lenP, lenQ, 0);

        facePos[0] = 0; facePos[1] = 0; facePos[2] = 0;
        facePos[3] = lenP; facePos[4] = 0; facePos[5] = 0;
        facePos[6] = lenP; facePos[7] = lenQ; facePos[8] = 0;
        faceGeo.attributes.position.needsUpdate = true;

        lblP.position.set(lenP / 2, -0.46, 0);
        lblQ.position.set(lenP + 0.62, lenQ / 2, 0);
        lblS.position.set(lenP / 2 - 0.68, lenQ / 2 + 0.52, 0);
      }
    };
  }

  /* ================= 6. FARADAY / INDUCTANCE ================= */
  buildFaraday(turns = 12) {
    this.defaultCamPos.set(3.8, 3.8, 9.8);
    // Laminated iron core with visible metallic end flanges
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 4.6, 32),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.24 })
    );
    core.rotation.z = Math.PI / 2;
    core.position.y = 1.05;
    this.root.add(core);

    const flangeGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.16, 32);
    flangeGeo.rotateZ(Math.PI / 2);
    const flangeMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x1e293b,
      emissiveIntensity: 0.45,
      metalness: 0.45,
      roughness: 0.38
    });
    [-2.08, 2.08].forEach((x) => {
      const f = new THREE.Mesh(flangeGeo, flangeMat);
      f.position.set(x, 1.05, 0);
      this.root.add(f);
    });

    // Gleaming copper solenoid coil
    const pts = [];
    const totalPts = Math.max(140, turns * 18);
    for (let i = 0; i <= totalPts; i++) {
      const frac = i / totalPts;
      const angle = frac * turns * Math.PI * 2;
      const x = -1.96 + frac * 3.92;
      const r = 0.7;
      pts.push(new THREE.Vector3(x, 1.05 + Math.sin(angle) * r, Math.cos(angle) * r));
    }
    const coilCurve = new THREE.CatmullRomCurve3(pts);
    const coil = new THREE.Mesh(
      new THREE.TubeGeometry(coilCurve, totalPts, 0.056, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.18, emissive: 0x78350f, emissiveIntensity: 0.35 })
    );
    this.root.add(coil);

    const lblCoil = makeSpriteLabel("Copper Coil (N)", "#fbbf24");
    lblCoil.position.set(0, 2.65, 0);
    this.root.add(lblCoil);

    // Compact magnetic flux rings (never clip floor or viewport top!)
    const rings = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.84 + i * 0.11, 0.032, 12, 52), mat);
      ring.rotation.y = Math.PI / 2;
      ring.position.y = 1.05;
      this.root.add(ring);
      rings.push({ mesh: ring, mat, offset: i });
    }

    const fluxLight = new THREE.PointLight(0x38bdf8, 1.5, 8);
    fluxLight.position.set(0, 1.05, 0);
    this.root.add(fluxLight);

    return {
      builtTurns: turns,
      update: (dt, t, s) => {
        const f = Math.min(120, s.f || 50) / 25;
        const amp = Math.min(1, ((s.I || 5) * (s.N || 12)) / 240);
        const pulseCol = Math.sin(t * f * 2.0) >= 0 ? 0x38bdf8 : 0xa78bfa;
        fluxLight.color.setHex(pulseCol);
        fluxLight.intensity = 0.8 + amp * 3.0;
        rings.forEach((r) => {
          const wave = Math.sin(t * f * 2.0 + r.offset * 0.72);
          const sc = 0.9 + Math.abs(wave) * (0.18 + amp * 0.2);
          r.mesh.scale.set(sc, sc, 1);
          r.mesh.position.x = wave * 1.2;
          r.mat.opacity = (0.2 + amp * 0.65) * (0.5 + 0.5 * Math.abs(wave));
          r.mat.color.setHex(wave >= 0 ? 0x38bdf8 : 0xc084fc);
        });
      }
    };
  }

  /* ================= 7. VOLTAGE DIVIDER ================= */
  buildVoltageDivider() {
    this.defaultCamPos.set(-0.6, 3.6, 9.8);
    const rTop = createResistor(1.38, 0.24, 10000);
    rTop.group.rotation.z = Math.PI / 2;
    rTop.group.position.set(-0.9, 1.78, 0);
    const rBot = createResistor(1.38, 0.24, 20000);
    rBot.group.rotation.z = Math.PI / 2;
    rBot.group.position.set(-0.9, -0.02, 0);
    this.root.add(rTop.group, rBot.group);

    // Clean vertical rail from VCC terminal to GND symbol + V_in/V_out probe wires
    const rail = makeWireTube([
      new THREE.Vector3(-0.9, 2.7, 0),
      new THREE.Vector3(-0.9, -0.78, 0)
    ], 0.04, 0xd7dee8, 0x000000, 0, false);
    const inWire = makeWireTube([
      new THREE.Vector3(-2.15, 2.7, 0),
      new THREE.Vector3(-0.9, 2.7, 0)
    ], 0.055, 0xf43f5e, 0xbe123c, 0.3);
    const tap = makeWireTube([
      new THREE.Vector3(-0.9, 0.88, 0),
      new THREE.Vector3(1.55, 0.88, 0)
    ], 0.058, 0x38bdf8, 0x0369a1, 0.35);
    this.root.add(rail.mesh, inWire.mesh, tap.mesh);

    // Source on the left: + feeds the V_in node, − returns to the bottom of R₂
    const bat = createBattery(1.1);
    bat.position.set(-4.1, 0.35, 0);
    bat.userData.addHolder();
    this.root.add(bat);
    const batPos = bat.getTerminalWorldPosition("POS");
    const batNeg = bat.getTerminalWorldPosition("NEG");
    const feed = makeWireTube([batPos, pt(batPos.x, 2.7, 0), pt(-2.15, 2.7, 0)], 0.055, 0xf43f5e, 0xbe123c, 0.3);
    const ret = returnRun([pt(-0.9, -0.74, 0), pt(-1.25, batNeg.y, 0.7)], batNeg, 0.05, -1.95, 0.7);
    this.root.add(feed.mesh, ret.first.mesh, ret.last.mesh);

    // VCC terminal sphere & metallic GND bars
    const vccTerm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), makeGlowMaterial(0xf43f5e, 1.4));
    vccTerm.position.set(-0.9, 2.7, 0);
    this.root.add(vccTerm);

    [0.52, 0.34, 0.16].forEach((w, idx) => {
      const gnd = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.06, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.4, metalness: 0.5, roughness: 0.35 })
      );
      gnd.position.set(-0.9, -0.74 - idx * 0.1, 0);
      this.root.add(gnd);
    });

    const nodeTap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), makeGlowMaterial(0x38bdf8, 1.6));
    nodeTap.position.set(-0.9, 0.88, 0);
    this.root.add(nodeTap);

    // Brass solder collars on R1/R2 leads and V_out tap entry
    [
      new THREE.Vector3(-0.9, 2.52, 0),
      new THREE.Vector3(-0.9, 1.04, 0),
      new THREE.Vector3(-0.9, 0.72, 0),
      new THREE.Vector3(-0.9, -0.74, 0),
      new THREE.Vector3(1.48, 0.88, 0)
    ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.082, false)));

    // Glass meter housings for V_in and V_out (both dynamically scale!)
    const housingMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, transparent: true, opacity: 0.26, roughness: 0.15 });
    const hIn = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.0, 28), housingMat);
    hIn.position.set(-2.55, 0.75, 0);
    const hOut = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.0, 28), housingMat);
    hOut.position.set(1.85, 0.75, 0);
    this.root.add(hIn, hOut);

    const vinBarMat = makeGlowMaterial(0xf43f5e, 1.1);
    const vinBar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 24), vinBarMat);
    vinBar.position.set(-2.55, -0.75, 0);
    const voutBarMat = makeGlowMaterial(0x22c55e, 1.25);
    const voutBar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 24), voutBarMat);
    voutBar.position.set(1.85, -0.75, 0);
    this.root.add(vinBar, voutBar);

    const lIn = makeSpriteLabel("V_in", "#fb7185"); lIn.position.set(-2.55, 2.55, 0);
    const lR1 = makeSpriteLabel("R₁", "#fbbf24"); lR1.position.set(-0.02, 1.78, 0);
    const lR2 = makeSpriteLabel("R₂", "#fbbf24"); lR2.position.set(-0.02, -0.02, 0);
    const lOut = makeSpriteLabel("V_out", "#4ade80"); lOut.position.set(1.85, 2.55, 0);
    this.root.add(lIn, lR1, lR2, lOut);

    const electrons = createElectrons(9, 0xfbbf24, 0.072);
    this.root.add(electrons.group);

    return {
      interactive: {
        switchFrom: ret.from, switchTo: ret.to,
        points: [at(batPos, srcV), at(pt(-0.9, 2.7, 0), srcV), at(pt(-0.9, 0.88, 0), (s) => s.Vout), at(pt(-0.9, -0.74, 0), zero), at(ret.from, zero, true)]
      },
      update: (dt, t, s) => {
        const sp = s.I === 0 ? 0 : Math.min(0.6, (s.ImA || 0.2) * 0.1 + 0.08);
        electrons.items.forEach((e) => {
          e.t = (e.t + sp * dt) % 1;
          e.mesh.position.copy(rail.curve.getPointAt(e.t));
        });
        rTop.setValue((s.R1 || 10) * 1000);
        rBot.setValue((s.R2 || 20) * 1000);
        const maxV = Math.max(5, s.Vin || 5);
        const hVin = 2.65;
        const hVout = Math.max(0.14, Math.min(2.65, ((s.Vout || 3.33) / maxV) * 2.65));
        vinBar.scale.y = hVin;
        vinBar.position.y = -0.72 + hVin / 2;
        voutBar.scale.y = hVout;
        voutBar.position.y = -0.72 + hVout / 2;
        const safe = (s.Vout || 0) <= 3.35;
        const col = safe ? 0x22c55e : 0xf59e0b;
        voutBarMat.color.setHex(col);
        voutBarMat.emissive.setHex(col);
      }
    };
  }

  /* ================= 8. CAPACITOR & RC ================= */
  buildCapacitorRC() {
    this.defaultCamPos.set(0, 3.8, 9.2);
    const bat = createBattery(1.3);
    bat.position.set(-3.5, 0.35, 0);
    bat.userData.addHolder();
    this.root.add(bat);
    const batPos = bat.getTerminalWorldPosition("POS");
    const batNeg = bat.getTerminalWorldPosition("NEG");

    const res = createResistor(1.2, 0.23, 10000);
    res.group.position.set(-1.3, 1.45, 0);
    this.root.add(res.group);
    const A = res.group.getTerminalWorldPosition("A");
    const B = res.group.getTerminalWorldPosition("B");

    const chargeMat = makeGlowMaterial(0x38bdf8, 1.2);
    chargeMat.transparent = true;
    const cap = createPlateCapacitor(0.9, 1.9, 1.5, chargeMat);
    cap.group.position.set(1.4, 0.95, 0);
    this.root.add(cap.group);
    const left = new THREE.Vector3(0.9, 1.45, 0);
    const right = new THREE.Vector3(1.9, 1.45, 0);
    const corner = new THREE.Vector3(2.9, 1.45, 0);
    const low = new THREE.Vector3(2.9, batNeg.y, 0.5);

    const w1 = makeWireTube([batPos, new THREE.Vector3(batPos.x, 1.45, 0), A], 0.058, 0xf97316, 0x9a3412, 0.3);
    const w2 = makeWireTube([B, left], 0.058, 0xf59e0b, 0x92400e, 0.24);
    const w3 = makeWireTube([right, corner, low, pt(batNeg.x + 0.45, batNeg.y, 0.5), batNeg], 0.058, 0x38bdf8, 0x0369a1, 0.25);
    this.root.add(w1.mesh, w2.mesh, w3.mesh);
    [A, B, left, right].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.085, p === A || p === B)));

    const lR = makeSpriteLabel("Resistor (R)", "#fbbf24"); lR.position.set(-1.3, 2.2, 0);
    const lC = makeSpriteLabel("Capacitor (C)", "#38bdf8"); lC.position.set(1.4, 2.45, 0);
    this.root.add(lR, lC);

    const loop = [createFlow(w1.curve, 0xfbbf24, 0.075), createFlow(w2.curve, 0xfbbf24, 0.075), createFlow(w3.curve, 0x38bdf8, 0.075)];
    loop.forEach((f) => this.root.add(f.group));
    let phase = 0;

    return {
      update: (dt, t, s) => {
        res.setValue((s.R || 10) * 1000);
        const period = Math.min(8, Math.max(2, (s.t5 || 5) * 0.6)) + 1;
        phase = (phase + dt) % period;
        const k = Math.min(1, phase / (period - 1));
        const charge = (1 - Math.exp(-5 * k)) / (1 - Math.exp(-5));
        cap.slab.scale.y = Math.max(0.04, charge);
        cap.slab.position.y = -0.82 * (1 - Math.max(0.04, charge));
        chargeMat.opacity = 0.25 + 0.6 * charge;
        const flow = Math.exp(-5 * k); // charging current dies away
        loop.forEach((f) => f.move(dt, flow > 0.03 ? 0.15 + flow * 1.6 : 0));
      }
    };
  }

  /* ================= 9. TRANSFORMER ================= */
  buildTransformer(n1 = 12, n2 = 6) {
    this.defaultCamPos.set(0.6, 3.8, 9.4);
    // Realistic laminated silicon-steel transformer core
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xb0bcc9,
      map: sharedLamTex,
      metalness: 0.78,
      roughness: 0.34
    });
    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.65, 0.78), coreMat);
    leftLeg.position.set(-1.6, 0.78, 0);
    leftLeg.castShadow = true;
    leftLeg.receiveShadow = true;
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.65, 0.78), coreMat);
    rightLeg.position.set(1.6, 0.78, 0);
    rightLeg.castShadow = true;
    rightLeg.receiveShadow = true;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.56, 0.78), coreMat);
    topBar.position.set(0, 1.88, 0);
    topBar.castShadow = true;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.56, 0.78), coreMat);
    botBar.position.set(0, -0.32, 0);
    botBar.castShadow = true;
    this.root.add(leftLeg, rightLeg, topBar, botBar);

    // Subtle lamination seams for hardware realism
    const seamMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    [-0.24, 0, 0.24].forEach((z) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.03, 0.02), seamMat);
      seam.position.set(0, 1.88, 0.395 + z * 0.01);
      this.root.add(seam);
    });

    const makeCoil = (xCenter, turns, color) => {
      const pts = [];
      const total = Math.max(80, turns * 14);
      for (let i = 0; i <= total; i++) {
        const f = i / total;
        const ang = f * turns * Math.PI * 2;
        const y = 0.02 + f * 1.5;
        pts.push(new THREE.Vector3(xCenter + Math.cos(ang) * 0.58, y, Math.sin(ang) * 0.58));
      }
      return new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), total, 0.052, 8, false),
        new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.24, emissive: color, emissiveIntensity: 0.28 })
      );
    };

    this.root.add(makeCoil(-1.6, n1, 0xf97316));
    this.root.add(makeCoil(1.6, n2, 0x38bdf8));
    [[-1, 0xf97316], [1, 0x38bdf8]].forEach(([side, color]) => {
      [0.02, 1.52].forEach((y) => {
        const from = new THREE.Vector3(side * 1.02, y, 0);
        const to = new THREE.Vector3(side * 3.0, y, 0);
        this.root.add(makeWireTube([from, to], 0.05, color).mesh, createBindingNode(to, 0xe0b553, 0.085, y < 1));
      });
    });

    // Rectangular magnetic flux loop orbiting neatly INSIDE the iron core path
    const fluxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.6, 1.88, 0.42),
      new THREE.Vector3(1.6, 1.88, 0.42),
      new THREE.Vector3(1.6, -0.32, 0.42),
      new THREE.Vector3(-1.6, -0.32, 0.42)
    ], true, "catmullrom", 0.08);
    const fluxPath = new THREE.Mesh(
      new THREE.TubeGeometry(fluxCurve, 72, 0.028, 8, true),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.5 })
    );
    this.root.add(fluxPath);

    const fluxBeads = createElectrons(14, 0xc084fc, 0.072);
    this.root.add(fluxBeads.group);

    const l1 = makeSpriteLabel(`${tc("Primary")} (${n1}T)`, "#fb923c"); l1.position.set(-1.6, 2.65, 0);
    const l2 = makeSpriteLabel(`${tc("Secondary")} (${n2}T)`, "#38bdf8"); l2.position.set(1.6, 2.65, 0);
    this.root.add(l1, l2);

    return {
      n1, n2,
      update: (dt, t, s) => {
        const powerFactor = Math.min(1.5, ((s.V1 || 230) / 230) * 0.7 + ((s.I2 || 4) / 20) * 0.6);
        const speed = 0.25 + powerFactor * 0.4;
        fluxBeads.items.forEach((e) => {
          e.t = (e.t + speed * dt) % 1;
          e.mesh.position.copy(fluxCurve.getPointAt(e.t));
        });
      }
    };
  }

  /* ================= 10. THREE-PHASE POWER ================= */
  buildThreePhase() {
    this.defaultCamPos.set(0, 3.6, 9.8);
    const count = 72;
    const colors = [0xef4444, 0xfbbf24, 0x38bdf8];
    const shifts = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
    const geo = new THREE.SphereGeometry(0.06, 10, 10);
    const waveMats = [];
    const waves = colors.map((col) => {
      const mat = makeGlowMaterial(col, 1.65);
      waveMats.push(mat);
      const beads = [];
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        this.root.add(m);
        beads.push(m);
      }
      return beads;
    });

    // Translucent Current I_L1 dashed wave showing cos φ phase shift live!
    const iMat = makeGlowMaterial(0x4ade80, 1.6);
    const iBeads = [];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), iMat);
      this.root.add(m);
      iBeads.push(m);
    }

    const axis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 8.6, 12),
      new THREE.MeshBasicMaterial({ color: 0x475569 })
    );
    axis.rotation.z = Math.PI / 2;
    axis.position.set(0, 1.35, 0);
    this.root.add(axis);

    const lbl1 = makeSpriteLabel("L1 (0°)", "#f87171"); lbl1.position.set(-2.9, 3.05, 0);
    const lbl2 = makeSpriteLabel("L2 (120°)", "#fbbf24"); lbl2.position.set(-0.9, 3.05, 0);
    const lbl3 = makeSpriteLabel("L3 (240°)", "#38bdf8"); lbl3.position.set(1.1, 3.05, 0);
    const lblI = makeSpriteLabel("I_L1 (φ)", "#4ade80"); lblI.position.set(3.1, 3.05, 0);
    this.root.add(lbl1, lbl2, lbl3, lblI);

    return {
      update: (dt, t, s) => {
        const ampV = 0.28 + Math.min(0.95, ((s.VL || 400) - 200) / 280 * 0.95);
        const ampI = 0.16 + Math.min(0.82, (s.IL || 16) / 60 * 0.82);
        const cosphi = Math.max(0.5, Math.min(1.0, s.cosphi || 0.85));
        const phi = Math.acos(cosphi);
        const glowBoost = 0.9 + ((s.IL || 16) / 60) * 1.4;
        waveMats.forEach((mat) => { mat.emissiveIntensity = glowBoost; });

        waves.forEach((beads, pIdx) => {
          const shift = shifts[pIdx];
          const z = (pIdx - 1) * 0.55;
          beads.forEach((m, k) => {
            const x = -4.0 + (k / (count - 1)) * 8.0;
            const y = 1.35 + Math.sin(k * 0.2 - t * 3.0 + shift) * ampV;
            m.position.set(x, y, z);
          });
        });

        iBeads.forEach((m, k) => {
          const x = -4.0 + (k / 35) * 8.0;
          const y = 1.35 + Math.sin(k * 0.4 - t * 3.0 - phi) * ampI;
          m.position.set(x, y, -0.55);
        });
      }
    };
  }

  /* ================= 11. RLC SERIES & RESONANCE ================= */
  buildRlcSeries() {
    this.defaultCamPos.set(0, 3.8, 9.6);
    const res = createResistor(1.15, 0.22, 30);
    res.group.position.set(-2.15, 1.15, 0);
    this.root.add(res.group);

    // Inductor between its two terminals
    this.root.add(createCoil(new THREE.Vector3(-0.65, 1.15, 0), new THREE.Vector3(0.65, 1.15, 0), { turns: 7, radius: 0.32, lead: 0.14 }));

    const cap = createPlateCapacitor(0.52, 1.1, 0.9, makeGlowMaterial(0x38bdf8, 0.9));
    cap.group.position.set(2.1, 1.15, 0);
    this.root.add(cap.group);
    const diel = cap.slab;

    // Clean terminal-to-terminal connecting wires
    const w1 = makeWireTube([new THREE.Vector3(-3.3, 1.15, 0), res.group.getTerminalWorldPosition("A")], 0.055, 0xf97316, 0x9a3412, 0.28);
    const w2 = makeWireTube([res.group.getTerminalWorldPosition("B"), new THREE.Vector3(-0.65, 1.15, 0)], 0.055, 0xf59e0b, 0x92400e, 0.24);
    const w3 = makeWireTube([new THREE.Vector3(0.65, 1.15, 0), new THREE.Vector3(1.8, 1.15, 0)], 0.055, 0x22c55e, 0x15803d, 0.24);
    const w4 = makeWireTube([new THREE.Vector3(2.4, 1.15, 0), new THREE.Vector3(3.3, 1.15, 0), new THREE.Vector3(3.3, -0.15, 0), new THREE.Vector3(-3.3, -0.15, 0), new THREE.Vector3(-3.3, 1.15, 0)], 0.055, 0x38bdf8, 0x0369a1, 0.24);
    this.root.add(w1.mesh, w2.mesh, w3.mesh, w4.mesh);

    [
      new THREE.Vector3(-3.3, 1.15, 0),
      res.group.getTerminalWorldPosition("A"),
      res.group.getTerminalWorldPosition("B"),
      new THREE.Vector3(-0.65, 1.15, 0),
      new THREE.Vector3(0.65, 1.15, 0),
      new THREE.Vector3(1.8, 1.15, 0),
      new THREE.Vector3(2.4, 1.15, 0),
      new THREE.Vector3(3.3, 1.15, 0)
    ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.078)));

    const lR = makeSpriteLabel("R", "#fbbf24"); lR.position.set(-2.15, 2.0, 0);
    const lL = makeSpriteLabel("L", "#fb923c"); lL.position.set(0, 2.0, 0);
    const lC = makeSpriteLabel("C", "#38bdf8"); lC.position.set(2.1, 2.0, 0);
    this.root.add(lR, lL, lC);

    const eFlow = createElectrons(14, 0x4ade80, 0.078);
    this.root.add(eFlow.group);
    const fullLoop = w4.curve;

    return {
      update: (dt, t, s) => {
        res.setValue(s.R || 30);
        const resBoost = s.isResonant ? 2.1 : 1.0;
        const speed = Math.min(0.9, ((s.I || 0.2) * 0.22 + 0.08) * resBoost);
        eFlow.items.forEach((e) => {
          const osc = Math.sin(t * (2.0 + speed * 5) + e.t * Math.PI * 2) * 0.06;
          const u = (e.t + osc + 1) % 1;
          e.mesh.position.copy(fullLoop.getPointAt(u));
        });
        diel.material.emissiveIntensity = 0.5 + Math.abs(Math.sin(t * 4.0)) * (s.isResonant ? 1.8 : 0.8);
      }
    };
  }

  /* ================= 12. DIODE & HALF-WAVE RECTIFIER ================= */
  buildDiodeRectifier() {
    this.defaultCamPos.set(0, 3.6, 9.6);
    const src = new THREE.Vector3(-3.0, 2.2, 0);
    const srcLow = new THREE.Vector3(-3.0, 1.2, 0);
    const an = new THREE.Vector3(-0.85, 2.2, 0);
    const ka = new THREE.Vector3(0.85, 2.2, 0);
    this.root.add(createDiode(an, ka, { radius: 0.27, length: 1.0 }).group);
    const load = createResistor(1.0, 0.2, 100);
    load.group.rotation.z = -Math.PI / 2;
    load.group.position.set(2.6, 1.28, 0);
    this.root.add(load.group);
    const lt = load.group.getTerminalWorldPosition("A");
    const lb = load.group.getTerminalWorldPosition("B");
    this.root.add(
      makeWireTube([src, an], 0.052, 0xf59e0b, 0x92400e, 0.28).mesh,
      makeWireTube([ka, new THREE.Vector3(2.6, 2.2, 0), lt], 0.052, 0x22c55e, 0x15803d, 0.3).mesh,
      makeWireTube([lb, new THREE.Vector3(2.6, 0.36, 0), new THREE.Vector3(-3.0, 0.36, 0), srcLow], 0.052, 0x38bdf8, 0x0369a1, 0.25).mesh
    );
    // AC source symbol
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 14, 48), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.3 }));
    ring.position.set(-3.0, 1.7, 0);
    const sine = [];
    for (let k = 0; k <= 40; k++) sine.push(new THREE.Vector3(-3.3 + (k / 40) * 0.6, 1.7 + Math.sin((k / 40) * Math.PI * 2) * 0.17, 0));
    this.root.add(ring, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sine), 60, 0.028, 8, false), makeGlowMaterial(0xfbbf24, 1.2)));
    this.root.add(rod(src, new THREE.Vector3(-3.0, 2.16, 0), 0.04, ring.material), rod(srcLow, new THREE.Vector3(-3.0, 1.24, 0), 0.04, ring.material));
    [an, ka, lt, lb].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.082, false)));

    const lblD = makeSpriteLabel("Diode (Si 0.7V)", "#e2e8f0"); lblD.position.set(0, 2.95, 0);
    const lblAC = makeSpriteLabel("AC Input", "#fbbf24"); lblAC.position.set(-3.0, 2.85, 0);
    const lblDC = makeSpriteLabel("Load R → DC", "#4ade80"); lblDC.position.set(2.6, 2.85, 0);
    this.root.add(lblD, lblAC, lblDC);

    const count = 42;
    const acGeo = new THREE.SphereGeometry(0.058, 10, 10);
    const acMat = makeGlowMaterial(0xfbbf24, 1.6);
    const dcMat = makeGlowMaterial(0x22c55e, 1.65);
    const acBeads = [];
    const dcBeads = [];
    for (let i = 0; i < count; i++) {
      const a = new THREE.Mesh(acGeo, acMat);
      const d = new THREE.Mesh(acGeo, dcMat);
      this.root.add(a, d);
      acBeads.push(a);
      dcBeads.push(d);
    }

    return {
      update: (dt, t, s) => {
        const amp = 0.18 + Math.min(0.24, ((s.Vrms || 12) / 24) * 0.24);
        load.setValue(s.R || 100);
        for (let i = 0; i < count; i++) {
          const frac = i / (count - 1);
          const phase = frac * Math.PI * 4 - t * 3.2;
          const xAc = -3.2 + frac * 2.8;
          const xDc = 0.4 + frac * 2.8;
          acBeads[i].position.set(xAc, -0.2 + Math.sin(phase) * amp, 0);
          dcBeads[i].position.set(xDc, -0.2 + Math.max(0, Math.sin(phase)) * amp, 0);
        }
      }
    };
  }

  /* ================= 13. FULL-WAVE BRIDGE RECTIFIER ================= */
  buildBridgeRectifier() {
    this.defaultCamPos.set(0, 3.8, 10.2);
    const V = (x, y) => new THREE.Vector3(x, y, 0);
    const top = V(-0.6, 2.5), bot = V(-0.6, -0.1), left = V(-2.1, 1.2), right = V(0.9, 1.2);
    // anode -> cathode; D1 + D2 conduct on the positive half-cycle, D3 + D4 on the negative
    const diode = (a, k) => {
      const d = createDiode(a, k, { radius: 0.19, length: 0.78 });
      this.root.add(d.group);
      return d.material;
    };
    const d1 = diode(left, top), d2 = diode(bot, right), d3 = diode(bot, left), d4 = diode(right, top);
    d1.emissive.setHex(0x22c55e); d2.emissive.setHex(0x22c55e);
    d3.emissive.setHex(0x38bdf8); d4.emissive.setHex(0x38bdf8);

    const load = createResistor(1.3, 0.22, 100);
    load.group.rotation.z = -Math.PI / 2;
    load.group.position.set(2.7, 1.2, 0);
    this.root.add(load.group);
    const lt = load.group.getTerminalWorldPosition("A");
    const lb = load.group.getTerminalWorldPosition("B");
    const acA = V(-3.4, 1.2);
    const acB = new THREE.Vector3(-3.4, 1.2, -1.1);
    const plus = makeWireTube([top, V(2.7, 2.5), lt], 0.052, 0xf97316, 0x9a3412, 0.28);
    const minus = makeWireTube([lb, V(2.7, -0.1), bot], 0.052, 0x38bdf8, 0x0369a1, 0.25);
    this.root.add(
      plus.mesh, minus.mesh,
      makeWireTube([acA, left], 0.052, 0xfbbf24, 0x92400e, 0.24).mesh,
      makeWireTube([acB, new THREE.Vector3(0.9, 1.2, -1.1), right], 0.052, 0xa78bfa, 0x6d28d9, 0.24).mesh
    );
    [top, bot, left, right].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.11, p !== top)));
    [acA, acB, lt, lb].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.09, p === acA || p === acB)));

    const label = (text, color, x, y, z = 0) => {
      const l = makeSpriteLabel(text, color);
      l.position.set(x, y, z);
      this.root.add(l);
    };
    label("+ DC Out", "#fb923c", -0.6, 3.1);
    label("− DC Out", "#38bdf8", -0.6, -0.55);
    label("AC ~", "#fbbf24", -3.4, 1.85);
    label("Load R", "#4ade80", 2.7, 3.1);

    const flow = createElectrons(8, 0xfbbf24, 0.075);
    this.root.add(flow.group);

    return {
      update: (dt, t, s) => {
        load.setValue(s.R || 100);
        const positive = Math.sin(t * ((s.f || 50) / 15)) >= 0;
        d1.emissiveIntensity = d2.emissiveIntensity = positive ? 0.9 : 0;
        d3.emissiveIntensity = d4.emissiveIntensity = positive ? 0 : 0.9;
        flow.items.forEach((e) => {
          e.t = (e.t + 0.35 * dt) % 1;
          e.mesh.position.copy(plus.curve.getPointAt(e.t));
        });
      }
    };
  }

  /* ================= 14. CAPACITOR FILTERING ================= */
  buildCapFilter() {
    this.defaultCamPos.set(0, 3.6, 9.4);
    const cap = createElectrolytic(0.62, 1.55);
    cap.position.set(-1.1, 1.0, 0);
    const rLoad = createResistor(1.3, 0.22, 220);
    rLoad.group.rotation.z = -Math.PI / 2;
    rLoad.group.position.set(1.05, 1.0, 0);
    this.root.add(cap, rLoad.group);
    const lt = rLoad.group.getTerminalWorldPosition("A");
    const lb = rLoad.group.getTerminalWorldPosition("B");

    const topIn = new THREE.Vector3(-2.9, 2.3, 0), botIn = new THREE.Vector3(-2.9, -0.3, 0);
    const capTopNode = new THREE.Vector3(-1.1, 2.3, 0), capBotNode = new THREE.Vector3(-1.1, -0.3, 0);
    this.root.add(
      makeWireTube([topIn, new THREE.Vector3(1.05, 2.3, 0), lt], 0.055, 0xf97316, 0x9a3412, 0.25).mesh,
      makeWireTube([botIn, new THREE.Vector3(1.05, -0.3, 0), lb], 0.055, 0x38bdf8, 0x0369a1, 0.25).mesh,
      rod(capTopNode, new THREE.Vector3(-1.1, 1.75, 0), 0.042, new THREE.MeshStandardMaterial({ color: 0xd7dee8, metalness: 0.9, roughness: 0.25 })),
      rod(capBotNode, new THREE.Vector3(-1.1, 0.25, 0), 0.042, new THREE.MeshStandardMaterial({ color: 0xd7dee8, metalness: 0.9, roughness: 0.25 }))
    );
    [topIn, botIn, capTopNode, capBotNode, lt, lb].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.09, p === botIn)));

    const glowMat = makeGlowMaterial(0x22c55e, 1.2);
    const rippleBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1, 0.55), glowMat);
    rippleBar.position.set(2.45, -0.3, 0);
    this.root.add(rippleBar);

    const lC = makeSpriteLabel("Filter Cap (C)", "#38bdf8"); lC.position.set(-1.1, 2.7, 0);
    const lR = makeSpriteLabel("Load R", "#fbbf24"); lR.position.set(1.35, 2.7, 0);
    const lO = makeSpriteLabel("V_out", "#4ade80"); lO.position.set(2.6, 2.1, 0);
    this.root.add(lC, lR, lO);
    lC.position.set(-1.1, 2.85, 0);
    lR.position.set(1.05, 2.85, 0);

    return {
      update: (dt, t, s) => {
        rLoad.setValue(s.R || 220);
        const rip = Math.min(1, (s.ripplePct || 5) / 40);
        const h = Math.max(0.2, (1 - rip * 0.65) * 2.2 + Math.sin(t * 6.0) * rip * 0.35);
        rippleBar.scale.y = h;
        rippleBar.position.y = -0.3 + h / 2;
      }
    };
  }

  /* ================= 15. ZENER VOLTAGE REGULATOR ================= */
  buildZenerRegulator() {
    this.defaultCamPos.set(0, 3.6, 9.4);
    const rs = createResistor(1.3, 0.22, 150); rs.group.position.set(-1.55, 1.85, 0);
    const rl = createResistor(1.1, 0.22, 330); rl.group.rotation.z = -Math.PI / 2; rl.group.position.set(1.75, 0.85, 0);
    // reverse biased: anode on the bottom rail, cathode (band) on the top rail
    const zener = createDiode(new THREE.Vector3(0.2, -0.15, 0), new THREE.Vector3(0.2, 1.85, 0), { bodyColor: 0xd9641e, bandColor: 0x111827, radius: 0.24, length: 0.9 });
    const zBody = { material: zener.material };
    zBody.material.emissive.setHex(0xf59e0b);
    this.root.add(rs.group, rl.group, zener.group);
    const inTop = new THREE.Vector3(-2.8, 1.85, 0), inBot = new THREE.Vector3(-2.8, -0.15, 0);
    this.root.add(createBindingNode(inTop, 0xe0b553, 0.09, false), createBindingNode(inBot, 0xe0b553, 0.09));

    const railTop = makeWireTube([rs.group.getTerminalWorldPosition("B"), new THREE.Vector3(1.75, 1.85, 0), rl.group.getTerminalWorldPosition("A")], 0.055, 0xf97316, 0x9a3412, 0.26);
    const railBot = makeWireTube([inBot, new THREE.Vector3(1.75, -0.15, 0), rl.group.getTerminalWorldPosition("B")], 0.055, 0x38bdf8, 0x0369a1, 0.26);
    this.root.add(railTop.mesh, railBot.mesh, makeWireTube([inTop, rs.group.getTerminalWorldPosition("A")], 0.055, 0xf97316, 0x9a3412, 0.26).mesh);

    [new THREE.Vector3(0.2, 1.85, 0), new THREE.Vector3(0.2, -0.15, 0), new THREE.Vector3(1.75, 1.85, 0), new THREE.Vector3(1.75, -0.15, 0)].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.085, p.y < 0));
    });

    const lRs = makeSpriteLabel("R_s", "#fbbf24"); lRs.position.set(-1.55, 2.55, 0);
    const lZ = makeSpriteLabel("Zener (V_z)", "#fbbf24"); lZ.position.set(0.2, 2.55, 0);
    const lRl = makeSpriteLabel("Load R_L", "#4ade80"); lRl.position.set(1.75, 2.55, 0);
    this.root.add(lRs, lZ, lRl);

    return {
      update: (dt, t, s) => {
        rs.setValue(s.Rs || 150);
        rl.setValue(s.Rl || 330);
        zBody.material.emissiveIntensity = s.regulating ? 0.45 + Math.sin(t * 4) * 0.15 : 0;
        zBody.material.color.setHex(s.regulating ? 0xd9641e : 0x64748b);
      }
    };
  }

  /* ================= 16. DC MOTOR & BACK-EMF ================= */
  buildDcMotor() {
    this.defaultCamPos.set(2.4, 3.2, 8.2);
    // Stator: steel yoke ring with two curved permanent magnets
    const steel = new THREE.MeshStandardMaterial({ color: 0x55637a, metalness: 0.8, roughness: 0.38 });
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.16, 18, 80), steel);
    yoke.position.set(0, 0.9, -0.35);
    yoke.castShadow = true;
    this.root.add(yoke);
    const magnet = (start, color) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, 1.3, start, start + Math.PI * 0.62, false);
      shape.absarc(0, 0, 0.86, start + Math.PI * 0.62, start, true);
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 40 }),
        new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.6 })
      );
      mesh.position.set(0, 0.9, -0.75);
      mesh.castShadow = true;
      this.root.add(mesh);
    };
    magnet(Math.PI * 0.69, 0xd61f45);
    magnet(-Math.PI * 0.31, 0x1f5fd6);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 1.3), steel);
    base.position.set(0, BENCH_Y + 0.12, -0.3);
    base.castShadow = true;
    this.root.add(base);

    // Brushes feeding the commutator, with supply leads
    const carbon = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.8 });
    [[-1, 0xf97316, "+"], [1, 0x38bdf8, "−"]].forEach(([side, color, sign]) => {
      const brush = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.2), carbon);
      brush.position.set(side * 0.47, 0.9, 1.05);
      const end = new THREE.Vector3(side * 2.4, -0.35, 1.05);
      this.root.add(brush, makeWireTube([new THREE.Vector3(side * 0.6, 0.9, 1.05), new THREE.Vector3(side * 1.75, 0.9, 1.05), new THREE.Vector3(side * 1.75, -0.35, 1.05), end], 0.05, color).mesh);
      this.root.add(createBindingNode(end, 0xe0b553, 0.1));
      const label = makeSpriteLabel(sign, side < 0 ? "#fb923c" : "#38bdf8");
      label.position.set(side * 2.4, 0.2, 1.05);
      label.scale.multiplyScalar(0.7);
      this.root.add(label);
    });

    // Spinning rotor assembly + shaft + fan indicator
    const rotor = new THREE.Group();
    rotor.position.set(0, 0.9, 0);
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.3, 40),
      new THREE.MeshStandardMaterial({ color: 0x64748b, map: sharedLamTex, metalness: 0.78, roughness: 0.3 })
    );
    core.rotation.x = Math.PI / 2;
    const coil = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 1.42, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 })
    );
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 3.1, 20),
      new THREE.MeshStandardMaterial({ color: 0xd0dce9, map: sharedMetalTex, metalness: 0.9, roughness: 0.2 })
    );
    shaft.rotation.x = Math.PI / 2;
    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.9, 0.1),
      makeGlowMaterial(0x22c55e, 1.3)
    );
    marker.position.set(0, 0.3, 1.48);
    const commutator = new THREE.Group();
    for (let k = 0; k < 8; k++) {
      const segment = new THREE.Mesh(
        new THREE.CylinderGeometry(0.33, 0.33, 0.34, 8, 1, false, (k / 8) * Math.PI * 2, Math.PI / 4 - 0.07),
        new THREE.MeshStandardMaterial({ color: 0xc8803c, metalness: 0.9, roughness: 0.28 })
      );
      segment.rotation.x = Math.PI / 2;
      segment.position.z = 1.05;
      commutator.add(segment);
    }
    marker.position.set(0, 0.34, 1.5);
    marker.scale.y = 0.5;
    rotor.add(core, coil, shaft, marker, commutator);
    this.root.add(rotor);

    const lN = makeSpriteLabel("N", "#fb7185"); lN.position.set(-1.9, 2.3, 0);
    const lS = makeSpriteLabel("S", "#38bdf8"); lS.position.set(1.9, 2.3, 0);
    this.root.add(lN, lS);

    return {
      update: (dt, t, s) => {
        const rpmNorm = Math.min(1.5, (s.rpm || 0) / 1500);
        rotor.rotation.z -= (0.4 + rpmNorm * 6.5) * dt;
      }
    };
  }

  /* ================= 17. STAR-DELTA (Y-Δ) ================= */
  buildStarDelta(mode = "star") {
    this.defaultCamPos.set(0, 4.0, 9.2);
    const p1 = new THREE.Vector3(0, 2.25, 0);
    const p2 = new THREE.Vector3(-1.9, -0.35, 0);
    const p3 = new THREE.Vector3(1.9, -0.35, 0);
    const center = new THREE.Vector3(0, 0.55, 0);

    [p1, p2, p3].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.14)));
    const l1 = makeSpriteLabel("L1", "#f87171"); l1.position.set(0, 2.85, 0);
    const l2 = makeSpriteLabel("L2", "#fbbf24"); l2.position.set(-2.35, -0.35, 0);
    const l3 = makeSpriteLabel("L3", "#38bdf8"); l3.position.set(2.35, -0.35, 0);
    this.root.add(l1, l2, l3);

    const delta = mode === "delta";
    const color = delta ? 0xf59e0b : 0x22c55e;
    const winding = (a, b) => {
      const dir = new THREE.Vector3().subVectors(b, a);
      const from = a.clone().addScaledVector(dir, 0.12);
      const to = b.clone().addScaledVector(dir, -0.12);
      this.root.add(makeWireTube([a, from], 0.06, color, color, 0.2).mesh, makeWireTube([to, b], 0.06, color, color, 0.2).mesh);
      this.root.add(createCoil(from, to, { turns: 10, radius: 0.22, wire: 0.038, color: delta ? 0xe8962e : 0x35b56a, lead: 0.1 }));
    };
    if (delta) {
      winding(p1, p2); winding(p2, p3); winding(p3, p1);
    } else {
      this.root.add(createBindingNode(center, 0x38bdf8, 0.16));
      winding(p1, center); winding(p2, center); winding(p3, center);
    }
    const lbl = makeSpriteLabel(delta ? "Delta (Δ) — Full Power" : "Star (Y) — Soft Start", delta ? "#fbbf24" : "#4ade80");
    lbl.position.set(0, delta ? -0.78 : -0.6, 0.6);
    this.root.add(lbl);
    return { update: () => {} };
  }

  /* ================= 18. SOLAR PV & MPPT ================= */
  buildSolarPv() {
    this.defaultCamPos.set(2.4, 3.6, 8.8);
    // Support stand
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.26, 1.4, 20),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, map: sharedMetalTex, metalness: 0.85, roughness: 0.25 })
    );
    stand.position.set(0, -0.05, 0);
    this.root.add(stand);

    // Tilted photovoltaic panel assembly
    const panelGroup = new THREE.Group();
    panelGroup.position.set(0, 0.85, 0);
    panelGroup.rotation.x = 0.5; // face the sun and the viewer
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.14, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xd0dce9, map: sharedMetalTex, metalness: 0.88, roughness: 0.24 })
    );
    const cellMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f3b8c,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      metalness: 0.45,
      roughness: 0.16,
      clearcoat: 0.9
    });
    const cells = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.16, 2.05), cellMat);
    panelGroup.add(frame, cells);
    const grid = new THREE.MeshStandardMaterial({ color: 0xc5d3e8, metalness: 0.8, roughness: 0.35 });
    for (let k = 1; k < 8; k++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.006, 2.05), grid);
      line.position.set(-1.775 + (k * 3.55) / 8, 0.083, 0);
      panelGroup.add(line);
    }
    for (let k = 1; k < 4; k++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.006, 0.025), grid);
      line.position.set(0, 0.083, -1.025 + (k * 2.05) / 4);
      panelGroup.add(line);
    }
    const bulb = createBulb();
    bulb.group.position.set(2.9, -0.35, 1.0);
    this.root.add(bulb.group);
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.36, 32), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.4 }));
    holder.position.set(2.9, -0.57, 1.0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.34), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 }));
    box.position.set(0, 0.45, 0.14);
    this.root.add(holder, box);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const red = makeWireTube([V(0.18, 0.4, 0.3), V(0.18, -0.6, 0.6), V(1.4, -0.66, 0.85), V(2.62, -0.55, 0.85)], 0.045, 0xf97316);
    const blue = makeWireTube([V(-0.18, 0.4, 0.3), V(-0.18, -0.64, 1.3), V(1.6, -0.66, 1.45), V(2.62, -0.57, 1.15)], 0.045, 0x38bdf8);
    this.root.add(red.mesh, blue.mesh);
    this.root.add(panelGroup);

    // Sun orb
    const sunMat = makeGlowMaterial(0xfbbf24, 1.8);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 28), sunMat);
    sun.position.set(-2.6, 2.9, 1.8);
    const sunLight = new THREE.PointLight(0xffd166, 2.2, 12);
    sunLight.position.copy(sun.position);
    this.root.add(sun, sunLight);

    const lPv = makeSpriteLabel("PV Array (DC)", "#38bdf8"); lPv.position.set(0, 2.35, 0);
    this.root.add(lPv);

    return {
      update: (dt, t, s) => {
        const gNorm = Math.min(1, (s.G || 800) / 1000);
        cellMat.emissiveIntensity = 0.08 + gNorm * 0.65;
        sunMat.emissiveIntensity = 0.5 + gNorm * 2.2;
        sunLight.intensity = 0.5 + gNorm * 3.5;
        bulb.glassMat.emissiveIntensity = 0.15 + gNorm * 1.6;
        bulb.filamentMat.emissiveIntensity = 0.4 + gNorm * 2.4;
        bulb.light.intensity = gNorm * 3;
        sun.scale.setScalar(0.7 + gNorm * 0.4);
      }
    };
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    if (!this.renderer) return;
    const rawDt = Math.min(0.05, this.clock.getDelta());
    const dt = this.paused ? 0 : rawDt * this.speed;
    if (!this.paused) this.simTime += dt;
    // Another view is open: don't keep the GPU busy drawing a hidden scene
    if (!this.renderer.domElement.offsetParent) return;
    if (this.sceneObj?.update) {
      this.sceneObj.update(dt, this.simTime, this.tools?.open ? openState(this.state) : this.state);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
