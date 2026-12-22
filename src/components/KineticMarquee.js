import React from 'react';
import '../Styles/KineticMarquee.css';

const DEFAULT_ITEMS = [
  'Software Developer',
  'Telegram App Developer',
  'AI Enthusiast',
  'Data Analyst',
  'Virtual Assistance',
  'Interactive 3D',
];

const KineticMarquee = ({ items = DEFAULT_ITEMS, reverse = false }) => {
  const repeated = [...items, ...items, ...items];

  return (
    <div className={`kinetic-marquee ${reverse ? 'reverse' : ''}`} aria-hidden="true">
      <div className="kinetic-marquee-track">
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="kinetic-marquee-item">
            <span className="kinetic-marquee-text">{label}</span>
            <span className="kinetic-marquee-sep">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default KineticMarquee;
