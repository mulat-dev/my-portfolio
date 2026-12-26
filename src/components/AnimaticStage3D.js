import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildAnimaticSculpture } from '../three/buildAnimaticSculpture';
import '../Styles/AnimaticStage.css';

// Camera storyboard keyframes (5 cinematic beats mapped to portfolio sections)
export const CAMERA_BEATS = [
  { id: 'home', label: '01 Intro', pos: [2.4, 1.15, 9.2], target: [1.3, 0.2, 0] },
  { id: 'about', label: '02 About', pos: [-4.6, 1.8, 7.6], target: [-0.6, 0.35, 0] },
  { id: 'projects', label: '03 Work', pos: [0.4, 4.4, 8.8], target: [0, 0.1, 0] },
  { id: 'skills', label: '04 Skills', pos: [5.4, 0.6, 6.9], target: [0.3, 0.25, 0] },
  { id: 'contact', label: '05 Contact', pos: [-1.2, 1.4, 10.6], target: [0, 0.15, 0] },
];

// Reusable math helpers outside the render loop (zero per-frame GC)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(1.3, 0.2, 0);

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

const AnimaticStage3D = ({ isPlaying, explode, finish, activeBeatIndex, onScrollBeatChange }) => {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isMobileDevice] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches
      : false
  );
  // On mobile, skip mounting the fullscreen background WebGL canvas until the user explicitly presses Play
  const [enableStage3D, setEnableStage3D] = useState(() => !isMobileDevice);

  useEffect(() => {
    if (isMobileDevice && isPlaying && !enableStage3D) {
      setEnableStage3D(true);
    }
  }, [isMobileDevice, isPlaying, enableStage3D]);

  // Store mutable control values in refs so React updates never tear down WebGL
  const stateRef = useRef({
    isPlaying,
    explode,
    finish,
    activeBeatIndex,
    pointerX: 0,
    pointerY: 0,
    scrollProgress: 0,
    manualBeatOverrideUntil: 0,
  });

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.explode = explode;
  }, [explode]);

  useEffect(() => {
    stateRef.current.finish = finish;
  }, [finish]);

  useEffect(() => {
    stateRef.current.activeBeatIndex = activeBeatIndex;
    stateRef.current.manualBeatOverrideUntil = performance.now() + 2400;
  }, [activeBeatIndex]);

  const onScrollBeatChangeRef = useRef(onScrollBeatChange);
  useEffect(() => {
    onScrollBeatChangeRef.current = onScrollBeatChange;
  }, [onScrollBeatChange]);

  useEffect(() => {
    if (!enableStage3D) return undefined;
    const container = mountRef.current;
    if (!container) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isCompactViewport = window.innerWidth <= 820 || isCoarsePointer;
    const isSoftwareGl = detectSoftwareGl();
    const disableShadows = isSoftwareGl || isCompactViewport;
    const maxPixelRatio = isSoftwareGl ? 1 : isCompactViewport ? 1.5 : 2;

    let lastWidth = Math.max(1, container.clientWidth || window.innerWidth);
    let lastHeight = Math.max(1, container.clientHeight || window.innerHeight);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isCompactViewport ? 'default' : 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.shadowMap.enabled = !disableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(lastWidth, lastHeight);

    container.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Scene & atmospheric sapphire-indigo horizon fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1629);
    scene.fog = new THREE.FogExp2(0x10203a, 0.036);

    // Procedural studio reflection map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Camera
    const camera = new THREE.PerspectiveCamera(
      42,
      lastWidth / lastHeight,
      0.1,
      80
    );
    camera.position.set(...CAMERA_BEATS[0].pos);
    _currentLook.set(...CAMERA_BEATS[0].target);
    camera.lookAt(_currentLook);

    // Multi-tone Atmospheric Studio Lighting Rig (sapphire / teal / plum / gold)
    const hemi = new THREE.HemisphereLight(0x8ec5ff, 0x2d1f3a, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe0ad, 2.35);
    keyLight.position.set(6, 8, 7);
    if (!disableShadows) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5ea8ff, 1.65);
    rimLight.position.set(-7, 4, -6);
    scene.add(rimLight);

    const fillPoint = new THREE.PointLight(0xf0b44c, 2.0, 18, 2);
    fillPoint.position.set(0, 0.5, 2.4);
    scene.add(fillPoint);

    const tealBounce = new THREE.PointLight(0x2dd4bf, 1.65, 20, 2);
    tealBounce.position.set(-4.5, -1.8, 3.2);
    scene.add(tealBounce);

    // Composite 3D Sculpture
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const sculpture = buildAnimaticSculpture({
      isSoftwareGl,
      isLowPower: isCompactViewport,
      maxAnisotropy: maxAniso,
    });
    scene.add(sculpture.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Event listeners
    const onResize = () => {
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      // Skip tiny height-only resizes caused by mobile browser URL bars animating
      if (w === lastWidth && Math.abs(h - lastHeight) < 140) return;
      lastWidth = w;
      lastHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      stateRef.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      stateRef.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    let lastReportedBeat = -1;
    const onScroll = () => {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = THREE.MathUtils.clamp(window.scrollY / docHeight, 0, 1);
      stateRef.current.scrollProgress = progress;

      if (performance.now() > stateRef.current.manualBeatOverrideUntil) {
        const idx = Math.min(
          CAMERA_BEATS.length - 1,
          Math.round(progress * (CAMERA_BEATS.length - 1))
        );
        if (idx !== lastReportedBeat) {
          lastReportedBeat = idx;
          if (onScrollBeatChangeRef.current) onScrollBeatChangeRef.current(idx);
        }
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Animation loop with software WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let elapsedSim = 0;
    let currentExplode = 0;
    let appliedFinish = 'gold';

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

    let pageHidden = document.hidden;
    const onVisibilityChange = () => {
      pageHidden = document.hidden;
      if (!pageHidden) clock.getDelta();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    function tick() {
      if (disposed) return;
      if (pageHidden) {
        frameId = window.setTimeout(tick, 250);
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      if (st.finish !== appliedFinish) {
        appliedFinish = st.finish;
        sculpture.applyFinish(st.finish);
        const lightTint =
          st.finish === 'silver' ? 0x8ab4f8 : st.finish === 'bronze' ? 0xd98a5f : 0xe5a93c;
        fillPoint.color.setHex(lightTint);
      }

      if (st.isPlaying && !prefersReducedMotion) {
        elapsedSim += delta;
      }

      currentExplode = THREE.MathUtils.damp(currentExplode, st.explode, 5, delta);
      sculpture.update(elapsedSim, currentExplode);

      // Compute smooth camera interpolation between scroll storyboard beats
      const maxIdx = CAMERA_BEATS.length - 1;
      const t = st.scrollProgress * maxIdx;
      const i0 = Math.floor(t);
      const i1 = Math.min(maxIdx, i0 + 1);
      const frac = t - i0;

      const b0 = CAMERA_BEATS[i0];
      const b1 = CAMERA_BEATS[i1];

      // Subtle mouse parallax offset
      const px = prefersReducedMotion || isCoarsePointer ? 0 : st.pointerX * 0.55;
      const py = prefersReducedMotion || isCoarsePointer ? 0 : -st.pointerY * 0.35;
      const isPortrait = camera.aspect < 0.9;
      const distBoost = isPortrait ? 1.28 : 1;

      _targetPos.set(
        THREE.MathUtils.lerp(b0.pos[0], b1.pos[0], frac) * (isPortrait ? 0.5 : 1) + px,
        THREE.MathUtils.lerp(b0.pos[1], b1.pos[1], frac) + py,
        THREE.MathUtils.lerp(b0.pos[2], b1.pos[2], frac) * distBoost
      );
      _targetLook.set(
        THREE.MathUtils.lerp(b0.target[0], b1.target[0], frac) * (isPortrait ? 0.25 : 1),
        THREE.MathUtils.lerp(b0.target[1], b1.target[1], frac),
        THREE.MathUtils.lerp(b0.target[2], b1.target[2], frac)
      );

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.6, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.6, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.6, delta);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 4.2, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 4.2, delta);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 4.2, delta);
      camera.lookAt(_currentLook);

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
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      sculpture.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enableStage3D]);

  return (
    <div className="animatic-stage-bg" aria-hidden="true">
      {webglFailed || !enableStage3D ? (
        <div className="animatic-stage-fallback" />
      ) : (
        <div ref={mountRef} className="animatic-stage-mount" />
      )}
      <div className="animatic-stage-vignette" />
    </div>
  );
};

export default AnimaticStage3D;
