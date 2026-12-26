import * as THREE from 'three';

export const FINISH_PRESETS = {
  gold: {
    id: 'gold',
    label: 'Obsidian Gold',
    swatch: '#e5a93c',
    outerColor: 0x2a2e38,
    outerMetalness: 0.9,
    outerRoughness: 0.28,
    midColor: 0xd99e36,
    midMetalness: 0.94,
    midRoughness: 0.2,
    coreColor: 0x161820,
    emissive: 0xe5a93c,
    emissiveIntensity: 0.85,
    plateColor: 0x1d2029,
    accentHex: '#e5a93c',
  },
  silver: {
    id: 'silver',
    label: 'Brushed Silver',
    swatch: '#b8c4d6',
    outerColor: 0x242832,
    outerMetalness: 0.88,
    outerRoughness: 0.34,
    midColor: 0xc2ccd9,
    midMetalness: 0.96,
    midRoughness: 0.16,
    coreColor: 0x171b24,
    emissive: 0x8ab4f8,
    emissiveIntensity: 0.8,
    plateColor: 0x1a1f2a,
    accentHex: '#8ab4f8',
  },
  bronze: {
    id: 'bronze',
    label: 'Bronze Studio',
    swatch: '#c47b52',
    outerColor: 0x262120,
    outerMetalness: 0.86,
    outerRoughness: 0.32,
    midColor: 0xc47b52,
    midMetalness: 0.92,
    midRoughness: 0.22,
    coreColor: 0x1b1514,
    emissive: 0xd98a5f,
    emissiveIntensity: 0.8,
    plateColor: 0x211b19,
    accentHex: '#c47b52',
  },
};

function createStoryboardTexture(indexLabel, titleText, accentHex, maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  // Deep slate base
  ctx.fillStyle = '#12141b';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 32; y < 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Framing reticle corners
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  const m = 24;
  const l = 28;
  ctx.beginPath();
  ctx.moveTo(m, m + l); ctx.lineTo(m, m); ctx.lineTo(m + l, m);
  ctx.moveTo(512 - m - l, m); ctx.lineTo(512 - m, m); ctx.lineTo(512 - m, m + l);
  ctx.moveTo(m, 320 - m - l); ctx.lineTo(m, 320 - m); ctx.lineTo(m + l, 320 - m);
  ctx.moveTo(512 - m - l, 320 - m); ctx.lineTo(512 - m, 320 - m); ctx.lineTo(512 - m, 320 - m - l);
  ctx.stroke();

  // Horizontal waveform / storyboard guide
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 48; x <= 464; x += 8) {
    const t = (x - 48) / 416;
    const amp = Math.sin(t * Math.PI) * 28;
    const y = 195 + Math.sin(t * 22 + indexLabel.length * 1.3) * amp;
    if (x === 48) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Frame index and title
  ctx.fillStyle = accentHex;
  ctx.font = '600 22px monospace';
  ctx.fillText(indexLabel, 48, 86);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = '700 40px sans-serif';
  ctx.fillText(titleText, 48, 138);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  return texture;
}

function createFloorGridTexture(maxAnisotropy) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  const step = size / 4;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(22, 22);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  return texture;
}

