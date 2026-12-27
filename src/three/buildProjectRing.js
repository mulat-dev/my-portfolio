import * as THREE from 'three';

function makeProjectSheetCanvas(project, imageEl, size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep obsidian editorial card surface
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#131d30');
  bgGrad.addColorStop(1, '#0b1220');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  const pad = Math.round(size * 0.055);
  const innerW = size - pad * 2;
  const mediaTop = pad;
  const mediaH = Math.round(size * 0.62);

  // Subtle dark media stage so 100% of every image fits with zero cropping
  ctx.fillStyle = '#080e1a';
  ctx.fillRect(pad, mediaTop, innerW, mediaH);

  if (imageEl) {
    const imgRatio = imageEl.width / Math.max(1, imageEl.height);
    const boxRatio = innerW / mediaH;
    let drawW = innerW;
    let drawH = mediaH;
    let offsetX = pad;
    let offsetY = mediaTop;
    if (imgRatio > boxRatio) {
      drawH = innerW / imgRatio;
      offsetY = mediaTop + (mediaH - drawH) / 2;
    } else {
      drawW = mediaH * imgRatio;
      offsetX = pad + (innerW - drawW) / 2;
    }
    ctx.drawImage(imageEl, offsetX, offsetY, drawW, drawH);
  } else {
    const fallback = ctx.createLinearGradient(pad, mediaTop, pad + innerW, mediaTop + mediaH);
    fallback.addColorStop(0, '#2c241d');
    fallback.addColorStop(1, '#101218');
    ctx.fillStyle = fallback;
    ctx.fillRect(pad, mediaTop, innerW, mediaH);
  }

  // Hairline amber border around the artwork pane
  ctx.strokeStyle = 'rgba(240, 180, 76, 0.36)';
  ctx.lineWidth = Math.max(2, Math.round(size * 0.003));
  ctx.strokeRect(pad, mediaTop, innerW, mediaH);

  // Lower typography block
  const textTop = mediaTop + mediaH + Math.round(size * 0.068);
  const metaSize = Math.max(20, Math.round(size * 0.036));
  const titleSize = Math.max(36, Math.round(size * 0.072));
  const subSize = Math.max(18, Math.round(size * 0.032));

  ctx.fillStyle = '#f0b44c';
  ctx.font = `600 ${metaSize}px monospace`;
  ctx.fillText(
    `${project.index} · ${(project.status || 'PROJECT').toUpperCase()}`,
    pad,
    textTop
  );

  // Clean single-line title (truncate gently only if unusually long)
  const displayTitle = project.title.length > 22 ? `${project.title.slice(0, 21)}…` : project.title;
  ctx.fillStyle = '#f3f5fa';
  ctx.font = `700 ${titleSize}px sans-serif`;
  ctx.fillText(displayTitle, pad, textTop + Math.round(size * 0.09));

  // Category & year footer line
  ctx.fillStyle = '#9aa9c4';
  ctx.font = `500 ${subSize}px sans-serif`;
  const footerLine = [project.category, project.year].filter(Boolean).join(' · ');
  ctx.fillText(footerLine, pad, size - pad - Math.round(size * 0.015));

  // Bottom gold accent rule
  ctx.fillStyle = 'rgba(240, 180, 76, 0.72)';
  ctx.fillRect(pad, size - Math.round(pad * 0.45), innerW, Math.max(3, Math.round(size * 0.005)));

  // Outer card hairline
  ctx.strokeStyle = 'rgba(240, 180, 76, 0.25)';
  ctx.lineWidth = Math.max(2, Math.round(size * 0.004));
  ctx.strokeRect(
    Math.round(size * 0.012),
    Math.round(size * 0.012),
    size - Math.round(size * 0.024),
    size - Math.round(size * 0.024)
  );

  return canvas;
}

function createRoundedSquareShape(half, r) {
  const s = new THREE.Shape();
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);
  return s;
}

function createRoundedSquareHole(half, r) {
  const p = new THREE.Path();
  p.moveTo(-half + r, -half);
  p.quadraticCurveTo(-half, -half, -half, -half + r);
  p.lineTo(-half, half - r);
  p.quadraticCurveTo(-half, half, -half + r, half);
  p.lineTo(half - r, half);
  p.quadraticCurveTo(half, half, half, half - r);
  p.lineTo(half, -half + r);
  p.quadraticCurveTo(half, -half, half - r, -half);
  p.lineTo(-half + r, -half);
  return p;
}

