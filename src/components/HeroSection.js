import React from 'react';
import { FaArrowRight } from 'react-icons/fa';
import TiltFrame3D from './TiltFrame3D';
import '../Styles/Hero.css';

const PORTRAIT_URL = `${process.env.PUBLIC_URL || ''}/assets/aistudio/photo_2026-12-15_12-07-25_3a49dda2.jpg`;

const HeroSection = () => {
  return (
    <section id="home" className="hero-section">
      <div className="hero-inner">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-disciplines">
              <span>Software Developer</span>
              <span aria-hidden="true">·</span>
              <span>Telegram App Developer</span>
              <span aria-hidden="true">·</span>
              <span>Data Analyst</span>
              <span aria-hidden="true">·</span>
              <span>Virtual Assistance</span>
            </p>

            <h1 className="hero-headline">
              Crafting interactive software with <span className="hero-accent">cinematic depth</span>.
            </h1>

            <p className="hero-lead">
              I'm Mulat Tesfay, based in Addis Ababa. I build clean, expressive applications, Telegram mini apps, and data-driven experiences with motion at the core.
            </p>

            <div className="hero-actions">
              <a href="#projects" className="btn-primary">
                <span>View Selected Work</span>
                <FaArrowRight aria-hidden="true" />
              </a>
              <a href="#contact" className="btn-secondary">
                Contact Me
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <TiltFrame3D className="portrait-stage" maxTilt={10}>
              <div className="portrait-layer-deep" aria-hidden="true" />
              <div className="portrait-backplate" aria-hidden="true" />
              <div className="portrait-card">
                <img
                  src={PORTRAIT_URL}
                  alt="Mulat Tesfay portrait"
                  className="portrait-img"
                  referrerPolicy="no-referrer"
                />
                <div className="portrait-scrim" aria-hidden="true" />
                <div className="portrait-reticle" aria-hidden="true">
                  <span className="reticle-corner tl" />
                  <span className="reticle-corner tr" />
                  <span className="reticle-corner bl" />
                  <span className="reticle-corner br" />
                </div>
                <div className="portrait-caption">
                  <span className="portrait-name">Mulat Tesfay</span>
                  <span className="portrait-loc">Addis Ababa, Ethiopia</span>
                </div>
              </div>
            </TiltFrame3D>
          </div>
        </div>

        <div className="hero-strip" aria-label="Portfolio overview">
          <div className="hero-metric">
            <span className="hero-metric-val tabular">5+ yrs</span>
            <span className="hero-metric-label">Software &amp; Creative Experience</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">Frontend &amp; 3D</span>
            <span className="hero-metric-label">React, Next.js &amp; Three.js</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">Telegram Apps</span>
            <span className="hero-metric-label">Mini Apps &amp; Automation</span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-val">Available</span>
            <span className="hero-metric-label">Freelance &amp; Product Teams</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