function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildAnimaticSculpture({ isSoftwareGl, isLowPower = false, maxAnisotropy }) {
  const root = new THREE.Group();
  const preset = FINISH_PRESETS.gold;
  const lightweight = isSoftwareGl || isLowPower;

  const disposables = {
    geometries: [],
    materials: [],
    textures: [],
  };

  const trackGeo = (g) => { disposables.geometries.push(g); return g; };
  const trackMat = (m) => { disposables.materials.push(m); return m; };
  const trackTex = (t) => { disposables.textures.push(t); return t; };

  // Materials with strong roughness & metalness contrast between adjacent parts
  const outerMat = trackMat(
    lightweight
      ? new THREE.MeshStandardMaterial({
          color: preset.outerColor,
          metalness: preset.outerMetalness,
          roughness: preset.outerRoughness,
        })
      : new THREE.MeshPhysicalMaterial({
          color: preset.outerColor,
          metalness: preset.outerMetalness,
          roughness: preset.outerRoughness,
          clearcoat: 0.4,
          clearcoatRoughness: 0.35,
        })
  );

  const midMat = trackMat(
    lightweight
      ? new THREE.MeshStandardMaterial({
          color: preset.midColor,
          metalness: preset.midMetalness,
          roughness: preset.midRoughness,
        })
      : new THREE.MeshPhysicalMaterial({
          color: preset.midColor,
          metalness: preset.midMetalness,
          roughness: preset.midRoughness,
          anisotropy: 0.7,
          clearcoat: 0.6,
          clearcoatRoughness: 0.2,
        })
  );

  const matteTrimMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x15171e,
    metalness: 0.18,
    roughness: 0.76,
  }));

  const coreMat = trackMat(new THREE.MeshStandardMaterial({
    color: preset.coreColor,
    metalness: 0.72,
    roughness: 0.22,
    flatShading: true,
    emissive: new THREE.Color(preset.emissive),
    emissiveIntensity: 0.12,
  }));

  const innerBeaconMat = trackMat(new THREE.MeshStandardMaterial({
    color: preset.emissive,
    emissive: new THREE.Color(preset.emissive),
    emissiveIntensity: preset.emissiveIntensity,
    metalness: 0.2,
    roughness: 0.2,
  }));

  // Avoid MeshPhysicalMaterial transmission on mobile/software GL — it triggers a second full-scene render pass every frame
  const glassShellMat = trackMat(
    lightweight
      ? new THREE.MeshStandardMaterial({
          color: 0xdce7ff,
          metalness: 0.1,
          roughness: 0.12,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xdce7ff,
          metalness: 0,
          roughness: 0.08,
          transparent: true,
          opacity: 0.28,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          depthWrite: false,
        })
  );

  const plateFrameMat = trackMat(new THREE.MeshStandardMaterial({
    color: preset.plateColor,
    metalness: 0.68,
    roughness: 0.42,
  }));

  // 1. Grounded architectural floor & contact shadow
  const floorTex = trackTex(createFloorGridTexture(maxAnisotropy));
  const floorGeo = trackGeo(new THREE.PlaneGeometry(52, 52));
  const floorMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x12141a,
    map: floorTex,
    metalness: 0.25,
    roughness: 0.82,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  }));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3.45;
  floor.receiveShadow = true;
  root.add(floor);

  const shadowTex = trackTex(createContactShadowTexture());
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(9.5, 9.5));
  const shadowMat = trackMat(new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.5,
  }));
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = -3.42;
  root.add(contactShadow);

  // Subtle floor calibration ring (bottom anchor)
  const plinthGeo = trackGeo(new THREE.TorusGeometry(3.6, 0.035, 16, 96));
  const plinthRing = new THREE.Mesh(plinthGeo, midMat);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -3.39;
  root.add(plinthRing);

  // Kinetic Orrery Assembly centered at y = 0.25
  const orreryGroup = new THREE.Group();
  orreryGroup.position.set(0, 0.25, 0);
  root.add(orreryGroup);

  // 2. Outer Anodized Titanium Gimbal Ring + Beveled Bracket Lugs + Fasteners
  const outerGroup = new THREE.Group();
  orreryGroup.add(outerGroup);

  const outerRingGeo = trackGeo(new THREE.TorusGeometry(2.65, 0.14, 28, 96));
  const outerRing = new THREE.Mesh(outerRingGeo, outerMat);
  outerRing.castShadow = true;
  outerRing.receiveShadow = true;
  outerGroup.add(outerRing);

  const outerTrackGeo = trackGeo(new THREE.TorusGeometry(2.65, 0.028, 12, 96));
  const outerTrack = new THREE.Mesh(outerTrackGeo, midMat);
  outerTrack.position.z = 0.135;
  outerGroup.add(outerTrack);

  // 4 extruded beveled bracket lugs positioned around outer ring
  const lugShape = new THREE.Shape();
  lugShape.moveTo(-0.22, -0.18);
  lugShape.lineTo(0.22, -0.18);
  lugShape.lineTo(0.16, 0.26);
  lugShape.lineTo(-0.16, 0.26);
  lugShape.closePath();

  const lugGeo = trackGeo(new THREE.ExtrudeGeometry(lugShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  }));
  lugGeo.center();

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const lug = new THREE.Mesh(lugGeo, matteTrimMat);
    lug.position.set(Math.cos(angle) * 2.65, Math.sin(angle) * 2.65, 0);
    lug.rotation.z = angle - Math.PI / 2;
    lug.castShadow = true;
    outerGroup.add(lug);
  }

  // Instanced machined fasteners along the outer gimbal
  const fastenerGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 12));
  const fastenerCount = 24;
  const fasteners = new THREE.InstancedMesh(fastenerGeo, midMat, fastenerCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < fastenerCount; i++) {
    const a = (i / fastenerCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 2.65, Math.sin(a) * 2.65, 0.16);
    dummy.rotation.set(Math.PI / 2, 0, a);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    fasteners.setMatrixAt(i, dummy.matrix);
  }
  fasteners.instanceMatrix.needsUpdate = true;
  fasteners.computeBoundingSphere();
  outerGroup.add(fasteners);

  // 3. Middle Harmonic Ring with Instanced Acoustic Frequency Fins
  const midGroup = new THREE.Group();
  orreryGroup.add(midGroup);

  const midRingGeo = trackGeo(new THREE.TorusGeometry(2.02, 0.095, 24, 84));
  const midRing = new THREE.Mesh(midRingGeo, midMat);
  midRing.rotation.x = Math.PI / 6;
  midRing.castShadow = true;
  midGroup.add(midRing);

  const finGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.28, 0.08));
  const finCount = 28;
  const fins = new THREE.InstancedMesh(finGeo, outerMat, finCount);
  for (let i = 0; i < finCount; i++) {
    const a = (i / finCount) * Math.PI * 2;
    const wave = 0.65 + 0.65 * Math.abs(Math.sin(a * 3));
    dummy.position.set(Math.cos(a) * 2.02, Math.sin(a) * 2.02, 0);
    dummy.rotation.set(0, 0, a + Math.PI / 2);
    dummy.scale.set(1, wave, 1);
    dummy.updateMatrix();
    fins.setMatrixAt(i, dummy.matrix);
  }
  fins.instanceMatrix.needsUpdate = true;
  fins.computeBoundingSphere();
  const finHolder = new THREE.Group();
  finHolder.rotation.x = Math.PI / 6;
  finHolder.add(fins);
  midGroup.add(finHolder);

  // 4. Inner Aperture Ring with Bezel Blades
  const innerGroup = new THREE.Group();
  orreryGroup.add(innerGroup);

  const innerRingGeo = trackGeo(new THREE.TorusGeometry(1.38, 0.075, 20, 72));
  const innerRing = new THREE.Mesh(innerRingGeo, matteTrimMat);
  innerRing.castShadow = true;
  innerGroup.add(innerRing);

  const bladeGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.42, 4));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, midMat);
    blade.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    blade.rotation.z = a + Math.PI / 2 + 0.35;
    blade.castShadow = true;
    innerGroup.add(blade);
  }

  // 5. Central Core Assembly (faceted obsidian prism + glowing beacon + glass shell)
  const coreGroup = new THREE.Group();
  orreryGroup.add(coreGroup);

  const coreGeo = trackGeo(new THREE.IcosahedronGeometry(0.68, 0));
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  coreGroup.add(coreMesh);

  const beaconGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
  const beaconMesh = new THREE.Mesh(beaconGeo, innerBeaconMat);
  coreGroup.add(beaconMesh);

  const shellGeo = trackGeo(new THREE.IcosahedronGeometry(0.92, 1));
  const glassShell = new THREE.Mesh(shellGeo, glassShellMat);
  glassShell.renderOrder = 3;
  coreGroup.add(glassShell);

  // 6. Sweeping Orbital Motion-Control Spline Ribbons & Traveling Satellites
  const orbitTracks = [
    { rx: 3.35, ry: 0.72, rz: 2.35, tiltX: 0.34, tiltZ: 0.22, speed: 0.32, phase: 0.4 },
    { rx: 3.6, ry: -0.64, rz: 2.6, tiltX: -0.46, tiltZ: -0.18, speed: -0.26, phase: 2.3 },
    { rx: 3.05, ry: 0.92, rz: 2.95, tiltX: 0.18, tiltZ: -0.42, speed: 0.22, phase: 4.1 },
  ];

  const trackLineMat = trackMat(new THREE.MeshStandardMaterial({
    color: preset.midColor,
    metalness: 0.92,
    roughness: 0.24,
    transparent: true,
    opacity: 0.58,
  }));

  const satGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
  const orbitGroup = new THREE.Group();
  orreryGroup.add(orbitGroup);

  const orbitalData = orbitTracks.map((cfg) => {
    const pts = [];
    const segs = 64;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * cfg.rx, Math.sin(a * 2) * cfg.ry * 0.38, Math.sin(a) * cfg.rz));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 96, 0.014, 8, true));
    const holder = new THREE.Group();
    holder.rotation.x = cfg.tiltX;
    holder.rotation.z = cfg.tiltZ;
    holder.add(new THREE.Mesh(tubeGeo, trackLineMat));

    const sat = new THREE.Mesh(satGeo, innerBeaconMat);
    holder.add(sat);

    orbitGroup.add(holder);
    return { holder, curve, sat, cfg };
  });

  // 7. Orbiting 3D Storyboard Monolith Plates (representing Mulat's core disciplines)
  const plateConfigs = [
    { idx: '01', label: 'SOFTWARE', radius: 4.0, speed: 0.22, angle: 0.25, yOff: 0.85, tilt: -0.16 },
    { idx: '02', label: 'TG APPS', radius: 4.2, speed: 0.17, angle: 1.5, yOff: -0.68, tilt: 0.14 },
    { idx: '03', label: 'AI & DATA', radius: 3.9, speed: 0.2, angle: 2.75, yOff: 0.95, tilt: -0.12 },
    { idx: '04', label: 'ASSISTANCE', radius: 4.15, speed: 0.16, angle: 4.05, yOff: -0.78, tilt: 0.18 },
    { idx: '05', label: '3D WEB', radius: 3.95, speed: 0.19, angle: 5.25, yOff: 0.32, tilt: -0.1 },
  ];

  const plateGroup = new THREE.Group();
  orreryGroup.add(plateGroup);

  const plateBodyGeo = trackGeo(new THREE.BoxGeometry(1.22, 0.76, 0.08));
  const plateFaceGeo = trackGeo(new THREE.PlaneGeometry(1.14, 0.68));
  const plateTrimGeo = trackGeo(new THREE.BoxGeometry(1.26, 0.032, 0.1));

  const plates = plateConfigs.map((cfg) => {
    const holder = new THREE.Group();
    const body = new THREE.Mesh(plateBodyGeo, plateFrameMat);
    body.castShadow = true;
    holder.add(body);

    const tex = trackTex(createStoryboardTexture(cfg.idx, cfg.label, preset.accentHex, maxAnisotropy));
    const faceMat = trackMat(new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.4,
      metalness: 0.2,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.25,
    }));

    const frontFace = new THREE.Mesh(plateFaceGeo, faceMat);
    frontFace.position.z = 0.043;
    holder.add(frontFace);

    const backFace = new THREE.Mesh(plateFaceGeo, faceMat);
    backFace.position.z = -0.043;
    backFace.rotation.y = Math.PI;
    holder.add(backFace);

    const topTrim = new THREE.Mesh(plateTrimGeo, midMat);
    topTrim.position.y = 0.385;
    holder.add(topTrim);

    plateGroup.add(holder);
    return { holder, faceMat, cfg };
  });

  // 8. Instanced Atmospheric Dust / Film Grain Bokeh Motes
  const moteCount = lightweight ? 42 : 110;
  const moteGeo = trackGeo(new THREE.OctahedronGeometry(0.036, 0));
  const moteMat = trackMat(new THREE.MeshBasicMaterial({
    color: preset.emissive,
    transparent: true,
    opacity: 0.58,
  }));
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const r = 3.2 + Math.random() * 8.8;
    const theta = Math.random() * Math.PI * 2;
    const y = -2.6 + Math.random() * 7.4;
    const scale = 0.45 + Math.random() * 1.15;
    moteSeeds.push({ r, theta, y, scale, speed: 0.04 + Math.random() * 0.08, bob: Math.random() * Math.PI * 2 });
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.scale.setScalar(scale);
    dummy.rotation.set(theta, y, 0);
    dummy.updateMatrix();
    motes.setMatrixAt(i, dummy.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;
  motes.frustumCulled = false;
  motes.computeBoundingSphere();
  orreryGroup.add(motes);

  // Reusable point for spline lookup (zero per-frame GC)
  const _satPt = new THREE.Vector3();

  // Apply material preset smoothly
  function applyFinish(finishId) {
    const p = FINISH_PRESETS[finishId] || FINISH_PRESETS.gold;
    outerMat.color.setHex(p.outerColor);
    outerMat.metalness = p.outerMetalness;
    outerMat.roughness = p.outerRoughness;

    midMat.color.setHex(p.midColor);
    midMat.metalness = p.midMetalness;
    midMat.roughness = p.midRoughness;

    trackLineMat.color.setHex(p.midColor);

    coreMat.color.setHex(p.coreColor);
    coreMat.emissive.setHex(p.emissive);

    innerBeaconMat.color.setHex(p.emissive);
    innerBeaconMat.emissive.setHex(p.emissive);
    innerBeaconMat.emissiveIntensity = p.emissiveIntensity;

    plateFrameMat.color.setHex(p.plateColor);
    moteMat.color.setHex(p.emissive);

    plates.forEach(({ faceMat, cfg }) => {
      const oldMap = faceMat.map;
      const nextTex = createStoryboardTexture(cfg.idx, cfg.label, p.accentHex, maxAnisotropy);
      faceMat.map = nextTex;
      faceMat.emissiveMap = nextTex;
      faceMat.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    });
  }

  let lastElapsed = -1;
  let lastExplode = -1;

  function update(elapsed, explodeAmt) {
    const timeChanged = Math.abs(elapsed - lastElapsed) > 0.0005;
    const explodeChanged = Math.abs(explodeAmt - lastExplode) > 0.0005;
    if (!timeChanged && !explodeChanged) return;
    lastElapsed = elapsed;
    lastExplode = explodeAmt;
    // Gentle counter-rotating gimbal motion
    outerGroup.rotation.y = elapsed * 0.16;
    outerGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.24 + 0.12;

    midGroup.rotation.y = -elapsed * 0.28;
    midGroup.rotation.z = elapsed * 0.14;

    innerGroup.rotation.x = elapsed * 0.35;
    innerGroup.rotation.y = elapsed * 0.22;

    coreGroup.rotation.y = -elapsed * 0.4;
    coreGroup.rotation.x = elapsed * 0.25;

    // Breathing musical equalizer fins around the harmonic ring
    for (let i = 0; i < finCount; i++) {
      const a = (i / finCount) * Math.PI * 2;
      const eq = 0.5 + 0.95 * Math.abs(Math.sin(a * 3 + elapsed * 1.9) * Math.cos(a * 2 - elapsed * 1.1));
      dummy.position.set(Math.cos(a) * 2.02, Math.sin(a) * 2.02, 0);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.scale.set(1, eq, 1);
      dummy.updateMatrix();
      fins.setMatrixAt(i, dummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;

    // Exploded view radial separations (smoothly driven by caller's damped value)
    outerGroup.scale.setScalar(1 + explodeAmt * 0.28);
    midGroup.scale.setScalar(1 + explodeAmt * 0.14);
    midGroup.position.z = explodeAmt * 0.9;
    innerGroup.position.z = -explodeAmt * 0.9;
    glassShell.scale.setScalar(1 + explodeAmt * 0.45);
    beaconMesh.position.y = explodeAmt * 0.55;
    orbitGroup.scale.setScalar(1 + explodeAmt * 0.24);
    orreryGroup.position.y = 0.25 + Math.sin(elapsed * 0.65) * 0.12;

    // Traveling satellites along orbital spline ribbons
    for (let i = 0; i < orbitalData.length; i++) {
      const { holder, curve, sat, cfg } = orbitalData[i];
      holder.rotation.y = elapsed * 0.08 * (i % 2 === 0 ? 1 : -1);
      const u = ((elapsed * cfg.speed * 0.28) + cfg.phase) % 1;
      const uNorm = u < 0 ? u + 1 : u;
      curve.getPointAt(uNorm, _satPt);
      sat.position.copy(_satPt);
      sat.rotation.x = elapsed * 1.4;
      sat.rotation.y = elapsed * 1.1;
    }

    // Orbit storyboard plates
    for (let i = 0; i < plates.length; i++) {
      const { holder, cfg } = plates[i];
      const a = cfg.angle + elapsed * cfg.speed * 0.42;
      const r = cfg.radius + explodeAmt * 1.45;
      holder.position.set(
        Math.cos(a) * r,
        cfg.yOff + Math.sin(elapsed * 0.8 + i) * 0.16 + explodeAmt * (i % 2 === 0 ? 0.55 : -0.55),
        Math.sin(a) * (r * 0.65)
      );
      holder.lookAt(0, orreryGroup.position.y, 0);
      holder.rotateZ(cfg.tilt);
    }

    // Subtle floating dust drift
    for (let i = 0; i < moteSeeds.length; i++) {
      const s = moteSeeds[i];
      const theta = s.theta + elapsed * s.speed * 0.25;
      dummy.position.set(
        Math.cos(theta) * (s.r + explodeAmt * 1.1),
        s.y + Math.sin(elapsed * 0.5 + s.bob) * 0.25,
        Math.sin(theta) * (s.r + explodeAmt * 1.1)
      );
      dummy.rotation.set(elapsed * 0.4 + s.bob, theta, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      motes.setMatrixAt(i, dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    disposables.geometries.forEach((g) => g.dispose());
    disposables.materials.forEach((m) => m.dispose());
    disposables.textures.forEach((t) => t.dispose());
    plates.forEach(({ faceMat }) => {
      if (faceMat.map) faceMat.map.dispose();
    });
  }

  return { root, orreryGroup, applyFinish, update, dispose };
}
