import React, { useEffect } from 'react';
import { FaPause, FaPlay, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { CAMERA_BEATS } from './AnimaticStage3D';
import { FINISH_PRESETS } from '../three/buildAnimaticSculpture';
import '../Styles/AnimaticDock.css';

const AnimaticDock = ({
  isOpen,
  onToggleOpen,
  isPlaying,
  onTogglePlay,
  explode,
  onExplodeChange,
  finish,
  onFinishChange,
  activeBeatIndex,
  onSelectBeat,
}) => {
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        onToggleOpen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleOpen]);

  return (
    <div className={`animatic-dock-wrapper ${isOpen ? 'open' : 'collapsed'}`} aria-label="3D scene controls">
      <button
        type="button"
        className="animatic-dock-toggle"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
      >
        {isOpen ? <FaChevronDown aria-hidden="true" /> : <FaChevronUp aria-hidden="true" />}
        <span>{isOpen ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
      </button>

      <div className="animatic-dock-bar">
        <div className="dock-group dock-beats" role="tablist" aria-label="Camera scenes">
          {CAMERA_BEATS.map((beat, idx) => (
            <button
              key={beat.id}
              type="button"
              role="tab"
              aria-selected={activeBeatIndex === idx}
              className={`dock-beat-btn tabular ${activeBeatIndex === idx ? 'active' : ''}`}
              onClick={() => onSelectBeat(idx, beat.id)}
            >
              {beat.label}
            </button>
          ))}
        </div>

        <div className="dock-divider" aria-hidden="true" />

        <div className="dock-group dock-actions">
          <button
            type="button"
            className="dock-play-btn"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause 3D motion' : 'Play 3D motion'}
            title={isPlaying ? 'Pause 3D motion' : 'Play 3D motion'}
          >
            {isPlaying ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
          </button>

          <label className="dock-slider-label">
            <span>Explode</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={explode}
              onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
              className="dock-slider"
            />
          </label>

          <div className="dock-swatches" role="group" aria-label="Material finish">
            {Object.values(FINISH_PRESETS).map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`dock-swatch ${finish === preset.id ? 'active' : ''}`}
                style={{ backgroundColor: preset.swatch }}
                onClick={() => onFinishChange(preset.id)}
                title={preset.label}
                aria-label={`${preset.label} finish`}
                aria-pressed={finish === preset.id}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimaticDock;
