import React, { useRef, useState } from 'react';

const TiltFrame3D = ({ children, className = '', maxTilt = 9, glare = true }) => {
  const ref = useRef(null);
  const [transform, setTransform] = useState('perspective(1200px) rotateX(0deg) rotateY(0deg)');
  const [sheenBg, setSheenBg] = useState('radial-gradient(circle at 50% 50%, rgba(255,255,255,0.12), transparent 60%)');

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    setTransform(`perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(4px)`);
    if (glare) {
      setSheenBg(
        `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(229, 169, 60, 0.16), rgba(255, 255, 255, 0.05) 36%, transparent 68%)`
      );
    }
  };

  const handleLeave = () => {
    setTransform('perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
  };

  return (
    <div
      ref={ref}
      className={`tilt-frame ${className}`}
      style={{ transform }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
      {glare && <div className="tilt-sheen" style={{ background: sheenBg }} aria-hidden="true" />}
    </div>
  );
};

export default TiltFrame3D;
