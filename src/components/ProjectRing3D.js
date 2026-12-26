import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildProjectRingsOrbit } from '../three/buildProjectRing';

function detectSoftwareGl() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const ProjectRing3D = ({
  projects,
  activeIndex,
  onSelectIndex,
  onOpenProject,
}) => {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const callbacksRef = useRef({ onSelectIndex, onOpenProject, activeIndex });
  useEffect(() => {
    callbacksRef.current = { onSelectIndex, onOpenProject, activeIndex };
  }, [onSelectIndex, onOpenProject, activeIndex]);

  const targetOrbitYRef = useRef(0);

  useEffect(() => {
    const count = Math.max(1, projects.length);
    const step = (Math.PI * 2) / count;
    const desired = -activeIndex * step;
    const prev = targetOrbitYRef.current;
    const diff = ((((desired - prev) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    targetOrbitYRef.current = prev + diff;
  }, [activeIndex, projects.length]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isCompactViewport = window.innerWidth <= 820 || isCoarsePointer;
    const isSoftwareGl = detectSoftwareGl();
    const disableShadows = isSoftwareGl || isCompactViewport;
    const maxPixelRatio = isSoftwareGl ? 1 : isCompactViewport ? 1.5 : 2;
    let width = Math.max(260, container.clientWidth);
    let height = Math.max(280, container.clientHeight);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isCompactViewport ? 'default' : 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.shadowMap.enabled = !disableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => setWebglFailed(false);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(22, width / height, 0.1, 120);
    const computeCamera = (w, h) => {
      const aspect = Math.max(0.5, w / Math.max(1, h));
      const count = projects.length;
      const isSingle = count === 1;
      const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));

      // Approximate horizontal half-span of the ring cluster including outer drum radius
      const clusterHalfW = isSingle
        ? 3.6
        : count === 2
          ? 6.4
          : count <= 4
            ? 7.5
            : count === 5
              ? 8.1
              : 8.4;
      // Vertical half-span covering upper ring rim down through bottom mirror reflection
      const clusterHalfH = isSingle ? 3.2 : 4.7;

      const isCompact = aspect < 1.35;
      const fillW = isCompact ? 0.92 : 0.86;
      const fillH = isCompact ? 0.84 : 0.8;

      const zForWidth = clusterHalfW / (tanHalfV * aspect * fillW);
      const zForHeight = clusterHalfH / (tanHalfV * fillH);
      const dist = Math.max(zForWidth, zForHeight);

      camera.position.set(0, dist * 0.22, dist);
      camera.lookAt(0, isSingle ? -0.45 : -0.78, 0);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    computeCamera(width, height);

    // Multi-tone atmospheric studio lighting rig matching the sapphire / teal / plum / gold theme
    const hemi = new THREE.HemisphereLight(0x8ec5ff, 0x362244, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe1b5, 2.45);
    keyLight.position.set(5, 9, 8);
    if (!disableShadows) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5ea8ff, 1.75);
    rimLight.position.set(-7, -3, -6);
    scene.add(rimLight);

    const tealFill = new THREE.DirectionalLight(0x2dd4bf, 1.15);
    tealFill.position.set(-6, 3, 5);
    scene.add(tealFill);

    const underFill = new THREE.DirectionalLight(0xf0b44c, 1.05);
    underFill.position.set(1, -8, 5);
    scene.add(underFill);

    // Build Saturn orbital path with one thick hollow 3D cylinder per project
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const orbitSystem = buildProjectRingsOrbit({
      projects,
      maxAnisotropy: maxAniso,
      isLowPower: isCompactViewport,
    });
    // Gentle classic Saturn tilt while keeping the hollow rings grounded and upright
    orbitSystem.root.rotation.z = -0.05;
    orbitSystem.root.rotation.x = 0.08;
    scene.add(orbitSystem.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & direct per-ring 360° hover/touch inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let hoverIdx = -1;
    let pointerNdcX = 0;
    let pointerNdcY = 0;
    let isPointerInside = false;

    const dragState = {
      active: false,
      mode: 'orbit', // 'ring' (spin individual project 360°) or 'orbit' (rotate Saturn path)
      targetIdx: -1,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: false,
    };

    // Remember user's custom spin angle briefly on touch devices before gently easing back
    const lastSpinTime = {};

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdcX = pointer.x;
      pointerNdcY = pointer.y;
    };

    const hitTest = () => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(orbitSystem.interactiveMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.projectIndex : -1;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    // Allow natural vertical page scrolling on mobile while keeping horizontal drag for the orbit
    dom.style.touchAction = 'pan-y';

    const onPointerEnter = () => {
      isPointerInside = true;
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      hoverIdx = -1;
      if (!dragState.active) dom.style.cursor = 'grab';
    };

    const onPointerDown = (e) => {
      updatePointer(e);
      const hitIdx = hitTest();
      dragState.active = true;
      dragState.startX = e.clientX;
      dragState.startY = e.clientY;
      dragState.lastX = e.clientX;
      dragState.lastY = e.clientY;
      dragState.moved = false;

      if (hitIdx >= 0) {
        // Touching or dragging directly on ANY project ring spins that ring freely on ALL axes!
        dragState.mode = 'ring';
        dragState.targetIdx = hitIdx;
        hoverIdx = hitIdx;
      } else {
        // Dragging empty space rotates the entire Saturn orbit path
        dragState.mode = 'orbit';
        dragState.targetIdx = -1;
      }

      dom.style.cursor = 'grabbing';
      if (dom.setPointerCapture) {
        try { dom.setPointerCapture(e.pointerId); } catch {}
      }
    };

    const onPointerMove = (e) => {
      updatePointer(e);

      if (dragState.active) {
        const dx = e.clientX - dragState.lastX;
        const dy = e.clientY - dragState.lastY;
        dragState.lastX = e.clientX;
        dragState.lastY = e.clientY;

        if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) {
          dragState.moved = true;
        }

        if (dragState.mode === 'ring' && dragState.targetIdx >= 0) {
          const entry = orbitSystem.ringEntries[dragState.targetIdx];
          if (entry) {
            entry.targetRotY += dx * 0.015;
            entry.targetRotX += dy * 0.015;
            lastSpinTime[dragState.targetIdx] = performance.now();
          }
        } else if (dragState.mode === 'orbit') {
          if (orbitSystem.count > 1) {
            targetOrbitYRef.current += dx * 0.0085;
          } else {
            const entry = orbitSystem.ringEntries[0];
            if (entry) {
              entry.targetRotY += dx * 0.014;
              entry.targetRotX += dy * 0.014;
              lastSpinTime[0] = performance.now();
            }
          }
          // Subtle vertical tilt on Saturn orbit itself so users can inspect over/under
          orbitSystem.root.rotation.x = THREE.MathUtils.clamp(
            orbitSystem.root.rotation.x + dy * 0.004,
            -0.55,
            0.68
          );
        }
        return;
      }

      if (isCoarsePointer || (e.pointerType && e.pointerType !== 'mouse')) return;
      const hitIdx = hitTest();
      hoverIdx = hitIdx;
      dom.style.cursor = hitIdx >= 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (e) => {
      if (!dragState.active) return;
      const wasMoved = dragState.moved;
      const hitIdx = dragState.targetIdx;
      const mode = dragState.mode;

      dragState.active = false;
      dragState.targetIdx = -1;
      dom.style.cursor = hoverIdx >= 0 ? 'pointer' : 'grab';

      if (dom.releasePointerCapture) {
        try { dom.releasePointerCapture(e.pointerId); } catch {}
      }

      if (!wasMoved) {
        updatePointer(e);
        const clickIdx = hitTest();
        if (clickIdx >= 0) {
          const { activeIndex: curIdx, onSelectIndex: sel, onOpenProject: open } = callbacksRef.current;
          if (clickIdx === curIdx) {
            open(projects[clickIdx]);
          } else {
            // Bring clicked ring to front and reset its angle upright
            const entry = orbitSystem.ringEntries[clickIdx];
            if (entry) {
              entry.targetRotX = 0;
              entry.targetRotY = 0;
            }
            sel(clickIdx);
          }
        }
      } else if (mode === 'orbit' && orbitSystem.count > 1) {
        // Snap Saturn orbit smoothly to whichever project is now nearest the front
        const step = orbitSystem.stepAngle;
        const snapped = Math.round(-targetOrbitYRef.current / step);
        const wrapped = ((snapped % orbitSystem.count) + orbitSystem.count) % orbitSystem.count;
        callbacksRef.current.onSelectIndex(wrapped);
      } else if (mode === 'ring' && hitIdx >= 0) {
        lastSpinTime[hitIdx] = performance.now();
      }
    };

    dom.addEventListener('pointerenter', onPointerEnter);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      const w = Math.max(260, container.clientWidth);
      const h = Math.max(280, container.clientHeight);
      if (w === width && Math.abs(h - height) < 100) return;
      width = w;
      height = h;
      computeCamera(w, h);
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let curOrbitY = targetOrbitYRef.current;

    function afterDraw(cb) {
      const gl = renderer.getContext();
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let isInView = true;
    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInView = Boolean(entry && entry.isIntersecting);
          if (isInView) clock.getDelta();
        },
        { rootMargin: '120px 0px' }
      );
      observer.observe(container);
    }

    let pageHidden = document.hidden;
    const onVisibilityChange = () => {
      pageHidden = document.hidden;
      if (!pageHidden) clock.getDelta();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    function tick() {
      if (disposed) return;
      if (pageHidden || !isInView) {
        frameId = window.setTimeout(tick, 220);
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const now = performance.now();

      curOrbitY = THREE.MathUtils.damp(curOrbitY, targetOrbitYRef.current, 5.2, delta);
      orbitSystem.orbitGroup.rotation.y = curOrbitY;

      const curActive = callbacksRef.current.activeIndex;

      // Update each individual project hollow ring independently
      orbitSystem.ringEntries.forEach((entry) => {
        const isDraggingThis = dragState.active && dragState.mode === 'ring' && dragState.targetIdx === entry.idx;
        const isHoveringThis = !dragState.active && isPointerInside && hoverIdx === entry.idx;
        const recentlySpun = lastSpinTime[entry.idx] && now - lastSpinTime[entry.idx] < 2800;

        if (isDraggingThis) {
          // Follow user's drag/touch immediately in full 360° so every side & hole can be inspected
          entry.curRotX = THREE.MathUtils.damp(entry.curRotX, entry.targetRotX, 14, delta);
          entry.curRotY = THREE.MathUtils.damp(entry.curRotY, entry.targetRotY, 14, delta);
        } else if (isHoveringThis) {
          // Hovering a project ring sweeps smoothly across top, bottom, inner & side walls!
          const autoSpin = (elapsed * 1.15) % (Math.PI * 2);
          const tiltX = 0.55 - pointerNdcY * 1.1; // lets you peek cleanly over the top rim AND underneath!
          const sweepY = autoSpin + pointerNdcX * 1.4;
          entry.targetRotX = tiltX;
          entry.targetRotY = sweepY;
          entry.curRotX = THREE.MathUtils.damp(entry.curRotX, entry.targetRotX, 4.5, delta);
          entry.curRotY = THREE.MathUtils.damp(entry.curRotY, entry.targetRotY, 4.0, delta);
        } else if (recentlySpun) {
          // Hold the user's dragged inspection angle briefly so they can study any side after letting go
          entry.curRotX = THREE.MathUtils.damp(entry.curRotX, entry.targetRotX, 6.0, delta);
          entry.curRotY = THREE.MathUtils.damp(entry.curRotY, entry.targetRotY, 6.0, delta);
        } else {
          // Completely static upright rest state until hovered, touched, or dragged
          const restX = 0;
          const restY = 0;

          // Keep angle normalized when returning from free spin to avoid dizzy unwinding
          entry.targetRotX = restX;
          entry.curRotX = THREE.MathUtils.damp(entry.curRotX, restX, 4.0, delta);
          if (Math.abs(entry.curRotX) < 0.001) entry.curRotX = 0;
          const diffY = ((((restY - entry.curRotY) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          entry.curRotY += diffY * Math.min(1, delta * 3.8);
          if (Math.abs(diffY) < 0.001) entry.curRotY = 0;
          entry.targetRotY = entry.curRotY;
        }

        entry.spinnerGroup.rotation.x = entry.curRotX;
        entry.spinnerGroup.rotation.y = entry.curRotY;
        if (entry.reflectionGroup) {
          entry.reflectionGroup.rotation.set(
            entry.isMirrorCopy ? -entry.curRotX : entry.curRotX,
            entry.curRotY,
            0
          );
        }
      });

      const spinningIdx = dragState.active && dragState.mode === 'ring' ? dragState.targetIdx : -1;
      orbitSystem.setVisualState(hoverIdx, curActive, delta, elapsed, spinningIdx);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerenter', onPointerEnter);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('webglcontextlost', handleContextLost);
      dom.removeEventListener('webglcontextrestored', handleContextRestored);
      orbitSystem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [projects]);

  if (webglFailed) {
    return (
      <div className="ring3d-fallback">
        <p>3D preview unavailable on this device. Use the project index below to open any project.</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="ring3d-mount"
      aria-label="Interactive Saturn orbit of individual hollow 3D project rings"
    />
  );
};

export default ProjectRing3D;
