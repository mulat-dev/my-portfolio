import React, { useCallback, useEffect, useRef, useState } from 'react';
import AnimaticStage3D from './components/AnimaticStage3D';
import AnimaticDock from './components/AnimaticDock';
import KineticMarquee from './components/KineticMarquee';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/footer';
import ScrollToTopButton from './components/ScrollToTopButton';

function App() {
  const [dockOpen, setDockOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const [isPlaying, setIsPlaying] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth > 768 && !window.matchMedia('(pointer: coarse)').matches
      : true
  );
  const [explode, setExplode] = useState(0);
  const [finish, setFinish] = useState('gold');
  const [activeBeatIndex, setActiveBeatIndex] = useState(0);
  const spotlightRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!spotlightRef.current) return;
      spotlightRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const handleToggleDock = useCallback(() => {
    setDockOpen((prev) => !prev);
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleSelectBeat = useCallback((idx, sectionId) => {
    setActiveBeatIndex(idx);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="app-shell">
      <AnimaticStage3D
        isPlaying={isPlaying}
        explode={explode}
        finish={finish}
        activeBeatIndex={activeBeatIndex}
        onScrollBeatChange={setActiveBeatIndex}
      />

      <div ref={spotlightRef} className="cursor-spotlight" aria-hidden="true" />

      <Header />

      <main className="app-foreground">
        <HeroSection />
        <KineticMarquee />
        <About />
        <Projects />
        <KineticMarquee
          reverse
          items={[
            'React & Next.js',
            'Three.js 3D',
            'Telegram Mini Apps',
            'Node.js & MongoDB',
            'Data Analysis',
            'Interactive Motion',
          ]}
        />
        <Skills />
        <Contact />
        <Footer />
      </main>

      <ScrollToTopButton />

      <AnimaticDock
        isOpen={dockOpen}
        onToggleOpen={handleToggleDock}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        explode={explode}
        onExplodeChange={setExplode}
        finish={finish}
        onFinishChange={setFinish}
        activeBeatIndex={activeBeatIndex}
        onSelectBeat={handleSelectBeat}
      />
    </div>
  );
}

export default App;
