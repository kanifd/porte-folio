/* ═══════════════════════════════════════════════════════════════════════
   KNI·FD · Scène Hero : « La Puce libérée » (Three.js)
   La puce du logo KNI·FD sculptée en 3D : cadre ouvert, plaque Nuit,
   K en capsules Nuage, pins Signal, nœud Signal, faisceau et tête Étincelle
   qui sortent du processeur. Anneaux orbitaux, constellation 3D, particules.
   Rendu transparent sur fond Nuit Profonde (#0B1833), API conservée.
   ═══════════════════════════════════════════════════════════════════════ */
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/* Couleurs de la charte */
const CLOUD = 0xf2f4f8;
const ETINCELLE = 0xff7a1a;
const SIGNAL = 0x3dd6c6;

export function initHeroScene(canvas, options = {}) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: true
    });
  } catch (error) {
    return null;
  }

  const host = canvas.parentElement;
  const reducedMotion = !!options.reducedMotion;

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 90);
  camera.position.set(0, 0, 9.4);

  /* ───────────── Environnement studio (reflets métal & plaque) ───────────── */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.035);
  scene.environment = envTarget.texture;
  if (typeof envScene.dispose === 'function') envScene.dispose();
  pmrem.dispose();

  /* ───────────── Lumières ───────────── */
  const keyLight = new THREE.DirectionalLight(0xe6f0ff, 2.0);
  keyLight.position.set(4.2, 5.6, 6.4);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x6f9bff, 0.6);
  fillLight.position.set(-6, 1.6, 4.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xff9a52, 1.35);
  rimLight.position.set(2.6, -3.6, -5.2);
  scene.add(rimLight);

  /* ───────────── Matières de la charte ───────────── */
  const matFrame = new THREE.MeshStandardMaterial({
    color: CLOUD, metalness: 0.1, roughness: 0.3, envMapIntensity: 1.0
  });

  const matPlate = new THREE.MeshStandardMaterial({
    color: 0x16294f, metalness: 0.66, roughness: 0.36, envMapIntensity: 1.15
  });

  const matPanel = new THREE.MeshStandardMaterial({
    color: 0x0d1e3f, metalness: 0.5, roughness: 0.48, envMapIntensity: 1.0
  });

  const matCloud = new THREE.MeshStandardMaterial({
    color: CLOUD, metalness: 0.12, roughness: 0.28, envMapIntensity: 0.95
  });

  const matTeal = new THREE.MeshStandardMaterial({
    color: SIGNAL, emissive: 0x1a9c93, emissiveIntensity: 0.68,
    metalness: 0.32, roughness: 0.28, envMapIntensity: 1.0
  });

  const matOrange = new THREE.MeshStandardMaterial({
    color: ETINCELLE, emissive: ETINCELLE, emissiveIntensity: 1.28,
    metalness: 0.05, roughness: 0.25, envMapIntensity: 0.8
  });

  const matSteel = new THREE.MeshStandardMaterial({
    color: 0xc7d3e6, metalness: 0.95, roughness: 0.22, envMapIntensity: 1.25
  });

  const matSteelDark = new THREE.MeshStandardMaterial({
    color: 0x5e7aa6, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.0
  });

  const matOrangeMetal = new THREE.MeshStandardMaterial({
    color: 0xff8a3a, emissive: 0x6e2700, emissiveIntensity: 0.45,
    metalness: 0.78, roughness: 0.3, envMapIntensity: 1.0
  });

  /* ───────────── Groupe principal ───────────── */
  const rig = new THREE.Group();
  scene.add(rig);

  /* Repère logo : viewBox 0 0 100 100, y vers le bas → monde en unités 3D */
  const S = 3.6 / 100;
  const CX = 52;
  const CY = 44;
  const logoX = (x) => (x - CX) * S;
  const logoY = (y) => -(y - CY) * S;
  const logoP = (x, y, z = 0) => new THREE.Vector3(logoX(x), logoY(y), z);

  const Z_FRONT = 0.15;    // face avant de la plaque
  const Z_K = 0.215;       // capsules du K
  const Z_SIGNAL = 0.225;  // faisceau et tête orange
  const Z_PIN = 0.02;      // pins au cœur de la plaque

  const chip = new THREE.Group();
  rig.add(chip);

  /* Pièces animées lors du scroll (effet « libération » : la puce s'ouvre) */
  const explode = [];
  function addExplode(mesh, dx, dy, dz, amount) {
    explode.push({
      mesh,
      base: mesh.position.clone(),
      dir: new THREE.Vector3(dx, dy, dz).normalize(),
      amount
    });
    return mesh;
  }

  /* ───────────── Plaque bémol Nuit Profonde (forme ouverte du contour) ───────────── */
  const plateShape = new THREE.Shape();
  plateShape.moveTo(logoX(64), logoY(18));
  plateShape.lineTo(logoX(29.5), logoY(18));
  plateShape.quadraticCurveTo(logoX(22), logoY(18), logoX(22), logoY(25.5));
  plateShape.lineTo(logoX(22), logoY(66.5));
  plateShape.quadraticCurveTo(logoX(22), logoY(74), logoX(29.5), logoY(74));
  plateShape.lineTo(logoX(71.5), logoY(74));
  plateShape.quadraticCurveTo(logoX(79), logoY(74), logoX(79), logoY(66.5));
  plateShape.lineTo(logoX(79), logoY(44));
  plateShape.closePath();

  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 12
  });
  plateGeo.translate(0, 0, -0.16);
  const plate = new THREE.Mesh(plateGeo, matPlate);
  chip.add(plate);

  /* Panneau interne plus sombre, en relief léger */
  function roundedRectShape(x0, y0, x1, y1, r) {
    const shape = new THREE.Shape();
    shape.moveTo(logoX(x0 + r), logoY(y0));
    shape.lineTo(logoX(x1 - r), logoY(y0));
    shape.quadraticCurveTo(logoX(x1), logoY(y0), logoX(x1), logoY(y0 + r));
    shape.lineTo(logoX(x1), logoY(y1 - r));
    shape.quadraticCurveTo(logoX(x1), logoY(y1), logoX(x1 - r), logoY(y1));
    shape.lineTo(logoX(x0 + r), logoY(y1));
    shape.quadraticCurveTo(logoX(x0), logoY(y1), logoX(x0), logoY(y1 - r));
    shape.lineTo(logoX(x0), logoY(y0 + r));
    shape.quadraticCurveTo(logoX(x0), logoY(y0), logoX(x0 + r), logoY(y0));
    return shape;
  }

  const panelGeo = new THREE.ExtrudeGeometry(
    roundedRectShape(29.5, 25.5, 68.5, 66.5, 4.5),
    { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10 }
  );
  panelGeo.translate(0, 0, Z_FRONT - 0.005);
  const panel = new THREE.Mesh(panelGeo, matPanel);
  chip.add(panel);

  /* ───────────── Contour ouvert de la puce (tube Nuage) ───────────── */
  const p = (x, y) => logoP(x, y, Z_FRONT);
  const contour = new THREE.CurvePath();
  contour.add(new THREE.LineCurve3(p(64, 18), p(29.5, 18)));
  contour.add(new THREE.QuadraticBezierCurve3(p(29.5, 18), p(22, 18), p(22, 25.5)));
  contour.add(new THREE.LineCurve3(p(22, 25.5), p(22, 66.5)));
  contour.add(new THREE.QuadraticBezierCurve3(p(22, 66.5), p(22, 74), p(29.5, 74)));
  contour.add(new THREE.LineCurve3(p(29.5, 74), p(71.5, 74)));
  contour.add(new THREE.QuadraticBezierCurve3(p(71.5, 74), p(79, 74), p(79, 66.5)));
  contour.add(new THREE.LineCurve3(p(79, 66.5), p(79, 44)));

  const frameGeo = new THREE.TubeGeometry(contour, 220, 0.075, 12, false);
  const frame = new THREE.Mesh(frameGeo, matFrame);
  chip.add(frame);

  /* ───────────── Pins Signal (teal) ───────────── */
  const PIN_R = 2.8 * S * 0.5;
  const pinGroup = new THREE.Group();
  chip.add(pinGroup);

  const pinDefs = [
    [37.3, 8, 37.3, 18.6], [50.8, 8, 50.8, 18.6],
    [12.5, 32.7, 23.4, 32.7], [12.5, 46.2, 23.4, 46.2], [12.5, 59.8, 23.4, 59.8],
    [78, 46.2, 88.5, 46.2], [78, 59.8, 88.5, 59.8],
    [37.3, 72, 37.3, 83], [50.8, 72, 50.8, 83], [64.4, 72, 64.4, 83]
  ];

  const pins = [];

  function addCapsule(ax, ay, bx, by, z, radius, material, parent) {
    const a = logoP(ax, ay, z);
    const b = logoP(bx, by, z);
    const dir = b.clone().sub(a);
    const len = Math.max(dir.length(), 0.001);
    const geo = new THREE.CapsuleGeometry(radius, len, 6, 14);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(mesh);
    return mesh;
  }

  pinDefs.forEach((def) => {
    const pin = addCapsule(def[0], def[1], def[2], def[3], Z_PIN, PIN_R, matTeal, pinGroup);
    pins.push(pin);
    const mx = (def[0] + def[2]) / 2 - CX;
    const my = (def[1] + def[3]) / 2 - CY;
    addExplode(pin, mx * 0.14, -my * 0.14, 0.3, 0.42);
  });

  /* ───────────── K en capsules Nuage, nœud Signal ───────────── */
  const K_R = 6.4 * S * 0.5;
  const kStem = addCapsule(38, 30, 38, 62.5, Z_K, K_R, matCloud, chip);
  const kLeg = addCapsule(38, 46.5, 62.7, 62.3, Z_K, K_R, matCloud, chip);
  addExplode(kStem, -0.55, 0.1, 0.85, 0.5);
  addExplode(kLeg, 0.25, -0.35, 0.9, 0.66);

  const node = new THREE.Mesh(new THREE.SphereGeometry(5 * S, 26, 26), matTeal);
  node.position.copy(logoP(62.7, 62.3, Z_K));
  chip.add(node);
  addExplode(node, 0.7, -0.5, 0.72, 0.7);

  const nodeLight = new THREE.PointLight(SIGNAL, 2.2, 4.5, 2);
  nodeLight.position.copy(node.position).add(new THREE.Vector3(0, 0, 0.35));
  chip.add(nodeLight);
  addExplode(nodeLight, 0.7, -0.5, 0.72, 0.7);

  /* ───────────── Faisceau + tête Étincelle (le signal sort du processeur) ───────────── */
  const signalSeg = addCapsule(47.5, 46.2, 80.5, 15.5, Z_SIGNAL, K_R, matOrange, chip);
  const signalDir = new THREE.Vector3(0.62, 0.42, 0.66).normalize();
  addExplode(signalSeg, signalDir.x, signalDir.y, signalDir.z, 0.86);

  const headPos = logoP(82.3, 12.9, Z_SIGNAL);
  const head = new THREE.Mesh(new THREE.SphereGeometry(8.4 * S, 32, 32), matOrange);
  head.position.copy(headPos);
  chip.add(head);
  addExplode(head, signalDir.x, signalDir.y, signalDir.z, 1.12);

  /* Halo doux autour de la tête */
  const haloMat = new THREE.MeshBasicMaterial({
    color: ETINCELLE,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(8.4 * S * 1.55, 24, 24), haloMat);
  halo.position.copy(headPos);
  chip.add(halo);
  addExplode(halo, signalDir.x, signalDir.y, signalDir.z, 1.12);

  const headLight = new THREE.PointLight(ETINCELLE, 6.0, 7.5, 2);
  headLight.position.copy(headPos).add(new THREE.Vector3(0.05, 0.1, 0.55));
  chip.add(headLight);
  addExplode(headLight, signalDir.x, signalDir.y, signalDir.z, 1.12);

  /* ───────────── Particules le long du faisceau ───────────── */
  const beamStart = logoP(48.5, 45.2, Z_SIGNAL + 0.05);
  const beamEnd = logoP(80.8, 15.2, Z_SIGNAL + 0.05);
  const particleGeo = new THREE.SphereGeometry(1, 8, 8);
  const particleMat = new THREE.MeshBasicMaterial({
    color: 0xffb066, transparent: true, opacity: 0.95, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false
  });
  const particleCount = 16;
  const particles = [];
  for (let i = 0; i < particleCount; i++) {
    const mesh = new THREE.Mesh(particleGeo, particleMat);
    chip.add(mesh);
    particles.push({
      mesh,
      phase: i / particleCount + (i % 3) * 0.07,
      speed: 0.38 + (i % 4) * 0.06,
      offX: Math.sin(i * 2.3) * 0.07,
      offY: Math.cos(i * 1.7) * 0.07
    });
  }

  /* ───────────── Anneaux orbitaux métalliques ───────────── */
  const rings = [];

  function addRing(radius, tube, material, baseRot, wobble, phase, speed, segments = 10) {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, segments, 180),
      material
    );
    mesh.rotation.set(baseRot[0], baseRot[1], baseRot[2]);
    mesh.userData = {
      bx: baseRot[0], by: baseRot[1], bz: baseRot[2],
      amp: wobble, phase, speed
    };
    rings.push(mesh);
    rig.add(mesh);
    return mesh;
  }

  addRing(2.16, 0.018, matSteel, [1.12, 0.16, 0.24], 0.1, 0.0, 0.24, 12);
  addRing(2.46, 0.012, matSteelDark, [0.4, 1.02, 0.3], 0.11, 1.3, 0.2, 10);
  addRing(2.74, 0.01, matOrangeMetal, [-0.58, 0.26, -0.78], 0.12, 2.5, 0.19, 8);
  addRing(1.72, 0.008, matSteelDark, [1.46, -0.5, 0.34], 0.1, 3.4, 0.22, 8);

  /* ───────────── Constellation 3D (nœuds & lignes) ───────────── */
  const constellation = new THREE.Group();
  rig.add(constellation);

  const starDefs = [
    [-2.9, 1.5, -0.9, SIGNAL, 0.05],
    [-3.3, 0.2, 0.4, CLOUD, 0.035],
    [-2.4, -1.7, -0.5, ETINCELLE, 0.05],
    [-1.2, 2.6, 0.6, CLOUD, 0.032],
    [0.2, 3.0, -0.8, SIGNAL, 0.045],
    [1.9, 2.5, -0.2, ETINCELLE, 0.045],
    [3.0, 1.3, -0.7, CLOUD, 0.034],
    [3.4, -0.3, 0.5, SIGNAL, 0.045],
    [2.6, -1.8, -0.4, CLOUD, 0.032],
    [1.2, -2.8, 0.7, ETINCELLE, 0.048],
    [-0.5, -2.9, -0.6, SIGNAL, 0.042],
    [-2.1, -2.4, 0.2, CLOUD, 0.032]
  ];

  const starGeo = new THREE.SphereGeometry(1, 12, 12);
  const starNodes = [];
  const starMats = {
    [SIGNAL]: new THREE.MeshBasicMaterial({ color: SIGNAL, toneMapped: false }),
    [ETINCELLE]: new THREE.MeshBasicMaterial({ color: ETINCELLE, toneMapped: false }),
    [CLOUD]: new THREE.MeshBasicMaterial({ color: 0xb9c9e4, toneMapped: false })
  };

  const linePositions = [];
  const lineDefs = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 2], [0, 11], [4, 7]];

  starDefs.forEach((def, index) => {
    const mesh = new THREE.Mesh(starGeo, starMats[def[3]]);
    mesh.position.set(def[0], def[1], def[2]);
    mesh.scale.setScalar(def[4]);
    mesh.userData = { base: def[4], phase: index * 0.83 };
    starNodes.push(mesh);
    constellation.add(mesh);
  });

  lineDefs.forEach((pair) => {
    const a = starDefs[pair[0]];
    const b = starDefs[pair[1]];
    linePositions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  });

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x9db3dc, transparent: true, opacity: 0.3, toneMapped: false
  });
  const starLines = new THREE.LineSegments(lineGeo, lineMat);
  constellation.add(starLines);

  /* ───────────── État & interaction ───────────── */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const scrollState = { value: 0, target: 0 };
  const layoutState = { x: 2.46, y: 0.02, scale: 1.5, camZ: 9.4 };

  function computeLayout() {
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight || 1;
    const aspect = width / Math.max(height, 1);
    const pin = host.parentElement;

    const pixelCap = width < 720 ? 1.5 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap));
    renderer.setSize(width, height, false);

    camera.aspect = aspect;
    let hudX = width / 2;
    let hudY = height / 2;
    let hudSize = 0;

    if (aspect < 0.72) {
      /* Téléphone portrait : la puce occupe la bande libre entre bannière et texte */
      camera.position.z = 13.2;
      const pxPerWorld = height / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z);
      const hostRect = host.getBoundingClientRect();
      const banner = pin ? pin.querySelector('.hero__banner') : null;
      const copy = pin ? pin.querySelector('.hero__copy') : null;
      let bandTop = height * 0.15;
      let bandBottom = height * 0.48;
      if (banner && copy) {
        const b = banner.getBoundingClientRect();
        const c = copy.getBoundingClientRect();
        const top = b.bottom - hostRect.top + 2;
        const bottom = c.top - hostRect.top + 8;
        if (bottom - top > 90) {
          bandTop = top;
          bandBottom = bottom;
        }
      }
      const bandHeight = Math.max(90, bandBottom - bandTop);
      const fitScale = (bandHeight * 0.94) / (3.4 * pxPerWorld);
      layoutState.x = 0.18;
      layoutState.y = (height / 2 - (bandTop + bandBottom) / 2) / pxPerWorld;
      layoutState.scale = Math.max(0.42, Math.min(0.82, fitScale));
      hudX = width / 2 + layoutState.x * pxPerWorld;
      hudY = (bandTop + bandBottom) / 2;
      hudSize = Math.min(width * 0.94, Math.max(width * 0.66, bandHeight * 1.55));
    } else if (width <= 960 && aspect > 1.5) {
      /* Téléphone / petite fenêtre en paysage : puce compacte à droite */
      camera.position.z = 10.8;
      const pxPerWorld = height / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z);
      layoutState.x = (width * 0.24) / pxPerWorld;
      layoutState.y = 0.02;
      layoutState.scale = 0.98;
      hudX = width / 2 + layoutState.x * pxPerWorld;
      hudY = height / 2 - layoutState.y * pxPerWorld;
      hudSize = Math.min(height * 1.16, width * 0.46);
    } else if (aspect < 1.25) {
      /* Tablette portrait / carré */
      camera.position.z = 12.2;
      const pxPerWorld = height / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z);
      layoutState.x = 0.72;
      layoutState.y = 0.78;
      layoutState.scale = 0.98;
      hudX = width / 2 + layoutState.x * pxPerWorld;
      hudY = height / 2 - layoutState.y * pxPerWorld;
      hudSize = Math.min(height * 0.95, width * 0.72);
    } else {
      /* Desktop : la puce libérée à droite du titre */
      camera.position.z = 9.4;
      layoutState.x = aspect < 1.55 ? 2.32 : 2.72;
      layoutState.y = aspect < 1.55 ? -0.05 : -0.14;
      layoutState.scale = aspect < 1.55 ? 0.94 : 1.02;
    }

    layoutState.camZ = camera.position.z;
    camera.updateProjectionMatrix();

    if (pin) {
      pin.style.setProperty('--hero-chip-x', `${hudX.toFixed(1)}px`);
      pin.style.setProperty('--hero-chip-y', `${hudY.toFixed(1)}px`);
      pin.style.setProperty('--hero-hud-size', `${Math.round(hudSize)}px`);
    }
  }

  const beamExplodeStart = new THREE.Vector3(-0.14, 0.06, 0.08);
  const beamExplodeEnd = signalDir.clone().multiplyScalar(1.08);

  function applyPose(time) {
    const s = scrollState.value;
    const burst = s * s * (3 - 2 * s);

    rig.position.set(
      layoutState.x + pointer.x * 0.22,
      layoutState.y + Math.sin(time * 0.66) * 0.055 - s * 0.32,
      s * 0.55
    );
    rig.scale.setScalar(layoutState.scale * (1 - s * 0.1));
    rig.rotation.set(
      -0.06 + pointer.y * 0.28 + Math.sin(time * 0.33) * 0.04 + s * 0.42,
      -0.38 + pointer.x * 0.46 + Math.sin(time * 0.24) * 0.07 + s * 1.35,
      0.02 - pointer.x * 0.09 + s * 0.12
    );

    camera.position.x = pointer.x * 0.46;
    camera.position.y = -pointer.y * 0.3 + s * 0.2;
    camera.position.z = layoutState.camZ + s * 2.3;
    camera.lookAt(0, 0, 0);

    /* Respiration de la puce */
    const breathe = 1 + Math.sin(time * 1.15) * 0.008;
    chip.scale.setScalar(breathe);

    /* Libération : les pièces s'écartent et montent en l'air au scroll */
    for (let i = 0; i < explode.length; i++) {
      const item = explode[i];
      item.mesh.position.copy(item.base).addScaledVector(item.dir, item.amount * burst);
    }

    /* Pins & nœud : scintillement teal discret */
    matTeal.emissiveIntensity = 0.62 + Math.sin(time * 1.6) * 0.16;

    /* Faisceau, tête & halo */
    const pulse = Math.sin(time * 2.2);
    signalSeg.material.emissiveIntensity = 1.24 + pulse * 0.2;
    head.scale.setScalar(1 + pulse * 0.05);
    halo.scale.setScalar(1 + pulse * 0.15);
    haloMat.opacity = 0.14 + pulse * 0.035;
    headLight.intensity = 5.6 + pulse * 1.6;
    node.scale.setScalar(1 + Math.sin(time * 1.9 + 0.7) * 0.07);
    nodeLight.intensity = 2.0 + Math.sin(time * 1.9 + 0.7) * 0.6;
    matOrange.emissiveIntensity = 1.3 + Math.sin(time * 2.4) * 0.12;

    /* Particules sur le faisceau */
    for (let i = 0; i < particles.length; i++) {
      const item = particles[i];
      const t = (time * item.speed + item.phase) % 1;
      const easeT = t * t * (3 - 2 * t);
      item.mesh.position.set(
        beamStart.x + beamExplodeStart.x * burst + (beamEnd.x - beamStart.x + (beamExplodeEnd.x - beamExplodeStart.x) * burst) * easeT + item.offX * Math.sin(t * Math.PI),
        beamStart.y + beamExplodeStart.y * burst + (beamEnd.y - beamStart.y + (beamExplodeEnd.y - beamExplodeStart.y) * burst) * easeT + item.offY * Math.sin(t * Math.PI),
        beamStart.z + beamExplodeStart.z * burst + (beamEnd.z - beamStart.z) * easeT + Math.sin(t * Math.PI * 2 + i) * 0.05
      );
      const life = Math.sin(Math.PI * t);
      item.mesh.scale.setScalar(0.012 + life * 0.05);
    }

    /* Anneaux orbitaux */
    for (let i = 0; i < rings.length; i++) {
      const ring = rings[i];
      const u = ring.userData;
      const spin = (i % 2 === 0 ? 1 : -1) * s * 0.85;
      ring.rotation.x = u.bx + Math.sin(time * u.speed + u.phase) * u.amp * (1 + burst * 0.8);
      ring.rotation.y = u.by + spin + Math.cos(time * u.speed * 0.83 + u.phase * 1.4) * u.amp * 1.12;
      ring.rotation.z = u.bz + Math.sin(time * u.speed * 0.7 + u.phase * 0.7) * u.amp * 0.85 + s * 0.35;
    }

    /* Constellation 3D */
    constellation.rotation.set(
      0.06 + Math.sin(time * 0.24) * 0.05,
      0.3 + time * 0.045 + s * 0.7,
      Math.sin(time * 0.2 + 1.2) * 0.04
    );
    for (let i = 0; i < starNodes.length; i++) {
      const star = starNodes[i];
      const u = star.userData;
      star.scale.setScalar(u.base * (1 + Math.sin(time * 1.5 + u.phase) * 0.24));
    }
    lineMat.opacity = 0.26 + Math.sin(time * 0.9) * 0.05;
  }

  function renderFrame(time) {
    applyPose(time);
    renderer.render(scene, camera);
  }

  let rafId = 0;
  let running = false;
  let lastTimestamp = 0;
  let time = 2.1;
  let inView = true;

  function tick(now) {
    if (!running) return;
    rafId = requestAnimationFrame(tick);
    if (!lastTimestamp) lastTimestamp = now;
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;
    if (!inView || document.hidden) return;

    time += dt;
    const ease = Math.min(1, dt * 4.6);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    scrollState.value += (scrollState.target - scrollState.value) * Math.min(1, dt * 4.2);

    renderFrame(time);
  }

  function start() {
    if (reducedMotion || running) return;
    running = true;
    lastTimestamp = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function syncRunning() {
    if (reducedMotion) return;
    if (inView && !document.hidden) start();
    else stop();
    lastTimestamp = 0;
  }

  function renderStatic() {
    pointer.x = pointer.tx = 0;
    pointer.y = pointer.ty = 0;
    scrollState.value = scrollState.target = 0;
    renderFrame(2.25);
  }

  /* ───────────── Événements ───────────── */
  /* Souris, stylet et doigt : la puce suit le pointeur / le glissement tactile. */
  function onPointerMove(event) {
    pointer.tx = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
    pointer.ty = Math.max(-1, Math.min(1, -((event.clientY / window.innerHeight) * 2 - 1)));
  }
  function onPointerReset(event) {
    if (event && event.pointerType && event.pointerType !== 'touch') return;
    pointer.tx = 0;
    pointer.ty = 0;
  }

  if (!reducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerReset, { passive: true });
    window.addEventListener('pointercancel', onPointerReset, { passive: true });
  }

  function onVisibilityChange() {
    syncRunning();
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  let intersectionObserver = null;
  if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) inView = entry.isIntersecting;
      syncRunning();
    }, { threshold: 0.02 });
    intersectionObserver.observe(host);
  }

  let resizeObserver = null;
  let resizeRaf = 0;
  function onResize() {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      computeLayout();
      if (reducedMotion) {
        renderStatic();
      } else if (!running) {
        renderFrame(time);
      }
    });
  }

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(host);
  } else {
    window.addEventListener('resize', onResize, { passive: true });
  }

  function onContextLost(event) {
    event.preventDefault();
    document.documentElement.classList.add('no-webgl');
    stop();
  }
  function onContextRestored() {
    document.documentElement.classList.remove('no-webgl');
    host.classList.add('is-ready');
    computeLayout();
    syncRunning();
  }
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  /* ───────────── Premier rendu ───────────── */
  computeLayout();
  pointer.x = pointer.tx = 0;
  pointer.y = pointer.ty = 0;

  if (reducedMotion) {
    renderStatic();
  } else {
    renderFrame(time);
    syncRunning();
  }
  host.classList.add('is-ready');

  return {
    setScroll(progress) {
      scrollState.target = clamp01(progress);
      if (reducedMotion) renderStatic();
    },
    setScrollImmediate(progress) {
      scrollState.target = scrollState.value = clamp01(progress);
      if (reducedMotion) renderStatic();
    },
    resize() {
      computeLayout();
      if (reducedMotion) renderStatic();
      else if (!running) renderFrame(time);
    },
    get running() {
      return running;
    },
    dispose() {
      stop();
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerReset);
      window.removeEventListener('pointercancel', onPointerReset);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      if (intersectionObserver) intersectionObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      if (envTarget) envTarget.dispose();
      renderer.dispose();
    }
  };
}
