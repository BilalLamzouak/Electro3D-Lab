import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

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

function createTerminalLug(pos, color = 0xe0b553, scale = 1.0) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    map: sharedMetalTex,
    metalness: 0.9,
    roughness: 0.22
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.11 * scale, 0.14 * scale, 18), mat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115 * scale, 0.025 * scale, 10, 20), mat);
  ring.rotation.x = Math.PI / 2;
  g.add(collar, ring);
  g.position.copy(pos);
  return g;
}

function createBindingNode(pos, color = 0xd4a64a, radius = 0.12) {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({
    color,
    map: sharedMetalTex,
    metalness: 0.9,
    roughness: 0.24
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 18), postMat);
  sphere.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.15, radius * 0.2, 10, 20), postMat);
  ring.rotation.x = Math.PI / 2;
  g.add(sphere, ring);
  g.position.copy(pos);
  return g;
}

function makeWireTube(points, radius = 0.068, color = 0x5f7d9e, emissive = 0x000000, emissiveIntensity = 0) {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.06);
  const geo = new THREE.TubeGeometry(curve, Math.max(32, points.length * 12), radius, 14, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    metalness: 0.72,
    roughness: 0.28
  });
  return { mesh: new THREE.Mesh(geo, mat), curve };
}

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

function createResistor(length = 1.65, radius = 0.25) {
  const group = new THREE.Group();
  // Glossy ceramic body
  const bodyGeo = new THREE.CylinderGeometry(radius, radius, length, 32);
  bodyGeo.rotateZ(Math.PI / 2);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6cfa8,
    emissive: 0xff3b00,
    emissiveIntensity: 0,
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Brushed metallic end caps + tinned axial lead wires
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xd0dce9,
    map: sharedMetalTex,
    metalness: 0.88,
    roughness: 0.24
  });
  [-length / 2, length / 2].forEach((x) => {
    const capGeo = new THREE.CylinderGeometry(radius * 1.07, radius * 1.07, 0.24, 28);
    capGeo.rotateZ(Math.PI / 2);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.x = x;
    cap.castShadow = true;
    group.add(cap);

    const leadGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.42, 16);
    leadGeo.rotateZ(Math.PI / 2);
    const lead = new THREE.Mesh(leadGeo, capMat);
    lead.position.x = x + (x > 0 ? 0.22 : -0.22);
    lead.castShadow = true;
    group.add(lead);
  });

  // Classic color bands
  const bands = [0x92400e, 0x111827, 0xef4444, 0xfbbf24];
  bands.forEach((c, idx) => {
    const bg = new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.11, 28);
    bg.rotateZ(Math.PI / 2);
    const bm = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, metalness: 0.25, clearcoat: 0.6 });
    const band = new THREE.Mesh(bg, bm);
    band.position.x = -0.46 + idx * 0.27 + (idx === 3 ? 0.14 : 0);
    group.add(band);
  });

  // Explicit terminal markers (local coordinates at the ends of axial leads)
  const termOffset = length / 2 + 0.42;
  group.userData.terminals = {
    A: new THREE.Vector3(-termOffset, 0, 0),
    B: new THREE.Vector3(termOffset, 0, 0)
  };
  group.getTerminalWorldPosition = (name) => {
    group.updateMatrixWorld(true);
    const local = group.userData.terminals[name];
    return local ? local.clone().applyMatrix4(group.matrixWorld) : group.position.clone();
  };

  return { group, bodyMat };
}