function createSheetTrimGeo(outerHalf, innerHalf, thickness, outerR, innerR) {
  const shape = createRoundedSquareShape(outerHalf, outerR);
  shape.holes.push(createRoundedSquareHole(innerHalf, innerR));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 6,
  });
  geo.center();
  return geo;
}

function makeReflectionFadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  // Canvas y=0 (v=1, top of sheet) becomes the FAR bottom of the inverted mirror -> fade to 0
  // Canvas y=128 (v=0, bottom of sheet) sits RIGHT against the glossy track -> crisp reflection
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#000000');
  grad.addColorStop(0.28, '#181818');
  grad.addColorStop(0.7, '#4f4f4f');
  grad.addColorStop(1, '#888888');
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

  // Solid thin architectural square sheet proportions
  const side = 3.35;
  const half = side / 2;
  const thickness = 0.16;
  const halfT = thickness / 2;
  const bevel = 0.036;
  const cornerR = 0.12;
  const shapeHalf = half - bevel;

  const sheetShape = createRoundedSquareShape(shapeHalf, cornerR);
  const slabGeo = trackGeo(
    new THREE.ExtrudeGeometry(sheetShape, {
      depth: thickness - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 6,
    })
  );
  slabGeo.center();

  // Machined gold perimeter bezel frame inlaid cleanly around front & back faces
  const trimGeo = trackGeo(
    createSheetTrimGeo(half + 0.015, shapeHalf - 0.04, 0.038, cornerR + 0.02, cornerR * 0.72)
  );

  // Flat square display plates (front +Z and back -Z)
  const artSize = (shapeHalf - 0.075) * 2;
  const faceGeo = trackGeo(new THREE.PlaneGeometry(artSize, artSize));
  const faceOffsetZ = halfT + 0.012;

  // Solid invisible hit proxy matching the sheet footprint for smooth raycasting
  const hitProxyGeo = trackGeo(new THREE.BoxGeometry(side + 0.16, side + 0.16, thickness + 0.18));
  const hitProxyMat = trackMat(
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    })
  );

  const texSize = isLowPower ? 512 : 1024;

  const goldTrimMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xe5a93c,
    metalness: 0.92,
    roughness: 0.22,
  }));

  const count = Math.max(1, projects.length);
  const orbitRadius = count === 1 ? 0 : count === 2 ? 3.4 : count <= 4 ? 4.45 : count === 5 ? 5.2 : 6.0;
  const stepAngle = (Math.PI * 2) / count;
  const trackY = -half - 0.2;
  const reflectionFadeTex = trackTex(makeReflectionFadeTexture());

  // Saturn planetary orbital track resting cleanly underneath the square sheets
  if (count > 1) {
    const bandGeo = trackGeo(new THREE.RingGeometry(orbitRadius - 0.78, orbitRadius + 0.78, 96));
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

    const innerWireGeo = trackGeo(new THREE.TorusGeometry(orbitRadius - 0.79, 0.014, 8, 96));
    const outerWireGeo = trackGeo(new THREE.TorusGeometry(orbitRadius + 0.79, 0.018, 8, 96));
    [innerWireGeo, outerWireGeo].forEach((geo) => {
      const wire = new THREE.Mesh(geo, goldTrimMat);
      wire.rotation.x = Math.PI / 2;
      wire.position.y = trackY;
      orbitGroup.add(wire);
    });

    const haloGeo = trackGeo(new THREE.TorusGeometry(orbitRadius + 1.38, 0.012, 8, 96));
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

    const slotGroup = new THREE.Group();
    slotGroup.position.set(
      Math.sin(orbitAngle) * orbitRadius,
      0,
      Math.cos(orbitAngle) * orbitRadius
    );
    slotGroup.rotation.y = orbitAngle;
    orbitGroup.add(slotGroup);

    const spinnerGroup = new THREE.Group();
    spinnerGroup.rotation.x = 0;
    slotGroup.add(spinnerGroup);

    const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
    hitProxy.userData = { projectIndex: idx, projectId: project.id };
    spinnerGroup.add(hitProxy);
    interactiveMeshes.push(hitProxy);

    // Solid dark bronze-obsidian metallic backing slab
    const slabMat = trackMat(
      isLowPower
        ? new THREE.MeshStandardMaterial({
            color: 0x4b2e1b,
            metalness: 0.62,
            roughness: 0.34,
            emissive: 0x2e1a0c,
            emissiveIntensity: 0.22,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0x4b2e1b,
            metalness: 0.64,
            roughness: 0.32,
            clearcoat: 0.5,
            clearcoatRoughness: 0.22,
            emissive: 0x2e1a0c,
            emissiveIntensity: 0.22,
          })
    );
    const slabMesh = new THREE.Mesh(slabGeo, slabMat);
    slabMesh.castShadow = !isLowPower;
    slabMesh.receiveShadow = !isLowPower;
    spinnerGroup.add(slabMesh);

    // Front & back gold perimeter bezels
    const trimMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      metalness: 0.92,
      roughness: 0.2,
      emissive: 0xe5a93c,
      emissiveIntensity: 0.06,
    }));
    [halfT - 0.01, -(halfT - 0.01)].forEach((zPos) => {
      const bezelMesh = new THREE.Mesh(trimGeo, trimMat);
      bezelMesh.position.z = zPos;
      spinnerGroup.add(bezelMesh);
    });

    // Crisp square sheet artwork texture shared on front & back faces
    const sheetCanvas = makeProjectSheetCanvas(project, null, texSize);
    const sheetTex = trackTex(new THREE.CanvasTexture(sheetCanvas));
    sheetTex.colorSpace = THREE.SRGBColorSpace;
    sheetTex.anisotropy = effectiveAniso;

    const faceMat = trackMat(new THREE.MeshStandardMaterial({
      map: sheetTex,
      roughness: 0.32,
      metalness: 0.1,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: sheetTex,
      emissiveIntensity: 0.32,
      side: THREE.FrontSide,
    }));

    const frontFace = new THREE.Mesh(faceGeo, faceMat);
    frontFace.position.z = faceOffsetZ;
    spinnerGroup.add(frontFace);

    const backFace = new THREE.Mesh(faceGeo, faceMat);
    backFace.position.z = -faceOffsetZ;
    backFace.rotation.y = Math.PI;
    spinnerGroup.add(backFace);

    // Populate real project artwork into the square sheet canvas texture
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (isDisposed) return;
      const updated = makeProjectSheetCanvas(project, img, texSize);
      const ctx = sheetTex.image.getContext('2d');
      ctx.clearRect(0, 0, updated.width, updated.height);
      ctx.drawImage(updated, 0, 0);
      sheetTex.needsUpdate = true;
    };
    img.src = project.image;

    // Glossy bottom mirror slot — renders a separate project when project.mirrorProject is provided,
    // otherwise falls back to an exact inverted faded reflection of the square sheet.
    const mirrorProj = project.mirrorProject || null;
    const isMirrorCopy = !mirrorProj;
    const reflectionGroup = new THREE.Group();
    reflectionGroup.position.y = 2 * trackY;
    reflectionGroup.scale.set(1, isMirrorCopy ? -1 : 1, 1);
    slotGroup.add(reflectionGroup);

    const mirrorSide = isMirrorCopy ? THREE.BackSide : THREE.FrontSide;
    let mSheetTex = sheetTex;

    if (mirrorProj) {
      const mCanvas = makeProjectSheetCanvas(mirrorProj, null, texSize);
      mSheetTex = trackTex(new THREE.CanvasTexture(mCanvas));
      mSheetTex.colorSpace = THREE.SRGBColorSpace;
      mSheetTex.anisotropy = effectiveAniso;

      if (mirrorProj.image) {
        const mImg = new Image();
        mImg.crossOrigin = 'anonymous';
        mImg.onload = () => {
          if (isDisposed) return;
          const mUpdated = makeProjectSheetCanvas(mirrorProj, mImg, texSize);
          const mCtx = mSheetTex.image.getContext('2d');
          mCtx.clearRect(0, 0, mUpdated.width, mUpdated.height);
          mCtx.drawImage(mUpdated, 0, 0);
          mSheetTex.needsUpdate = true;
        };
        mImg.src = mirrorProj.image;
      }
    }

    const mirrorSlabMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0x4b2e1b,
      metalness: 0.48,
      roughness: 0.42,
      emissive: 0x2e1a0c,
      emissiveIntensity: isMirrorCopy ? 0.14 : 0.22,
      transparent: true,
      opacity: isMirrorCopy ? 0.2 : 0.9,
      depthWrite: !isMirrorCopy,
      side: mirrorSide,
    }));
    const mirrorSlab = new THREE.Mesh(slabGeo, mirrorSlabMat);
    mirrorSlab.renderOrder = 1;
    reflectionGroup.add(mirrorSlab);

    const mirrorTrimMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      metalness: 0.85,
      roughness: 0.26,
      emissive: 0xe5a93c,
      emissiveIntensity: isMirrorCopy ? 0.16 : 0.1,
      transparent: true,
      opacity: isMirrorCopy ? 0.36 : 0.95,
      depthWrite: !isMirrorCopy,
      side: mirrorSide,
    }));
    [halfT - 0.01, -(halfT - 0.01)].forEach((zPos) => {
      const mBezel = new THREE.Mesh(trimGeo, mirrorTrimMat);
      mBezel.position.z = zPos;
      mBezel.renderOrder = 2;
      reflectionGroup.add(mBezel);
    });

    const mirrorFaceMat = trackMat(new THREE.MeshStandardMaterial({
      map: mSheetTex,
      alphaMap: isMirrorCopy ? reflectionFadeTex : null,
      roughness: 0.38,
      metalness: 0.08,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: mSheetTex,
      emissiveIntensity: isMirrorCopy ? 0.2 : 0.32,
      transparent: true,
      opacity: isMirrorCopy ? 0.88 : 0.98,
      depthWrite: !isMirrorCopy,
      side: mirrorSide,
    }));

    const mFront = new THREE.Mesh(faceGeo, mirrorFaceMat);
    mFront.position.z = faceOffsetZ;
    mFront.renderOrder = 2;
    reflectionGroup.add(mFront);

    const mBack = new THREE.Mesh(faceGeo, mirrorFaceMat);
    mBack.position.z = -faceOffsetZ;
    mBack.rotation.y = Math.PI;
    mBack.renderOrder = 2;
    reflectionGroup.add(mBack);

    ringEntries.push({
      idx,
      project,
      mirrorProject: mirrorProj,
      slotGroup,
      spinnerGroup,
      reflectionGroup,
      isMirrorCopy,
      drumMat: slabMat,
      trimMat,
      outerMat: faceMat,
      innerMat: faceMat,
      curRotX: 0,
      curRotY: 0,
      targetRotX: 0,
      targetRotY: 0,
      curScale: count === 1 ? 1.15 : 1.0,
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

      entry.slotGroup.scale.setScalar(1);
      entry.slotGroup.position.y = 0;

      const targetScale =
        count === 1 ? 1.15 : isActive ? 1.09 : isHovered ? 1.05 : hasSelection ? 0.96 : 1.0;
      const targetLift = count === 1 ? 0 : isActive ? 0.38 : isHovered ? 0.22 : 0;

      const nextScale = THREE.MathUtils.damp(entry.curScale, targetScale, 7.5, delta);
      const nextLift = THREE.MathUtils.damp(entry.curLift, targetLift, 7.5, delta);
      if (Math.abs(nextScale - targetScale) > 0.001) stillMoving = true;
      if (Math.abs(nextLift - targetLift) > 0.001) stillMoving = true;

      entry.curScale = nextScale;
      entry.curLift = nextLift;

      entry.spinnerGroup.scale.setScalar(entry.curScale);
      entry.spinnerGroup.position.y = entry.curLift;

      if (isActive || isHovered || isSpinning) {
        entry.outerMat.emissiveIntensity = isActive ? 0.48 : 0.42;
        entry.drumMat.emissiveIntensity = isActive ? 0.38 : 0.32;
        entry.trimMat.emissiveIntensity = isActive ? 0.42 : 0.3;
      } else if (hasSelection) {
        entry.outerMat.emissiveIntensity = 0.14;
        entry.drumMat.emissiveIntensity = 0.08;
        entry.trimMat.emissiveIntensity = 0.02;
      } else {
        entry.outerMat.emissiveIntensity = 0.32;
        entry.drumMat.emissiveIntensity = 0.22;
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
