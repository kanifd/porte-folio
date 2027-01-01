/* ═══════════════════════════════════════════════════════════════════════
   KNI·FD · Scène 3D de page (Three.js)
   Un objet-signal différent par page, réagit à la souris et au scroll.
   Rendu transparent, posé derrière le masthead Nuit Profonde.
   ═══════════════════════════════════════════════════════════════════════ */
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const CLOUD = 0xf2f4f8;
const CLOUD_COOL = 0xb9c9e4;
const ETINCELLE = 0xff7a1a;
const SIGNAL = 0x3dd6c6;
const STEEL_DARK = 0x5e7aa6;

export function initPageScene(canvas, options = {}) {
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
  const sceneName = options.scene || 'default';
  const reducedMotion = !!options.reducedMotion;

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 90);
  camera.position.set(0, 0, 10.2);

  /* Environnement studio */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.035);
  scene.environment = envTarget.texture;
  if (typeof envScene.dispose === 'function') envScene.dispose();
  pmrem.dispose();

  /* Lumières */
  const keyLight = new THREE.DirectionalLight(0xe6f0ff, 2.1);
  keyLight.position.set(4.4, 5.4, 6.6);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x6f9bff, 0.65);
  fillLight.position.set(-6, 1.2, 4.4);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xff9a52, 1.5);
  rimLight.position.set(2.8, -3.8, -5);
  scene.add(rimLight);

  /* Matières de la charte */
  const matCloud = new THREE.MeshStandardMaterial({ color: CLOUD, metalness: 0.14, roughness: 0.3, envMapIntensity: 0.95 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0xc7d3e6, metalness: 0.95, roughness: 0.22, envMapIntensity: 1.25 });
  const matDarkSteel = new THREE.MeshStandardMaterial({ color: STEEL_DARK, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.0 });
  const matPlate = new THREE.MeshStandardMaterial({ color: 0x16294f, metalness: 0.68, roughness: 0.34, envMapIntensity: 1.15 });
  const matTeal = new THREE.MeshStandardMaterial({ color: SIGNAL, emissive: 0x1a9c93, emissiveIntensity: 0.72, metalness: 0.34, roughness: 0.28, envMapIntensity: 1.0 });
  const matOrange = new THREE.MeshStandardMaterial({ color: ETINCELLE, emissive: ETINCELLE, emissiveIntensity: 1.25, metalness: 0.1, roughness: 0.26, envMapIntensity: 0.85 });
  const matWire = new THREE.MeshBasicMaterial({ color: CLOUD, wireframe: true, transparent: true, opacity: 0.34, toneMapped: false });

  /* Groupe animé */
  const rig = new THREE.Group();
  scene.add(rig);
  const spinners = [];
  const orbiters = [];
  const comets = [];
  const pulsers = [];
  let helixCurve = null;

  function spinner(mesh, sx = 0, sy = 0.24, sz = 0) {
    spinners.push({ mesh, sx, sy, sz });
    return mesh;
  }
  function orbiter(geometry, material, radius, speed, phase, y = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    rig.add(mesh);
    orbiters.push({ mesh, radius, speed, phase, y });
    return mesh;
  }

  /* ───────────── Objet-signal propre à chaque page ───────────── */
  const group = new THREE.Group();
  rig.add(group);

  const spinOrb = (radius, material, speed, phase, y = 0) => orbiter(new THREE.SphereGeometry(radius, 22, 22), material, speed, phase, y);

  if (sceneName === 'apropos') {
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 12, 160), matSteel);
    ringA.rotation.set(1.08, 0.22, 0.18);
    group.add(ringA);
    spinner(ringA, 0.08, 0.24, 0.05);

    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.03, 10, 140), matOrange);
    ringB.rotation.set(0.42, 1.02, 0.3);
    group.add(ringB);
    spinner(ringB, 0.1, -0.28, 0.08);

    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), matTeal);
    core.position.z = 0.08;
    group.add(core);
    spinner(core, 0.12, 0.3, 0);

    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 1), matWire);
    group.add(shell);
    spinner(shell, 0.14, 0.2, 0.04);

    const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.022, 8, 160), matDarkSteel);
    ringC.rotation.set(0.72, 0.56, 0.82);
    group.add(ringC);
    spinner(ringC, 0.06, 0.14, 0.1);

    spinOrb(0.11, matCloud, 1.55, 0.55, 0.2);
    spinOrb(0.09, matOrange, 1.16, -0.72, 2.1);
    spinOrb(0.075, matTeal, 0.92, 0.95, 4.0, -0.18);
    spinOrb(0.06, matCloud, 1.86, 0.42, 5.1, 0.1);
  } else if (sceneName === 'services') {
    const cubes = [matCloud, matDarkSteel, matTeal, matOrange, matPlate, matCloud, matTeal, matDarkSteel, matCloud];
    let index = 0;
    for (let row = -1; row <= 1; row++) {
      for (let col = -1; col <= 1; col++) {
        const size = index === 4 ? 0.6 : 0.46;
        const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), cubes[index]);
        cube.position.set(col * 1.02, row * 1.02, (index % 2 === 0 ? 0.1 : -0.12));
        group.add(cube);
        spinner(cube, 0.18 + index * 0.01, 0.26 - index * 0.015, 0.1);
        index++;
      }
    }
    group.rotation.set(0.52, 0.58, -0.08);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.018, 8, 160), matSteel);
    halo.rotation.set(1.2, 0.3, 0.2);
    group.add(halo);
    spinner(halo, 0.1, 0.16, 0);
    const miniMats = [matOrange, matCloud, matTeal, matCloud];
    miniMats.forEach((material, i) => {
      const mini = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), material);
      rig.add(mini);
      orbiters.push({ mesh: mini, radius: 1.9 + i * 0.09, speed: 0.42 + i * 0.07, phase: i * 1.57, y: 0.85 - i * 0.3 });
    });
  } else if (sceneName === 'academy') {
    const slabs = [matCloud, matDarkSteel, matTeal, matOrange];
    slabs.forEach((material, i) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.15, 1.38), material);
      slab.position.set(-0.16 + i * 0.1, -0.72 + i * 0.48, 0.04 * i);
      slab.rotation.y = -0.16 + i * 0.12;
      slab.rotation.z = 0.03 - i * 0.015;
      group.add(slab);
      spinner(slab, 0.06, 0.2, 0.04);
    });
    group.rotation.set(0.46, 0.52, -0.12);

    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), matCloud);
    orb.position.set(0.55, 1.28, 0.42);
    group.add(orb);
    spinner(orb, 0.2, 0.35, 0);
    spinOrb(0.07, matOrange, 1.95, 0.75, 0.9);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.02, 8, 160), matSteel);
    orbit.rotation.set(0.86, 0.26, 0.32);
    group.add(orbit);
    spinner(orbit, 0.06, -0.18, 0.04);
    spinOrb(0.075, matCloud, 1.98, -0.62, 1.9, 0.56);
  } else if (sceneName === 'competences') {
    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.42, 1), matWire);
    group.add(ico);
    spinner(ico, 0.12, 0.2, 0.06);

    const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), matTeal);
    group.add(inner);
    spinner(inner, 0.16, -0.22, 0);

    [0, 1, 2].forEach((i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.65 - i * 0.12, i === 1 ? 0.03 : 0.02, 8, 160),
        i === 1 ? matOrange : matSteel
      );
      ring.rotation.set(1.1 + i * 0.5, 0.2 + i * 0.8, 0.3 * i);
      group.add(ring);
      spinner(ring, 0.08 + i * 0.03, 0.22 - i * 0.1, 0.05);
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.018, 8, 170), matDarkSteel);
    outerRing.rotation.set(0.6, 0.9, 0.2);
    group.add(outerRing);
    spinner(outerRing, 0.05, -0.16, 0.06);

    spinOrb(0.1, matCloud, 1.65, 0.62, 0.3);
    spinOrb(0.085, matOrange, 1.53, -0.7, 2.6, -0.1);
    spinOrb(0.07, matTeal, 1.4, 0.86, 4.5, 0.15);
    spinOrb(0.06, matCloud, 1.9, -0.46, 5.3, 0.28);
  } else if (sceneName === 'realisations') {
    const layerMats = [matPlate, matDarkSteel, matCloud, matTeal];
    layerMats.forEach((material, i) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.28, 0.06), material);
      frame.position.set(-0.42 + i * 0.28, 0.32 - i * 0.22, -0.36 + i * 0.24);
      frame.rotation.set(0.08 * i, -0.28 + i * 0.1, -0.06 + i * 0.05);
      group.add(frame);
      spinner(frame, 0.05, 0.16 + i * 0.02, 0.03);
    });

    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 40), matOrange);
    badge.rotation.set(Math.PI / 2, 0, 0);
    badge.position.set(0.94, -0.92, 0.62);
    group.add(badge);
    spinner(badge, 0.1, 0.2, 0.08);

    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 10, 80), matTeal);
    lens.position.set(-0.86, 0.94, 0.52);
    lens.rotation.set(0.9, 0.4, 0.2);
    group.add(lens);
    spinner(lens, 0.14, 0.32, 0.06);

    spinOrb(0.075, matTeal, 2.0, 0.6, 1.2, 0.4);
    spinOrb(0.06, matCloud, 1.62, -0.8, 3.7, -0.3);
    spinOrb(0.085, matOrange, 1.84, 0.5, 5.2, 0.12);
  } else if (sceneName === 'collaborer') {
    const points = [];
    const nodeMats = [matCloud, matTeal, matSteel, matOrange];
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const angle = t * Math.PI * 3.2;
      const radius = 0.94 - t * 0.22;
      const p = new THREE.Vector3(Math.cos(angle) * radius, -1.55 + t * 3.1, Math.sin(angle) * radius);
      points.push(p);
      const node = new THREE.Mesh(new THREE.SphereGeometry(i === 15 ? 0.2 : 0.1 + (i % 3) * 0.02, 22, 22), nodeMats[i % 4]);
      node.position.copy(p);
      group.add(node);
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.025, 8, false), matSteel);
    group.add(tube);
    spinner(group, 0.1, 0.42, 0.02);
    helixCurve = curve;

    const cometMats = [
      new THREE.MeshBasicMaterial({ color: ETINCELLE, toneMapped: false }),
      new THREE.MeshBasicMaterial({ color: SIGNAL, toneMapped: false })
    ];
    cometMats.forEach((material, i) => {
      const comet = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.08 : 0.062, 18, 18), material);
      group.add(comet);
      comets.push({ mesh: comet, offset: i * 0.5, speed: i === 0 ? 0.11 : -0.085 });
    });

    spinOrb(0.1, matOrange, 1.65, 0.7, 0.6, 0.5);
    spinOrb(0.08, matCloud, 1.35, -0.85, 2.9, -0.4);
  } else if (sceneName === 'citations') {
    const arcA = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 12, 120, Math.PI * 1.32), matCloud);
    arcA.rotation.set(0.4, 0.2, 0.5);
    group.add(arcA);
    spinner(arcA, 0.08, 0.24, 0.06);

    const arcB = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.038, 10, 100, Math.PI * 1.2), matOrange);
    arcB.rotation.set(1.2, 0.5, -0.4);
    group.add(arcB);
    spinner(arcB, 0.1, -0.3, 0.08);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 40), matTeal);
    group.add(core);
    spinner(core, 0.05, 0.16, 0);

    const barA = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), matCloud);
    barA.position.set(-0.2, 1.07, 0.4);
    group.add(barA);
    spinner(barA, 0.06, 0.2, 0.04);
    const barB = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), matCloud);
    barB.position.set(-0.2, 0.82, 0.4);
    group.add(barB);
    spinner(barB, 0.06, 0.2, 0.04);

    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), matWire);
    shell.position.z = -0.2;
    group.add(shell);
    spinner(shell, -0.1, 0.16, 0.04);

    spinOrb(0.1, matOrange, 1.45, 0.66, 0.4);
    spinOrb(0.07, matDarkSteel, 1.05, -0.9, 2.4, 0.2);
    spinOrb(0.07, matCloud, 1.7, 0.44, 5.0, 0.35);
  } else if (sceneName === 'contact') {
    [1.7, 1.25, 0.82].forEach((radius, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, i === 0 ? 0.028 : 0.042, 10, 160),
        i === 1 ? matOrange : i === 2 ? matTeal : matSteel
      );
      ring.rotation.set(1.25 + i * 0.2, 0.18 * i, 0.2 * i);
      group.add(ring);
      spinner(ring, 0.08, 0.2 - i * 0.06, 0.04);
    });

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 36), matCloud);
    group.add(core);
    spinner(core, 0.1, 0.2, 0);

    const node = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), matOrange);
    node.position.set(0, 0, 0.55);
    group.add(node);
    spinOrb(0.1, matTeal, 1.7, 0.58, 0.2);
    spinOrb(0.075, matOrange, 1.25, -0.78, 2.5, 0.3);
    spinOrb(0.06, matCloud, 1.9, -0.52, 4.2, -0.2);

    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.96, 1), matWire);
    shell.position.z = -0.35;
    group.add(shell);
    spinner(shell, 0.08, -0.14, 0.03);
    [
      { color: SIGNAL, offset: 0 },
      { color: ETINCELLE, offset: 0.5 }
    ].forEach((spec) => {
      const waveMat = new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.4, toneMapped: false, depthWrite: false });
      const wave = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.012, 6, 120), waveMat);
      wave.position.z = -0.2;
      wave.rotation.x = 0.4 + spec.offset * 0.6;
      group.add(wave);
      pulsers.push({ mesh: wave, offset: spec.offset, speed: 0.32 });
    });
  } else {
    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), matTeal);
    group.add(ico);
    spinner(ico, 0.1, 0.2, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.035, 10, 140), matOrange);
    ring.rotation.set(1, 0.3, 0.2);
    group.add(ring);
    spinner(ring, 0.08, 0.24, 0.04);
  }

  /* Champ de particules ambiant */
  const particleCount = 110;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const radius = 3.2 + Math.random() * 4.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
    positions[i * 3 + 1] = Math.cos(phi) * radius * 0.72;
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius * 0.6;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: CLOUD_COOL,
    size: 0.042,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false
  });
  const particleField = new THREE.Points(particleGeo, particleMat);
  scene.add(particleField);

  /* ───────────── État & interaction ───────────── */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const scrollState = { value: 0, target: 0 };
  const layout = { x: 3.0, y: 0.7, scale: 1 };

  function computeLayout() {
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight || 1;
    const aspect = width / Math.max(height, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 720 ? 1.4 : 1.6));
    renderer.setSize(width, height, false);
    camera.aspect = aspect;

    if (aspect >= 1.6) {
      camera.position.z = 10.2;
      layout.x = sceneName === 'contact' ? 3.25 : 3.05;
      layout.y = sceneName === 'contact' ? -0.15 : 0.72;
      layout.scale = 1.0;
    } else if (aspect >= 1.2) {
      camera.position.z = 10.4;
      layout.x = 2.55;
      layout.y = 0.7;
      layout.scale = 0.86;
    } else {
      /* Portrait / carré : l'objet-signal occupe la bande libre au-dessus du titre.
         On mesure la position réelle du contenu pour un cadrage généreux et sans chevauchement. */
      const compact = aspect < 0.8;
      camera.position.z = compact ? 11.4 : 10.9;
      const pxPerWorld = height / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z);
      const hostRect = host.getBoundingClientRect();
      const hero = host.parentElement;
      const inner = hero ? hero.querySelector('.page-hero__inner') : null;
      let bandTop = height * 0.12;
      let bandBottom = height * 0.46;
      if (inner) {
        const innerTop = inner.getBoundingClientRect().top - hostRect.top;
        if (innerTop > 130) {
          bandTop = Math.min(innerTop * 0.24, 96);
          bandBottom = innerTop - (compact ? 10 : 16);
        }
      }
      if (bandBottom - bandTop < 110) {
        bandTop = height * 0.12;
        bandBottom = bandTop + 110;
      }
      const bandHeight = Math.max(110, bandBottom - bandTop);
      const center = (bandTop + bandBottom) / 2;
      layout.x = 0;
      layout.y = (height / 2 - center) / pxPerWorld;
      const fit = Math.min((bandHeight * 0.86) / (4.0 * pxPerWorld), (width * 0.84) / (4.0 * pxPerWorld));
      layout.scale = Math.max(0.4, Math.min(compact ? 0.92 : 1.0, fit));
    }

    camera.updateProjectionMatrix();
  }

  function applyPose(time) {
    const p = scrollState.value;
    const float = Math.sin(time * 0.6) * 0.07;

    rig.position.set(
      layout.x + pointer.x * 0.34,
      layout.y + float - p * 1.45,
      p * 0.4
    );
    rig.scale.setScalar(layout.scale * (1 - p * 0.07));
    rig.rotation.set(
      -0.12 + pointer.y * 0.34 + Math.sin(time * 0.3) * 0.05 + p * 0.5,
      -0.5 + pointer.x * 0.52 + Math.sin(time * 0.22) * 0.08 + p * 1.7,
      0.05 + pointer.x * 0.05 + p * 0.2
    );

    camera.position.x = pointer.x * 0.48;
    camera.position.y = -pointer.y * 0.34;
    camera.lookAt(0, 0, 0);

    for (let i = 0; i < spinners.length; i++) {
      const s = spinners[i];
      s.mesh.rotation.x += s.sx * 0.016;
      s.mesh.rotation.y += s.sy * 0.016;
      s.mesh.rotation.z += s.sz * 0.016;
    }
    for (let i = 0; i < orbiters.length; i++) {
      const o = orbiters[i];
      const angle = time * o.speed + o.phase;
      o.mesh.position.set(
        Math.cos(angle) * o.radius,
        o.y + Math.sin(angle * 1.4) * 0.18,
        Math.sin(angle) * o.radius
      );
    }

    if (helixCurve && comets.length) {
      for (let i = 0; i < comets.length; i++) {
        const c = comets[i];
        const t = (time * c.speed + c.offset + 1) % 1;
        helixCurve.getPointAt(t, c.mesh.position);
      }
    }
    for (let i = 0; i < pulsers.length; i++) {
      const w = pulsers[i];
      const cycle = (time * w.speed + w.offset) % 1;
      const s = 0.55 + cycle * 2.05;
      w.mesh.scale.setScalar(s);
      w.mesh.material.opacity = 0.5 * (1 - cycle);
    }

    particleField.rotation.y = time * 0.028 + p * 0.9;
    particleField.rotation.x = Math.sin(time * 0.1) * 0.08 + pointer.y * 0.03;
  }

  function renderFrame(time) {
    applyPose(time);
    renderer.render(scene, camera);
  }

  let rafId = 0;
  let running = false;
  let lastTimestamp = 0;
  let time = 1.7;
  let inView = true;

  function tick(now) {
    if (!running) return;
    rafId = requestAnimationFrame(tick);
    if (!lastTimestamp) lastTimestamp = now;
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;
    if (!inView || document.hidden) return;

    time += dt;
    const ease = Math.min(1, dt * 4.2);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    scrollState.value += (scrollState.target - scrollState.value) * Math.min(1, dt * 4);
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

  function readScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollState.target = clamp01(window.scrollY / max);
  }

  /* ───────────── Événements ───────────── */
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
  window.addEventListener('scroll', readScroll, { passive: true });
  document.addEventListener('visibilitychange', syncRunning);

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
      if (reducedMotion) renderFrame(2.2);
      else if (!running) renderFrame(time);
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
  readScroll();
  scrollState.value = scrollState.target;

  if (reducedMotion) {
    renderFrame(2.2);
  } else {
    renderFrame(time);
    syncRunning();
  }
  host.classList.add('is-ready');

  return {
    get running() {
      return running;
    },
    resize() {
      computeLayout();
      if (reducedMotion) renderFrame(2.2);
      else if (!running) renderFrame(time);
    },
    dispose() {
      stop();
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerReset);
      window.removeEventListener('pointercancel', onPointerReset);
      window.removeEventListener('scroll', readScroll);
      document.removeEventListener('visibilitychange', syncRunning);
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