function createBulb() {
  const group = new THREE.Group();
  // Threaded brass Edison screw base
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a64a,
    map: sharedMetalTex,
    metalness: 0.9,
    roughness: 0.26
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.4, 28), brassMat);
  base.position.y = 0.2;
  base.castShadow = true;
  group.add(base);

  // Realistic screw threads
  [0.12, 0.2, 0.28].forEach((y) => {
    const thread = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.024, 10, 28), brassMat);
    thread.rotation.x = Math.PI / 2;
    thread.position.y = y;
    group.add(thread);
  });

  // Dark glass contact collar at bottom
  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.3 })
  );
  foot.position.y = 0.02;
  group.add(foot);

  // Inner filament support wires
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  [-0.12, 0.12].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), wireMat);
    post.position.set(x, 0.54, 0);
    group.add(post);
  });

  // Glowing inner tungsten filament coil
  const filamentMat = makeGlowMaterial(0xffb703, 1.4);
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 12, 28, Math.PI), filamentMat);
  filament.position.y = 0.69;
  group.add(filament);

  // Physical translucent glass globe with crisp specular highlight
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8dc,
    emissive: 0xffc83d,
    emissiveIntensity: 0.32,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transmission: 0.35,
    ior: 1.45,
    transparent: true,
    opacity: 0.8
  });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.47, 36, 36), glassMat);
  globe.position.y = 0.75;
  group.add(globe);

  const light = new THREE.PointLight(0xffcf55, 1.5, 9);
  light.position.y = 0.78;
  group.add(light);

  return { group, glassMat, filamentMat, light };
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

  // Exact world-space terminal positions (+ top center button, - bottom center button)
  group.userData.terminals = {
    POS: new THREE.Vector3(0, height / 2 + 0.17, 0),
    NEG: new THREE.Vector3(0, -height / 2 - 0.05, 0)
  };
  group.getTerminalWorldPosition = (name) => {
    group.updateMatrixWorld(true);
    const local = group.userData.terminals[name];
    return local ? local.clone().applyMatrix4(group.matrixWorld) : group.position.clone();
  };

  return group;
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
  }

  resetCamera() {
    if (!this.camera) return;
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.set(0, 0.5, 0);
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

    this.updateState(this.state);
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
  }

  /* ================= 1. OHM'S LAW ================= */
  buildOhm() {
    this.defaultCamPos.set(0, 4.1, 8.2);
    const bat = createBattery(1.55);
    bat.position.set(-2.9, 0.56, 0);
    this.root.add(bat);

    const lblV = makeSpriteLabel("V Source", "#fb7185");
    lblV.position.set(-2.9, 2.0, 0);
    this.root.add(lblV);

    const res = createResistor(1.95, 0.28);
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
    const rightBot = new THREE.Vector3(2.9, batNeg.y, 0);

    // Positive DC wire (orange-red): Battery(+) -> Resistor Terminal A
    const topWire = makeWireTube([batPos, topCorner, resA], 0.065, 0xf97316, 0x9a3412, 0.3);
    // Negative DC return wire (blue-cyan): Resistor Terminal B -> Battery(-)
    const retWire = makeWireTube([resB, rightTop, rightBot, batNeg], 0.065, 0x38bdf8, 0x0369a1, 0.25);
    this.root.add(topWire.mesh, retWire.mesh);

    // Brass terminal lugs & corner clamps at exact physical joints
    [batPos, resA, resB, rightTop, rightBot, batNeg].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.1));
    });

    // Electron drift path split around the resistor body (A -> B flows over/along lead surface cleanly)
    const curvePos = topWire.curve;
    const curveNeg = retWire.curve;

    const ePos = createElectrons(7, 0xfbbf24, 0.088);
    const eNeg = createElectrons(15, 0x38bdf8, 0.088);
    this.root.add(ePos.group, eNeg.group);

    return {
      update: (dt, t, s) => {
        const I = s.I || 0;
        const P = s.P || 0;
        const speed = Math.min(0.9, I * 0.045);
        ePos.items.forEach((e) => {
          e.t = (e.t + speed * dt) % 1;
          e.mesh.position.copy(curvePos.getPointAt(e.t));
        });
        eNeg.items.forEach((e) => {
          e.t = (e.t + speed * 0.52 * dt) % 1;
          e.mesh.position.copy(curveNeg.getPointAt(e.t));
        });
        const heat = Math.min(1, P / 500);
        res.bodyMat.emissiveIntensity = heat * 2.5;
        heatLight.intensity = heat * 4.0;
      }
    };
  }

  /* ================= 2. POWER & ENERGY ================= */
  buildPower() {
    this.defaultCamPos.set(0, 3.9, 8.2);
    // Smart meter housing + spinning rotor
    const meterBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.95, 0.48, 42),
      new THREE.MeshStandardMaterial({ color: 0x162238, metalness: 0.72, roughness: 0.28 })
    );
    meterBase.position.set(-1.7, -0.5, 0);
    this.root.add(meterBase);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.8, 0.03, 12, 64),
      makeGlowMaterial(0x38bdf8, 1.1)
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(-1.7, -0.27, 0);
    this.root.add(glowRing);

    const rotor = new THREE.Group();
    rotor.position.set(-1.7, -0.16, 0);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.42, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 })
    );
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.165, 0.14),
      makeGlowMaterial(0xf43f5e, 1.5)
    );
    rotor.add(disc, stripe);
    this.root.add(rotor);

    const lblM = makeSpriteLabel("kWh Meter", "#38bdf8");
    lblM.position.set(-1.7, 0.65, 0);
    this.root.add(lblM);

    // Smart Bulb
    const bulb = createBulb();
    bulb.group.position.set(1.9, -0.35, 0);
    bulb.group.scale.setScalar(1.4);
    this.root.add(bulb.group);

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
    [
      new THREE.Vector3(-0.05, -0.42, 0.22),
      new THREE.Vector3(-0.05, -0.48, -0.22),
      new THREE.Vector3(1.56, -0.22, 0.14),
      new THREE.Vector3(1.56, -0.26, -0.14)
    ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.088)));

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
    this.root.add(bat);

    const batPos = bat.getTerminalWorldPosition("POS");
    const batNeg = bat.getTerminalWorldPosition("NEG");

    if (mode === "kvl") {
      const kvlTop = new THREE.Vector3(batPos.x, 1.5, 0);
      const r1 = createResistor(1.3, 0.22); r1.group.position.set(-0.9, 1.5, 0); this.root.add(r1.group);
      const r2 = createResistor(1.3, 0.22); r2.group.position.set(1.4, 1.5, 0); this.root.add(r2.group);
      const r1A = r1.group.getTerminalWorldPosition("A");
      const r1B = r1.group.getTerminalWorldPosition("B");
      const r2A = r2.group.getTerminalWorldPosition("A");
      const r2B = r2.group.getTerminalWorldPosition("B");
      const cRT = new THREE.Vector3(3.2, 1.5, 0);
      const cRB = new THREE.Vector3(3.2, batNeg.y, 0);

      const wPos = makeWireTube([batPos, kvlTop, r1A], 0.06, 0xf97316, 0x9a3412, 0.28);
      const wMid = makeWireTube([r1B, r2A], 0.06, 0xf59e0b, 0x92400e, 0.22);
      const wRet = makeWireTube([r2B, cRT, cRB, batNeg], 0.06, 0x38bdf8, 0x0369a1, 0.25);
      this.root.add(wPos.mesh, wMid.mesh, wRet.mesh);

      [batPos, kvlTop, r1A, r1B, r2A, r2B, cRT, cRB, batNeg].forEach((p) => {
        this.root.add(createBindingNode(p, 0xe0b553, 0.088));
      });

      const pS = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), makeGlowMaterial(0x38bdf8, 1.1));
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), makeGlowMaterial(0xf59e0b, 1.1));
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), makeGlowMaterial(0x22c55e, 1.1));
      pS.position.set(-3.2, 0, -1.35);
      p1.position.set(-0.9, 0, -1.35);
      p2.position.set(1.4, 0, -1.35);
      this.root.add(pS, p1, p2);

      const lS = makeSpriteLabel("Vs", "#38bdf8"); lS.position.set(-3.2, 2.35, -1.35);
      const l1 = makeSpriteLabel("V₁", "#fbbf24"); l1.position.set(-0.9, 2.35, -1.35);
      const l2 = makeSpriteLabel("V₂", "#4ade80"); l2.position.set(1.4, 2.35, -1.35);
      this.root.add(lS, l1, l2);

      const ePos = createElectrons(6, 0xfbbf24, 0.082);
      const eRet = createElectrons(12, 0x38bdf8, 0.082);
      this.root.add(ePos.group, eRet.group);

      return {
        update: (dt, t, s) => {
          const speed = Math.min(0.85, (s.I || 0) * 0.08 + 0.05);
          ePos.items.forEach((e) => { e.t = (e.t + speed * dt) % 1; e.mesh.position.copy(wPos.curve.getPointAt(e.t)); });
          eRet.items.forEach((e) => { e.t = (e.t + speed * 0.5 * dt) % 1; e.mesh.position.copy(wRet.curve.getPointAt(e.t)); });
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
    const trunkOut = makeWireTube([nodeBPos, batNeg], 0.066, 0x38bdf8, 0x0369a1, 0.3);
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
    this.root.add(trunkIn.mesh, trunkOut.mesh, b1.mesh, b2.mesh);

    const nodeGeo = new THREE.SphereGeometry(0.18, 24, 24);
    const nodeMat = makeGlowMaterial(0xfbbf24, 1.5);
    const nA = new THREE.Mesh(nodeGeo, nodeMat); nA.position.copy(nodeAPos);
    const nB = new THREE.Mesh(nodeGeo, nodeMat); nB.position.copy(nodeBPos);
    this.root.add(nA, nB);

    const lblA = makeSpriteLabel("Node A", "#fbbf24"); lblA.position.set(-1.4, 2.25, 0);
    const lblB = makeSpriteLabel("Node B", "#fbbf24"); lblB.position.set(2.2, -0.82, 0.35);
    const lblI1 = makeSpriteLabel("I₁", "#4ade80"); lblI1.position.set(0.4, 2.52, -1.25);
    const lblI2 = makeSpriteLabel("I₂", "#c4b5fd"); lblI2.position.set(0.4, 0.52, 1.55);
    this.root.add(lblA, lblB, lblI1, lblI2);

    const r1 = createResistor(1.3, 0.21); r1.group.position.set(0.4, 1.48, -1.25);
    const r2 = createResistor(1.3, 0.21); r2.group.position.set(0.4, 1.48, 1.25);
    this.root.add(r1.group, r2.group);

    // Soldered brass ferrules at battery posts, branch corners, and resistor leads
    [
      batPos,
      batNeg,
      new THREE.Vector3(-1.4, 1.48, -1.25),
      new THREE.Vector3(-1.4, 1.48, 1.25),
      r1.group.getTerminalWorldPosition("A"),
      r1.group.getTerminalWorldPosition("B"),
      r2.group.getTerminalWorldPosition("A"),
      r2.group.getTerminalWorldPosition("B"),
      new THREE.Vector3(2.2, 1.48, -1.25),
      new THREE.Vector3(2.2, 1.48, 1.25)
    ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.082)));

    const eTot = createElectrons(4, 0x38bdf8, 0.088);
    const e1 = createElectrons(9, 0x4ade80, 0.08);
    const e2 = createElectrons(9, 0xc4b5fd, 0.08);
    this.root.add(eTot.group, e1.group, e2.group);

    return {
      update: (dt, t, s) => {
        const sTot = Math.min(1.1, (s.Itot || 1) * 0.08 + 0.05);
        const s1 = Math.min(0.9, (s.I1 || 0.5) * 0.08 + 0.03);
        const s2 = Math.min(0.9, (s.I2 || 0.5) * 0.08 + 0.03);
        eTot.items.forEach((e) => { e.t = (e.t + sTot * dt) % 1; e.mesh.position.copy(trunkIn.curve.getPointAt(e.t)); });
        e1.items.forEach((e) => { e.t = (e.t + s1 * dt) % 1; e.mesh.position.copy(b1.curve.getPointAt(e.t)); });
        e2.items.forEach((e) => { e.t = (e.t + s2 * dt) % 1; e.mesh.position.copy(b2.curve.getPointAt(e.t)); });
      }
    };
  }

  /* ================= 4. SERIES & PARALLEL ================= */
  buildSeriesParallel(mode) {
    this.defaultCamPos.set(0, 4.3, 8.8);
    const bat = createBattery(1.48);
    bat.position.set(-3.1, 0.54, 0);
    this.root.add(bat);

    const bulb1 = createBulb();
    const bulb2 = createBulb();
    this.root.add(bulb1.group, bulb2.group);

    if (mode === "parallel") {
      bulb1.group.position.set(0.5, 0.5, -1.3);
      bulb2.group.position.set(0.5, 0.5, 1.3);
      const l1 = makeSpriteLabel("R₁", "#4ade80"); l1.position.set(0.5, 2.05, -1.3);
      const l2 = makeSpriteLabel("R₂", "#c4b5fd"); l2.position.set(0.5, 2.05, 1.3);
      this.root.add(l1, l2);

      const batPos = bat.getTerminalWorldPosition("POS");
      const batNeg = bat.getTerminalWorldPosition("NEG");
      const w1 = makeWireTube([
        batPos,
        new THREE.Vector3(-1.4, 0.56, -1.3),
        new THREE.Vector3(0.24, 0.56, -1.3)
      ], 0.056, 0x22c55e, 0x15803d, 0.25);
      const w1R = makeWireTube([
        new THREE.Vector3(0.76, 0.56, -1.3),
        new THREE.Vector3(2.5, 0.56, -1.3),
        new THREE.Vector3(2.5, batNeg.y, 0),
        batNeg
      ], 0.056, 0x22c55e, 0x15803d, 0.25);
      const w2 = makeWireTube([
        batPos,
        new THREE.Vector3(-1.4, 0.56, 1.3),
        new THREE.Vector3(0.24, 0.56, 1.3)
      ], 0.056, 0xa78bfa, 0x6d28d9, 0.25);
      const w2R = makeWireTube([
        new THREE.Vector3(0.76, 0.56, 1.3),
        new THREE.Vector3(2.5, 0.56, 1.3),
        new THREE.Vector3(2.5, batNeg.y, 0),
        batNeg
      ], 0.056, 0xa78bfa, 0x6d28d9, 0.25);
      this.root.add(w1.mesh, w1R.mesh, w2.mesh, w2R.mesh);
      // Brass terminal lugs on bulb sockets and battery/branch junctions
      [
        batPos,
        batNeg,
        new THREE.Vector3(0.24, 0.56, -1.3),
        new THREE.Vector3(0.76, 0.56, -1.3),
        new THREE.Vector3(0.24, 0.56, 1.3),
        new THREE.Vector3(0.76, 0.56, 1.3),
        new THREE.Vector3(2.5, batNeg.y, 0)
      ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.085)));
      const e1 = createElectrons(7, 0x4ade80, 0.082);
      const e2 = createElectrons(7, 0xc4b5fd, 0.082);
      this.root.add(e1.group, e2.group);
      return {
        update: (dt, t, s) => {
          const sp1 = Math.min(0.85, (s.I1 || 0) * 0.055 + 0.03);
          const sp2 = Math.min(0.85, (s.I2 || 0) * 0.055 + 0.03);
          e1.items.forEach((e) => { e.t = (e.t + sp1 * dt) % 1; e.mesh.position.copy(w1.curve.getPointAt(e.t)); });
          e2.items.forEach((e) => { e.t = (e.t + sp2 * dt) % 1; e.mesh.position.copy(w2.curve.getPointAt(e.t)); });
          const g1 = Math.min(2.6, (s.V1 || 0) * (s.I1 || 0) / 140);
          const g2 = Math.min(2.6, (s.V2 || 0) * (s.I2 || 0) / 140);
          bulb1.glassMat.emissiveIntensity = 0.2 + g1;
          bulb1.light.intensity = 0.5 + g1 * 1.6;
          bulb2.glassMat.emissiveIntensity = 0.2 + g2;
          bulb2.light.intensity = 0.5 + g2 * 1.6;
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
    const cornerRB = new THREE.Vector3(2.85, batNeg.y, 0);

    const wPos = makeWireTube([batPos, new THREE.Vector3(batPos.x, 1.09, 0), b1L], 0.058, 0xf97316, 0x9a3412, 0.25);
    const wMid = makeWireTube([b1R, b2L], 0.058, 0xf59e0b, 0x92400e, 0.22);
    const wRet = makeWireTube([b2R, cornerRT, cornerRB, batNeg], 0.058, 0x38bdf8, 0x0369a1, 0.25);
    this.root.add(wPos.mesh, wMid.mesh, wRet.mesh);

    [batPos, b1L, b1R, b2L, b2R, cornerRT, cornerRB, batNeg].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.082));
    });

    const ePos = createElectrons(6, 0xfbbf24, 0.078);
    const eMid = createElectrons(4, 0xfbbf24, 0.078);
    const eRet = createElectrons(12, 0x38bdf8, 0.078);
    this.root.add(ePos.group, eMid.group, eRet.group);

    return {
      update: (dt, t, s) => {
        const sp = Math.min(0.85, (s.Itot || 0) * 0.065 + 0.04);
        ePos.items.forEach((e) => { e.t = (e.t + sp * dt) % 1; e.mesh.position.copy(wPos.curve.getPointAt(e.t)); });
        eMid.items.forEach((e) => { e.t = (e.t + sp * 1.4 * dt) % 1; e.mesh.position.copy(wMid.curve.getPointAt(e.t)); });
        eRet.items.forEach((e) => { e.t = (e.t + sp * 0.45 * dt) % 1; e.mesh.position.copy(wRet.curve.getPointAt(e.t)); });
        const g1 = Math.min(2.6, (s.V1 || 0) * (s.I1 || 0) / 120);
        const g2 = Math.min(2.6, (s.V2 || 0) * (s.I2 || 0) / 120);
        bulb1.glassMat.emissiveIntensity = 0.2 + g1;
        bulb1.light.intensity = 0.4 + g1 * 1.5;
        bulb2.glassMat.emissiveIntensity = 0.2 + g2;
        bulb2.light.intensity = 0.4 + g2 * 1.5;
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
    this.defaultCamPos.set(0, 3.6, 8.8);
    const rTop = createResistor(1.38, 0.24);
    rTop.group.rotation.z = Math.PI / 2;
    rTop.group.position.set(-0.9, 1.78, 0);
    const rBot = createResistor(1.38, 0.24);
    rBot.group.rotation.z = Math.PI / 2;
    rBot.group.position.set(-0.9, -0.02, 0);
    this.root.add(rTop.group, rBot.group);

    // Clean vertical rail from VCC terminal to GND symbol + V_in/V_out probe wires
    const rail = makeWireTube([
      new THREE.Vector3(-0.9, 2.7, 0),
      new THREE.Vector3(-0.9, -0.78, 0)
    ], 0.055, 0xf97316, 0x9a3412, 0.28);
    const inWire = makeWireTube([
      new THREE.Vector3(-2.15, 2.7, 0),
      new THREE.Vector3(-0.9, 2.7, 0)
    ], 0.055, 0xf43f5e, 0xbe123c, 0.3);
    const tap = makeWireTube([
      new THREE.Vector3(-0.9, 0.88, 0),
      new THREE.Vector3(1.55, 0.88, 0)
    ], 0.058, 0x38bdf8, 0x0369a1, 0.35);
    this.root.add(rail.mesh, inWire.mesh, tap.mesh);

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
    ].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.082)));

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
      update: (dt, t, s) => {
        const sp = Math.min(0.6, (s.ImA || 0.2) * 0.1 + 0.08);
        electrons.items.forEach((e) => {
          e.t = (e.t + sp * dt) % 1;
          e.mesh.position.copy(rail.curve.getPointAt(e.t));
        });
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
    this.defaultCamPos.set(0, 3.8, 8.8);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0x334155,
      emissiveIntensity: 0.35,
      metalness: 0.45,
      roughness: 0.3
    });
    const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 1.9), plateMat);
    const pRight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 1.9), plateMat);
    pLeft.position.set(-0.9, 0.75, 0);
    pRight.position.set(0.9, 0.75, 0);
    this.root.add(pLeft, pRight);

    const chargeMat = makeGlowMaterial(0x38bdf8, 1.2);
    const chargeField = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.65), chargeMat);
    chargeField.position.set(0, -0.35, 0);
    this.root.add(chargeField);

    const leadL = makeWireTube([new THREE.Vector3(-3.0, 0.75, 0), new THREE.Vector3(-1.0, 0.75, 0)], 0.065, 0xf97316, 0x9a3412, 0.3);
    const leadR = makeWireTube([new THREE.Vector3(1.0, 0.75, 0), new THREE.Vector3(3.0, 0.75, 0)], 0.065, 0x38bdf8, 0x0369a1, 0.3);
    this.root.add(leadL.mesh, leadR.mesh);

    const rRes = createResistor(1.2, 0.2);
    rRes.group.position.set(-2.1, 0.75, 0);
    this.root.add(rRes.group);

    // Brass plate terminals & resistor lead clamps
    [
      new THREE.Vector3(-3.0, 0.75, 0),
      new THREE.Vector3(-2.78, 0.75, 0),
      new THREE.Vector3(-1.42, 0.75, 0),
      new THREE.Vector3(-1.0, 0.75, 0),
      new THREE.Vector3(1.0, 0.75, 0),
      new THREE.Vector3(3.0, 0.75, 0)
    ].forEach((p) => this.root.add(createTerminalLug(p, 0xe0b553, 0.95)));

    const lC = makeSpriteLabel("Capacitor (C)", "#38bdf8"); lC.position.set(0, 2.35, 0);
    const lR = makeSpriteLabel("Resistor (R)", "#fbbf24"); lR.position.set(-2.1, 1.5, 0);
    this.root.add(lC, lR);

    return {
      update: (dt, t, s) => {
        const tau = Math.max(0.2, s.tau || 2.2);
        const cycle = (t % (Math.min(8, tau * 3.5) + 1.5));
        const pct = 1 - Math.exp(-cycle / Math.min(2.2, tau));
        const h = Math.max(0.08, pct * 2.15);
        chargeField.scale.y = h;
        chargeField.position.y = -0.38 + h / 2;
        chargeMat.emissiveIntensity = 0.4 + pct * 1.6;
        const col = pct < 0.63 ? 0x38bdf8 : pct < 0.9 ? 0x22c55e : 0xa78bfa;
        chargeMat.color.setHex(col);
        chargeMat.emissive.setHex(col);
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

    const l1 = makeSpriteLabel(`Primary (${n1}T)`, "#fb923c"); l1.position.set(-1.6, 2.65, 0);
    const l2 = makeSpriteLabel(`Secondary (${n2}T)`, "#38bdf8"); l2.position.set(1.6, 2.65, 0);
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
    const res = createResistor(1.15, 0.22);
    res.group.position.set(-2.15, 1.15, 0);
    this.root.add(res.group);

    // Compact copper inductor coil
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const f = i / 120;
      const ang = f * 7 * Math.PI * 2;
      pts.push(new THREE.Vector3(-0.65 + f * 1.3, 1.15 + Math.sin(ang) * 0.34, Math.cos(ang) * 0.34));
    }
    const coil = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.048, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 })
    );
    this.root.add(coil);

    // Parallel-plate capacitor
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, map: sharedMetalTex, metalness: 0.85, roughness: 0.25 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.9), plateMat); p1.position.set(1.85, 1.15, 0);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.9), plateMat); p2.position.set(2.35, 1.15, 0);
    const diel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.72), makeGlowMaterial(0x38bdf8, 0.9));
    diel.position.set(2.1, 1.15, 0);
    this.root.add(p1, p2, diel);

    // Clean terminal-to-terminal connecting wires
    const w1 = makeWireTube([new THREE.Vector3(-3.3, 1.15, 0), res.group.getTerminalWorldPosition("A")], 0.055, 0xf97316, 0x9a3412, 0.28);
    const w2 = makeWireTube([res.group.getTerminalWorldPosition("B"), new THREE.Vector3(-0.65, 1.15, 0)], 0.055, 0xf59e0b, 0x92400e, 0.24);
    const w3 = makeWireTube([new THREE.Vector3(0.65, 1.15, 0), new THREE.Vector3(1.77, 1.15, 0)], 0.055, 0x22c55e, 0x15803d, 0.24);
    const w4 = makeWireTube([new THREE.Vector3(2.43, 1.15, 0), new THREE.Vector3(3.3, 1.15, 0), new THREE.Vector3(3.3, -0.15, 0), new THREE.Vector3(-3.3, -0.15, 0), new THREE.Vector3(-3.3, 1.15, 0)], 0.055, 0x38bdf8, 0x0369a1, 0.24);
    this.root.add(w1.mesh, w2.mesh, w3.mesh, w4.mesh);

    [
      new THREE.Vector3(-3.3, 1.15, 0),
      res.group.getTerminalWorldPosition("A"),
      res.group.getTerminalWorldPosition("B"),
      new THREE.Vector3(-0.65, 1.15, 0),
      new THREE.Vector3(0.65, 1.15, 0),
      new THREE.Vector3(1.77, 1.15, 0),
      new THREE.Vector3(2.43, 1.15, 0),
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
    // Cylindrical silicon diode body + silver cathode band
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 1.35, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x1f2937, metalness: 0.25, roughness: 0.3, clearcoat: 0.5 })
    );
    body.rotation.z = Math.PI / 2;
    body.position.set(0, 1.95, 0);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.18, 28),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
    );
    band.rotation.z = Math.PI / 2;
    band.position.set(0.42, 1.95, 0);
    this.root.add(body, band);

    const wIn = makeWireTube([new THREE.Vector3(-2.6, 1.95, 0), new THREE.Vector3(-0.68, 1.95, 0)], 0.055, 0xf59e0b, 0x92400e, 0.28);
    const wOut = makeWireTube([new THREE.Vector3(0.68, 1.95, 0), new THREE.Vector3(2.6, 1.95, 0)], 0.055, 0x22c55e, 0x15803d, 0.3);
    this.root.add(wIn.mesh, wOut.mesh);
    [new THREE.Vector3(-0.68, 1.95, 0), new THREE.Vector3(0.68, 1.95, 0)].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.085));
    });

    const lblD = makeSpriteLabel("Diode (Si 0.7V)", "#e2e8f0"); lblD.position.set(0, 2.75, 0);
    const lblAC = makeSpriteLabel("AC Input", "#fbbf24"); lblAC.position.set(-2.3, 1.25, 0);
    const lblDC = makeSpriteLabel("Rectified DC", "#4ade80"); lblDC.position.set(2.3, 1.25, 0);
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
        const amp = 0.35 + Math.min(0.65, ((s.Vrms || 12) / 24) * 0.65);
        for (let i = 0; i < count; i++) {
          const frac = i / (count - 1);
          const phase = frac * Math.PI * 4 - t * 3.2;
          const xAc = -3.8 + frac * 3.2;
          const xDc = 0.6 + frac * 3.2;
          acBeads[i].position.set(xAc, 0.25 + Math.sin(phase) * amp, 0);
          dcBeads[i].position.set(xDc, 0.25 + Math.max(0, Math.sin(phase)) * amp, 0);
        }
      }
    };
  }

  /* ================= 13. FULL-WAVE BRIDGE RECTIFIER ================= */
  buildBridgeRectifier() {
    this.defaultCamPos.set(0, 3.8, 9.8);
    const makeDiode = (a, b, color) => {
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(b, a);
      const mat = new THREE.MeshPhysicalMaterial({ color: 0x1f2937, emissive: color, emissiveIntensity: 0.15, roughness: 0.3, clearcoat: 0.5 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.75, 22), mat);
      body.position.copy(mid);
      body.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const wire = makeWireTube([a, b], 0.048, 0x64748b);
      this.root.add(wire.mesh, body);
      return mat;
    };

    const top = new THREE.Vector3(0, 2.3, 0);
    const bot = new THREE.Vector3(0, -0.1, 0);
    const left = new THREE.Vector3(-1.85, 1.1, 0);
    const right = new THREE.Vector3(1.85, 1.1, 0);

    const d1 = makeDiode(left, top, 0x22c55e);
    const d2 = makeDiode(bot, right, 0x22c55e);
    const d3 = makeDiode(bot, left, 0x38bdf8);
    const d4 = makeDiode(right, top, 0x38bdf8);

    [top, bot, left, right].forEach((p) => this.root.add(createBindingNode(p, 0xe0b553, 0.11)));

    const lT = makeSpriteLabel("+ DC Out", "#4ade80"); lT.position.set(0, 2.95, 0);
    const lB = makeSpriteLabel("− DC Out", "#38bdf8"); lB.position.set(0, -0.7, 0);
    const lAC = makeSpriteLabel("AC Bridge", "#fbbf24"); lAC.position.set(0, 1.1, 0.3);
    this.root.add(lT, lB, lAC);

    return {
      update: (dt, t, s) => {
        const half = Math.sin(t * ((s.f || 50) / 15));
        const posActive = half >= 0;
        d1.emissiveIntensity = posActive ? 1.8 : 0.05;
        d2.emissiveIntensity = posActive ? 1.8 : 0.05;
        d3.emissiveIntensity = !posActive ? 1.8 : 0.05;
        d4.emissiveIntensity = !posActive ? 1.8 : 0.05;
      }
    };
  }

  /* ================= 14. CAPACITOR FILTERING ================= */
  buildCapFilter() {
    this.defaultCamPos.set(0, 3.6, 9.4);
    const capBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 2.0, 32),
      new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.35, roughness: 0.25, clearcoat: 0.65 })
    );
    capBody.position.set(-1.1, 1.0, 0);
    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.1, 32),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, map: sharedMetalTex, metalness: 0.88, roughness: 0.22 })
    );
    capTop.position.set(-1.1, 2.02, 0);
    const rLoad = createResistor(1.3, 0.22);
    rLoad.group.rotation.z = Math.PI / 2;
    rLoad.group.position.set(1.35, 1.0, 0);
    this.root.add(capBody, capTop, rLoad.group);

    const topBus = makeWireTube([new THREE.Vector3(-2.6, 2.2, 0), new THREE.Vector3(1.35, 2.2, 0), new THREE.Vector3(1.35, 1.85, 0)], 0.055, 0xf97316, 0x9a3412, 0.25);
    const botBus = makeWireTube([new THREE.Vector3(-2.6, -0.2, 0), new THREE.Vector3(1.35, -0.2, 0), new THREE.Vector3(1.35, 0.15, 0)], 0.055, 0x38bdf8, 0x0369a1, 0.25);
    this.root.add(topBus.mesh, botBus.mesh);

    const glowMat = makeGlowMaterial(0x22c55e, 1.2);
    const rippleBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1, 0.55), glowMat);
    rippleBar.position.set(2.5, -0.3, 0);
    this.root.add(rippleBar);

    const lC = makeSpriteLabel("Filter Cap (C)", "#38bdf8"); lC.position.set(-1.1, 2.7, 0);
    const lR = makeSpriteLabel("Load R", "#fbbf24"); lR.position.set(1.35, 2.7, 0);
    this.root.add(lC, lR);

    return {
      update: (dt, t, s) => {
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
    const rs = createResistor(1.3, 0.22); rs.group.position.set(-1.55, 1.85, 0);
    const rl = createResistor(1.3, 0.22); rl.group.rotation.z = Math.PI / 2; rl.group.position.set(1.75, 0.85, 0);
    const zBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 1.0, 26),
      new THREE.MeshPhysicalMaterial({ color: 0xd97706, emissive: 0xf59e0b, emissiveIntensity: 0.4, roughness: 0.25, clearcoat: 0.55 })
    );
    zBody.position.set(0.2, 0.85, 0);
    this.root.add(rs.group, rl.group, zBody);

    const railTop = makeWireTube([new THREE.Vector3(-2.8, 1.85, 0), new THREE.Vector3(1.75, 1.85, 0)], 0.055, 0xf97316, 0x9a3412, 0.26);
    const railBot = makeWireTube([new THREE.Vector3(-2.8, -0.15, 0), new THREE.Vector3(1.75, -0.15, 0)], 0.055, 0x38bdf8, 0x0369a1, 0.26);
    const legZ = makeWireTube([new THREE.Vector3(0.2, 1.85, 0), new THREE.Vector3(0.2, -0.15, 0)], 0.05, 0xfbbf24);
    const legL = makeWireTube([new THREE.Vector3(1.75, 1.85, 0), new THREE.Vector3(1.75, -0.15, 0)], 0.05, 0x22c55e);
    this.root.add(railTop.mesh, railBot.mesh, legZ.mesh, legL.mesh);

    [new THREE.Vector3(0.2, 1.85, 0), new THREE.Vector3(0.2, -0.15, 0), new THREE.Vector3(1.75, 1.85, 0), new THREE.Vector3(1.75, -0.15, 0)].forEach((p) => {
      this.root.add(createBindingNode(p, 0xe0b553, 0.085));
    });

    const lRs = makeSpriteLabel("R_s", "#fbbf24"); lRs.position.set(-1.55, 2.55, 0);
    const lZ = makeSpriteLabel("Zener (V_z)", "#fbbf24"); lZ.position.set(0.2, 2.55, 0);
    const lRl = makeSpriteLabel("Load R_L", "#4ade80"); lRl.position.set(1.75, 2.55, 0);
    this.root.add(lRs, lZ, lRl);

    return {
      update: (dt, t, s) => {
        zBody.material.emissiveIntensity = s.regulating ? 0.9 + Math.sin(t * 4) * 0.25 : 0.05;
        zBody.material.color.setHex(s.regulating ? 0xf59e0b : 0x64748b);
      }
    };
  }

  /* ================= 16. DC MOTOR & BACK-EMF ================= */
  buildDcMotor() {
    this.defaultCamPos.set(2.4, 3.2, 8.2);
    // Stator poles (North red / South blue)
    const nPole = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.8, 1.8),
      new THREE.MeshPhysicalMaterial({ color: 0xe11d48, metalness: 0.35, roughness: 0.3, clearcoat: 0.4 })
    );
    nPole.position.set(-1.65, 0.9, 0);
    const sPole = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.8, 1.8),
      new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.35, roughness: 0.3, clearcoat: 0.4 })
    );
    sPole.position.set(1.65, 0.9, 0);
    this.root.add(nPole, sPole);

    // Spinning rotor assembly + shaft + fan indicator
    const rotor = new THREE.Group();
    rotor.position.set(0, 0.9, 0);
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.5, 28),
      new THREE.MeshStandardMaterial({ color: 0x64748b, map: sharedLamTex, metalness: 0.78, roughness: 0.3 })
    );
    core.rotation.x = Math.PI / 2;
    const coil = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.42, 1.62),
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
    rotor.add(core, coil, shaft, marker);
    this.root.add(rotor);

    const lN = makeSpriteLabel("N", "#fb7185"); lN.position.set(-1.65, 2.25, 0);
    const lS = makeSpriteLabel("S", "#38bdf8"); lS.position.set(1.65, 2.25, 0);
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

    const col = mode === "delta" ? 0xf59e0b : 0x22c55e;
    if (mode === "delta") {
      this.root.add(makeWireTube([p1, p2], 0.068, col, col, 0.35).mesh);
      this.root.add(makeWireTube([p2, p3], 0.068, col, col, 0.35).mesh);
      this.root.add(makeWireTube([p3, p1], 0.068, col, col, 0.35).mesh);
      const lbl = makeSpriteLabel("Delta (Δ) — Full Power", "#fbbf24"); lbl.position.set(0, 0.55, 0.2);
      this.root.add(lbl);
    } else {
      this.root.add(createBindingNode(center, 0x38bdf8, 0.16));
      this.root.add(makeWireTube([p1, center], 0.068, col, col, 0.35).mesh);
      this.root.add(makeWireTube([p2, center], 0.068, col, col, 0.35).mesh);
      this.root.add(makeWireTube([p3, center], 0.068, col, col, 0.35).mesh);
      const lbl = makeSpriteLabel("Star (Y) — Soft Start", "#4ade80"); lbl.position.set(0, -0.9, 0.2);
      this.root.add(lbl);
    }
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
    panelGroup.rotation.x = -0.45;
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
    if (this.sceneObj?.update) {
      this.sceneObj.update(dt, this.simTime, this.state);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
