import * as THREE from 'three';

function makeProjectPanelCanvas(project, imageEl, isInner, w = 1024, h = 440) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich obsidian base
  ctx.fillStyle = isInner ? '#121319' : '#181a22';
  ctx.fillRect(0, 0, w, h);

  if (imageEl) {
    // Cover crop
    const imgRatio = imageEl.width / Math.max(1, imageEl.height);
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > canvasRatio) {
      drawW = h * imgRatio;
      offsetX = -(drawW - w) / 2;
    } else {
      drawH = w / imgRatio;
      offsetY = -(drawH - h) / 2;
    }
    ctx.save();
    ctx.globalAlpha = isInner ? 0.62 : 0.96;
    ctx.drawImage(imageEl, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  } else {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#2c241d');
    grad.addColorStop(1, '#101218');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // Contrast scrim for legibility on curved wall
  const scrim = ctx.createLinearGradient(0, h * 0.16, 0, h);
  scrim.addColorStop(0, 'rgba(9, 9, 11, 0.06)');
  scrim.addColorStop(0.55, isInner ? 'rgba(9, 9, 11, 0.68)' : 'rgba(9, 9, 11, 0.56)');
  scrim.addColorStop(1, 'rgba(9, 9, 11, 0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  // Subtle gold hairline framing
  const pad = Math.max(10, Math.round(h * 0.045));
  ctx.strokeStyle = 'rgba(229, 169, 60, 0.6)';
  ctx.lineWidth = Math.max(2, Math.round(h * 0.01));
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Proportional crisp typography
  const metaSize = Math.max(20, Math.round(h * 0.085));
  const titleSize = Math.max(38, Math.round(h * 0.19));
  const sideInset = Math.max(34, Math.round(w * 0.055));

  ctx.fillStyle = '#e5a93c';
  ctx.font = `600 ${metaSize}px monospace`;
  ctx.fillText(
    `${project.index} · ${project.status.toUpperCase()}`,
    sideInset,
    h - Math.round(h * 0.29)
  );

  ctx.fillStyle = '#f4f4f6';
  ctx.font = `700 ${titleSize}px sans-serif`;
  ctx.fillText(project.title, sideInset, h - Math.round(h * 0.1));

  if (isInner) {
    ctx.fillStyle = 'rgba(229, 169, 60, 0.88)';
    ctx.font = `500 ${Math.max(18, Math.round(h * 0.068))}px monospace`;
    ctx.fillText('INNER WALL', sideInset, pad + Math.round(h * 0.13));
  }

  return canvas;
}

function makeSingleRimTexture(project, isTop, maxAnisotropy) {
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep warm bronze-amber annulus matching the reference silhouette's bold thickness
  const rad = ctx.createRadialGradient(cx, cy, size * 0.24, cx, cy, size * 0.5);
  rad.addColorStop(0, '#3a2417');
  rad.addColorStop(0.5, '#59361f');
  rad.addColorStop(1, '#2f1d13');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric lathe-turned grooves
  ctx.strokeStyle = 'rgba(229, 169, 60, 0.22)';
  ctx.lineWidth = 1.5;
  for (let r = size * 0.31; r < size * 0.48; r += 12) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Engraved label mirrored around top & bottom of the flat rim
  const labelRadius = size * 0.40;
  const shortTitle =
    project.title.length > 13 ? project.title.slice(0, 13).toUpperCase() : project.title.toUpperCase();
  const labelText = `${project.index} ${shortTitle}`;

  [Math.PI / 2, -Math.PI / 2].forEach((angle) => {
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * labelRadius, cy + Math.sin(angle) * labelRadius);
    ctx.rotate(angle + Math.PI / 2);
    if (!isTop) ctx.scale(1, -1);
    ctx.fillStyle = '#f4cb78';
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 0, 0);
    ctx.restore();
  });

  // Two opposing index tick notches
  ctx.strokeStyle = 'rgba(244, 203, 120, 0.72)';
  ctx.lineWidth = 3;
  [0, Math.PI].forEach((a) => {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (size * 0.31), cy + Math.sin(a) * (size * 0.31));
    ctx.lineTo(cx + Math.cos(a) * (size * 0.48), cy + Math.sin(a) * (size * 0.48));
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  return tex;
}

function makeReflectionFadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  // Canvas y=0 (v=1, top of cylinder) becomes the FAR bottom of the inverted mirror -> fade to 0
  // Canvas y=128 (v=0, bottom of cylinder) sits RIGHT against the glossy floor -> crisp reflection
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#000000');
  grad.addColorStop(0.28, '#161616');
  grad.addColorStop(0.7, '#4d4d4d');
  grad.addColorStop(1, '#858585');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function buildProjectRingsOrbit({ projects, maxAnisotropy, isLowPower = false }) {
  const root = new THREE.Group();
  const orbitGroup = new THREE.Group();
  root.add(orbitGroup);
  const effectiveAniso = isLowPower ? Math.min(2, maxAnisotropy || 1) : Math.min(8, maxAnisotropy || 1);

  let isDisposed = false;

  const disposables = {
    geometries: [],
    materials: [],
    textures: [],
  };

  const trackGeo = (g) => { disposables.geometries.push(g); return g; };
  const trackMat = (m) => { disposables.materials.push(m); return m; };
  const trackTex = (t) => { disposables.textures.push(t); return t; };

  // Extra-large bold hollow cylinder drum proportions
  const outerR = 2.45;
  const innerR = 1.42;
  const height = 1.72;
  const halfH = height / 2;
  const bevel = 0.085;

  // Shared drum geometry & trim rings across all individual project circles
  const profile = [
    new THREE.Vector2(innerR, -halfH + bevel),
    new THREE.Vector2(innerR + bevel, -halfH),
    new THREE.Vector2(outerR - bevel, -halfH),
    new THREE.Vector2(outerR, -halfH + bevel),
    new THREE.Vector2(outerR, halfH - bevel),
    new THREE.Vector2(outerR - bevel, halfH),
    new THREE.Vector2(innerR + bevel, halfH),
    new THREE.Vector2(innerR, halfH - bevel),
    new THREE.Vector2(innerR, -halfH + bevel),
  ];
  const drumGeo = trackGeo(new THREE.LatheGeometry(profile, 72));
  const rimGeo = trackGeo(new THREE.RingGeometry(innerR + bevel, outerR - bevel, 72));
  const outerTrimGeo = trackGeo(new THREE.TorusGeometry(outerR - 0.028, 0.024, 10, 72));
  const innerTrimGeo = trackGeo(new THREE.TorusGeometry(innerR + 0.028, 0.022, 10, 72));

  // Curved outer & inner wall half-band geometries (placed front & back so 360° spin looks complete!)
  const panelHeight = height * 0.8;
  const panelArc = Math.PI - 0.14;
  const outerWallGeo = trackGeo(
    new THREE.CylinderGeometry(
      outerR + 0.014,
      outerR + 0.014,
      panelHeight,
      36,
      1,
      true,
      -panelArc / 2,
      panelArc
    )
  );
  const innerWallGeo = trackGeo(
    new THREE.CylinderGeometry(
      innerR - 0.012,
      innerR - 0.012,
      panelHeight,
      36,
      1,
      true,
      -panelArc / 2,
      panelArc
    )
  );
  // Solid invisible hit proxy so hovering across the hollow center hole never flickers
  const hitProxyGeo = trackGeo(
    new THREE.CylinderGeometry(outerR + 0.06, outerR + 0.06, height + 0.1, 20)
  );
  const hitProxyMat = trackMat(
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    })
  );

  // Dimensions for canvas texture matching the curved wall aspect ratio
  const outerArcLen = (outerR + 0.014) * panelArc;
  const innerArcLen = (innerR - 0.012) * panelArc;
  const outerW = isLowPower ? 512 : 1024;
  const outerH = Math.max(160, Math.round(outerW * (panelHeight / outerArcLen)));
  const innerW = isLowPower ? 512 : 1024;
  const innerH = Math.max(160, Math.round(innerW * (panelHeight / innerArcLen)));

  const goldTrimMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xe5a93c,
    metalness: 0.92,
    roughness: 0.22,
  }));

  const count = Math.max(1, projects.length);
  const orbitRadius = count === 1 ? 0 : count === 2 ? 3.6 : count <= 4 ? 4.6 : count === 5 ? 5.35 : 6.15;
  const stepAngle = (Math.PI * 2) / count;
  const trackY = -halfH - 0.16;
  const reflectionFadeTex = trackTex(makeReflectionFadeTexture());

  // Saturn planetary orbital track resting cleanly underneath the rings so lines never cut through artwork
  if (count > 1) {
    const bandGeo = trackGeo(new THREE.RingGeometry(orbitRadius - 0.85, orbitRadius + 0.85, 96));
    const bandMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xe5a93c,
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
      depthWrite: false,
    }));
    const saturnBand = new THREE.Mesh(bandGeo, bandMat);
    saturnBand.rotation.x = Math.PI / 2;
    saturnBand.position.y = trackY;
    orbitGroup.add(saturnBand);

    const innerWireGeo = trackGeo(new THREE.TorusGeometry(orbitRadius - 0.86, 0.014, 8, 96));
    const outerWireGeo = trackGeo(new THREE.TorusGeometry(orbitRadius + 0.86, 0.018, 8, 96));
    [innerWireGeo, outerWireGeo].forEach((geo) => {
      const wire = new THREE.Mesh(geo, goldTrimMat);
      wire.rotation.x = Math.PI / 2;
      wire.position.y = trackY;
      orbitGroup.add(wire);
    });

    // Subtle hairline guide ring slightly larger
    const haloGeo = trackGeo(new THREE.TorusGeometry(orbitRadius + 1.45, 0.012, 8, 96));
    const haloMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0x8ab4f8,
      transparent: true,
      opacity: 0.22,
    }));
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = trackY - 0.04;
    orbitGroup.add(halo);
  }

  const interactiveMeshes = [];
  const ringEntries = [];

  projects.forEach((project, idx) => {
    const orbitAngle = idx * stepAngle;

    // Anchor on the Saturn orbital ring
    const slotGroup = new THREE.Group();
    slotGroup.position.set(
      Math.sin(orbitAngle) * orbitRadius,
      0,
      Math.cos(orbitAngle) * orbitRadius
    );
    // Face outward from orbit center so active ring faces viewer cleanly
    slotGroup.rotation.y = orbitAngle;
    orbitGroup.add(slotGroup);

    // Spinner group for free 360° all-sides hover tilt + drag/touch tumble
    const spinnerGroup = new THREE.Group();
    // Start upright so each ring shows its side cleanly at first load
    spinnerGroup.rotation.x = 0;
    slotGroup.add(spinnerGroup);

    // Invisible solid raycast proxy (prevents flicker across the center hole!)
    const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
    hitProxy.userData = { projectIndex: idx, projectId: project.id };
    spinnerGroup.add(hitProxy);
    interactiveMeshes.push(hitProxy);

    // Distinct warm metallic drum finish
    const drumMat = trackMat(
      isLowPower
        ? new THREE.MeshStandardMaterial({
            color: 0x5c361d,
            metalness: 0.56,
            roughness: 0.34,
            emissive: 0x3b1f0d,
            emissiveIntensity: 0.24,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0x5c361d,
            metalness: 0.58,
            roughness: 0.34,
            clearcoat: 0.52,
            clearcoatRoughness: 0.24,
            emissive: 0x3b1f0d,
            emissiveIntensity: 0.24,
          })
    );
    const drumMesh = new THREE.Mesh(drumGeo, drumMat);
    drumMesh.castShadow = !isLowPower;
    drumMesh.receiveShadow = !isLowPower;
    spinnerGroup.add(drumMesh);

    // Engraved flat top & bottom annulus rims
    const topTex = trackTex(makeSingleRimTexture(project, true, effectiveAniso));
    const bottomTex = trackTex(makeSingleRimTexture(project, false, effectiveAniso));

    const topRimMat = trackMat(new THREE.MeshStandardMaterial({
      map: topTex,
      metalness: 0.55,
      roughness: 0.36,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }));
    const topRim = new THREE.Mesh(rimGeo, topRimMat);
    topRim.rotation.x = -Math.PI / 2;
    topRim.position.y = halfH + 0.004;
    spinnerGroup.add(topRim);

    const bottomRimMat = trackMat(new THREE.MeshStandardMaterial({
      map: bottomTex,
      metalness: 0.55,
      roughness: 0.36,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }));
    const bottomRim = new THREE.Mesh(rimGeo, bottomRimMat);
    bottomRim.rotation.x = Math.PI / 2;
    bottomRim.position.y = -halfH - 0.004;
    spinnerGroup.add(bottomRim);

    // 4 gold bevel trim rings
    const trimMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      metalness: 0.92,
      roughness: 0.22,
      emissive: 0xe5a93c,
      emissiveIntensity: 0.05,
    }));
    [halfH - 0.015, -halfH + 0.015].forEach((yPos) => {
      const ot = new THREE.Mesh(outerTrimGeo, trimMat);
      ot.rotation.x = Math.PI / 2;
      ot.position.y = yPos;
      spinnerGroup.add(ot);

      const it = new THREE.Mesh(innerTrimGeo, trimMat);
      it.rotation.x = Math.PI / 2;
      it.position.y = yPos;
      spinnerGroup.add(it);
    });

    // Outer & inner wall textures (duplicated on front 0° & back 180° so every side displays the project)
    const outerCanvas = makeProjectPanelCanvas(project, null, false, outerW, outerH);
    const outerTex = trackTex(new THREE.CanvasTexture(outerCanvas));
    outerTex.colorSpace = THREE.SRGBColorSpace;
    outerTex.anisotropy = effectiveAniso;

    const innerCanvas = makeProjectPanelCanvas(project, null, true, innerW, innerH);
    const innerTex = trackTex(new THREE.CanvasTexture(innerCanvas));
    innerTex.colorSpace = THREE.SRGBColorSpace;
    innerTex.anisotropy = effectiveAniso;
    // Flip horizontal UV on BackSide so inner wall text reads left-to-right through the hole
    innerTex.wrapS = THREE.RepeatWrapping;
    innerTex.repeat.x = -1;
    innerTex.offset.x = 1;

    const outerMat = trackMat(new THREE.MeshStandardMaterial({
      map: outerTex,
      roughness: 0.34,
      metalness: 0.14,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: outerTex,
      emissiveIntensity: 0.28,
      side: THREE.FrontSide,
    }));

    const innerMat = trackMat(new THREE.MeshStandardMaterial({
      map: innerTex,
      roughness: 0.45,
      metalness: 0.18,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: innerTex,
      emissiveIntensity: 0.22,
      side: THREE.BackSide,
    }));

    [0, Math.PI].forEach((rotY) => {
      const outerMesh = new THREE.Mesh(outerWallGeo, outerMat);
      outerMesh.rotation.y = rotY;
      spinnerGroup.add(outerMesh);

      const innerMesh = new THREE.Mesh(innerWallGeo, innerMat);
      innerMesh.rotation.y = rotY;
      spinnerGroup.add(innerMesh);
    });

    // Load real project artwork into canvas textures
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (isDisposed) return;
      const oCanvas = makeProjectPanelCanvas(project, img, false, outerW, outerH);
      const oCtx = outerTex.image.getContext('2d');
      oCtx.clearRect(0, 0, oCanvas.width, oCanvas.height);
      oCtx.drawImage(oCanvas, 0, 0);
      outerTex.needsUpdate = true;

      const iCanvas = makeProjectPanelCanvas(project, img, true, innerW, innerH);
      const iCtx = innerTex.image.getContext('2d');
      iCtx.clearRect(0, 0, iCanvas.width, iCanvas.height);
      iCtx.drawImage(iCanvas, 0, 0);
      innerTex.needsUpdate = true;
    };
    img.src = project.image;

    // Glossy bottom mirror slot — renders a separate project when project.mirrorProject is provided,
    // otherwise falls back to an exact inverted mirror reflection of the top ring.
    const mirrorProj = project.mirrorProject || null;
    const isMirrorCopy = !mirrorProj;
    const reflectionGroup = new THREE.Group();
    reflectionGroup.position.y = 2 * trackY;
    reflectionGroup.scale.set(1, isMirrorCopy ? -1 : 1, 1);
    slotGroup.add(reflectionGroup);

    const mirrorSideOuter = isMirrorCopy ? THREE.BackSide : THREE.FrontSide;
    const mirrorSideInner = isMirrorCopy ? THREE.FrontSide : THREE.BackSide;

    let mOuterTex = outerTex;
    let mInnerTex = innerTex;
    let mBottomTex = bottomTex;

    if (mirrorProj) {
      const moCanvas = makeProjectPanelCanvas(mirrorProj, null, false, outerW, outerH);
      mOuterTex = trackTex(new THREE.CanvasTexture(moCanvas));
      mOuterTex.colorSpace = THREE.SRGBColorSpace;
      mOuterTex.anisotropy = effectiveAniso;

      const miCanvas = makeProjectPanelCanvas(mirrorProj, null, true, innerW, innerH);
      mInnerTex = trackTex(new THREE.CanvasTexture(miCanvas));
      mInnerTex.colorSpace = THREE.SRGBColorSpace;
      mInnerTex.anisotropy = effectiveAniso;
      mInnerTex.wrapS = THREE.RepeatWrapping;
      mInnerTex.repeat.x = -1;
      mInnerTex.offset.x = 1;

      mBottomTex = trackTex(makeSingleRimTexture(mirrorProj, true, effectiveAniso));

      if (mirrorProj.image) {
        const mImg = new Image();
        mImg.crossOrigin = 'anonymous';
        mImg.onload = () => {
          if (isDisposed) return;
          const oC = makeProjectPanelCanvas(mirrorProj, mImg, false, outerW, outerH);
          const oCtx = mOuterTex.image.getContext('2d');
          oCtx.clearRect(0, 0, oC.width, oC.height);
          oCtx.drawImage(oC, 0, 0);
          mOuterTex.needsUpdate = true;

          const iC = makeProjectPanelCanvas(mirrorProj, mImg, true, innerW, innerH);
          const iCtx = mInnerTex.image.getContext('2d');
          iCtx.clearRect(0, 0, iC.width, iC.height);
          iCtx.drawImage(iC, 0, 0);
          mInnerTex.needsUpdate = true;
        };
        mImg.src = mirrorProj.image;
      }
    }

    const mirrorDrumMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0x5c361d,
      metalness: 0.48,
      roughness: 0.42,
      emissive: 0x3b1f0d,
      emissiveIntensity: isMirrorCopy ? 0.16 : 0.22,
      transparent: true,
      opacity: isMirrorCopy ? 0.22 : 0.88,
      depthWrite: !isMirrorCopy,
      side: mirrorSideOuter,
    }));
    const mirrorDrum = new THREE.Mesh(drumGeo, mirrorDrumMat);
    mirrorDrum.renderOrder = 1;
    reflectionGroup.add(mirrorDrum);

    const mirrorBottomRimMat = trackMat(new THREE.MeshStandardMaterial({
      map: mBottomTex,
      metalness: 0.45,
      roughness: 0.42,
      transparent: true,
      opacity: isMirrorCopy ? 0.34 : 0.92,
      depthWrite: !isMirrorCopy,
      side: mirrorSideOuter,
    }));
    const mirrorBottomRim = new THREE.Mesh(rimGeo, mirrorBottomRimMat);
    mirrorBottomRim.rotation.x = isMirrorCopy ? Math.PI / 2 : -Math.PI / 2;
    mirrorBottomRim.position.y = isMirrorCopy ? -halfH - 0.004 : halfH + 0.004;
    mirrorBottomRim.renderOrder = 1;
    reflectionGroup.add(mirrorBottomRim);

    const mirrorTrimNearMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      metalness: 0.85,
      roughness: 0.25,
      emissive: 0xe5a93c,
      emissiveIntensity: isMirrorCopy ? 0.18 : 0.14,
      transparent: true,
      opacity: isMirrorCopy ? 0.42 : 0.95,
      depthWrite: !isMirrorCopy,
      side: mirrorSideOuter,
    }));
    const mirrorTrimY = isMirrorCopy ? -halfH + 0.015 : halfH - 0.015;
    const mirrorOtNear = new THREE.Mesh(outerTrimGeo, mirrorTrimNearMat);
    mirrorOtNear.rotation.x = Math.PI / 2;
    mirrorOtNear.position.y = mirrorTrimY;
    mirrorOtNear.renderOrder = 2;
    reflectionGroup.add(mirrorOtNear);

    const mirrorItNear = new THREE.Mesh(innerTrimGeo, mirrorTrimNearMat);
    mirrorItNear.rotation.x = Math.PI / 2;
    mirrorItNear.position.y = mirrorTrimY;
    mirrorItNear.renderOrder = 2;
    reflectionGroup.add(mirrorItNear);

    const mirrorOuterMat = trackMat(new THREE.MeshStandardMaterial({
      map: mOuterTex,
      alphaMap: isMirrorCopy ? reflectionFadeTex : null,
      roughness: 0.4,
      metalness: 0.12,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: mOuterTex,
      emissiveIntensity: isMirrorCopy ? 0.18 : 0.28,
      transparent: true,
      opacity: isMirrorCopy ? 0.92 : 0.96,
      depthWrite: !isMirrorCopy,
      side: mirrorSideOuter,
    }));

    const mirrorInnerMat = trackMat(new THREE.MeshStandardMaterial({
      map: mInnerTex,
      alphaMap: isMirrorCopy ? reflectionFadeTex : null,
      roughness: 0.48,
      metalness: 0.14,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: mInnerTex,
      emissiveIntensity: isMirrorCopy ? 0.14 : 0.22,
      transparent: true,
      opacity: isMirrorCopy ? 0.78 : 0.92,
      depthWrite: !isMirrorCopy,
      side: mirrorSideInner,
    }));

    [0, Math.PI].forEach((rotY) => {
      const mOuter = new THREE.Mesh(outerWallGeo, mirrorOuterMat);
      mOuter.rotation.y = rotY;
      mOuter.renderOrder = 2;
      reflectionGroup.add(mOuter);

      const mInner = new THREE.Mesh(innerWallGeo, mirrorInnerMat);
      mInner.rotation.y = rotY;
      mInner.renderOrder = 2;
      reflectionGroup.add(mInner);
    });

    ringEntries.push({
      idx,
      project,
      mirrorProject: mirrorProj,
      slotGroup,
      spinnerGroup,
      reflectionGroup,
      isMirrorCopy,
      drumMat,
      trimMat,
      outerMat,
      innerMat,
      // Current & target inspection angles for smooth free-angle hover/touch spin
      curRotX: 0,
      curRotY: 0,
      targetRotX: 0,
      targetRotY: 0,
      curScale: count === 1 ? 1.25 : 1.0,
      curLift: 0,
    });
  });

  function setVisualState(hoveredIndex, activeIndex, delta, elapsed, isSpinningIdx) {
    let stillMoving = false;
    const hasSelection = activeIndex !== null && activeIndex !== undefined && activeIndex >= 0;

    ringEntries.forEach((entry) => {
      const isHovered = entry.idx === hoveredIndex;
      const isActive = hasSelection && entry.idx === activeIndex;
      const isSpinning = entry.idx === isSpinningIdx;

      // Keep the bottom mirror grounded on the Saturn track while the ring itself pops up & out
      entry.slotGroup.scale.setScalar(1);
      entry.slotGroup.position.y = 0;

      const targetScale =
        count === 1 ? 1.25 : isActive ? 1.1 : isHovered ? 1.06 : hasSelection ? 0.96 : 1.0;
      const targetLift = count === 1 ? 0 : isActive ? 0.45 : isHovered ? 0.25 : 0;

      const nextScale = THREE.MathUtils.damp(entry.curScale, targetScale, 7.5, delta);
      const nextLift = THREE.MathUtils.damp(entry.curLift, targetLift, 7.5, delta);
      if (Math.abs(nextScale - targetScale) > 0.001) stillMoving = true;
      if (Math.abs(nextLift - targetLift) > 0.001) stillMoving = true;

      entry.curScale = nextScale;
      entry.curLift = nextLift;

      entry.spinnerGroup.scale.setScalar(entry.curScale);
      entry.spinnerGroup.position.y = entry.curLift;

      if (isActive || isHovered || isSpinning) {
        entry.outerMat.emissiveIntensity = isActive ? 0.5 : 0.44;
        entry.innerMat.emissiveIntensity = isActive ? 0.38 : 0.34;
        entry.drumMat.emissiveIntensity = isActive ? 0.44 : 0.38;
        entry.trimMat.emissiveIntensity = isActive ? 0.42 : 0.32;
      } else if (hasSelection) {
        entry.outerMat.emissiveIntensity = 0.12;
        entry.innerMat.emissiveIntensity = 0.08;
        entry.drumMat.emissiveIntensity = 0.1;
        entry.trimMat.emissiveIntensity = 0.02;
      } else {
        entry.outerMat.emissiveIntensity = 0.24;
        entry.innerMat.emissiveIntensity = 0.16;
        entry.drumMat.emissiveIntensity = 0.2;
        entry.trimMat.emissiveIntensity = 0.06;
      }
    });
    return stillMoving;
  }

  function dispose() {
    isDisposed = true;
    disposables.geometries.forEach((g) => g.dispose());
    disposables.materials.forEach((m) => m.dispose());
    disposables.textures.forEach((t) => t.dispose());
  }

  return {
    root,
    orbitGroup,
    ringEntries,
    interactiveMeshes,
    setVisualState,
    dispose,
    count,
    stepAngle,
    orbitRadius,
  };
}
