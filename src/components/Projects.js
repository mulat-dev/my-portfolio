import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaExpandAlt,
  FaTimes,
} from 'react-icons/fa';
import sheqleeImg from '../assets/images/project_sheqlee_workspace_1797962346796.jpg';
import maamImg from '../assets/images/project_maam_anbessa_food_1797962346694.jpg';
import zemaImg from '../assets/images/project_zemaconnect_music_1797962348862.jpg';
import phylariImg from '../Assets/phylari-scent.png';
import '../Styles/Projects.css';

const PROJECTS = [
  {
    id: 'phylari',
    index: '01',
    title: 'Phylari Scent',
    category: 'E-commerce',
    year: '2025',
    summary:
      'A curated multi-brand perfume e-commerce storefront developed as part of the Arrowstack Virtual Internship Program.',
    details:
      'Designed around editorial fragrance photography, responsive catalog filtering, product storytelling, and a streamlined mobile checkout journey.',
    tech: ['E-commerce', 'Responsive Design', 'Frontend UI'],
    image: phylariImg,
    link: 'https://phylari-scent-ecommerce.vercel.app/',
    status: 'Live',
  },
  {
    id: 'sheqlee',
    index: '02',
    title: 'Sheqlee',
    category: 'Web Apps',
    year: '2024',
    summary:
      'A freelancer and client-based platform connecting digital professionals with growing businesses.',
    details:
      'Built modular React views, role-based dashboards, and streamlined project matching workflows backed by Node.js and MongoDB.',
    tech: ['React', 'Node.js', 'MongoDB'],
    image: sheqleeImg,
    link: null,
    status: 'In Development',
  },
  {
    id: 'maam-anbessa',
    index: '03',
    title: 'ምዓም አንበሳ Restaurant',
    category: 'E-commerce',
    year: '2024',
    summary:
      'A restaurant showcase and food delivery website featuring an interactive online ordering system.',
    details:
      'Crafted warm visual menu cards, fast dish browsing, and an accessible ordering flow optimized for both desktop and mobile diners.',
    tech: ['HTML5', 'CSS3', 'JavaScript'],
    image: maamImg,
    link: null,
    status: 'In Development',
  },
  {
    id: 'zemaconnect',
    index: '04',
    title: 'ZemaConnect',
    category: 'Community',
    year: '2025',
    summary:
      'A collaborative platform built for emerging musicians to share stems, demos, and connect across scenes.',
    details:
      'Combines clean track discovery feeds, Firebase-backed user profiles, and lightweight community collaboration flows.',
    tech: ['React', 'Firebase', 'Tailwind CSS'],
    image: zemaImg,
    link: null,
    status: 'In Development',
  },
];

const FILTERS = ['All', 'E-commerce', 'Web Apps', 'Community'];

function getRadiusForWidth(w) {
  if (w < 540) return 215;
  if (w < 860) return 310;
  if (w < 1160) return 380;
  return 420;
}

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [selected, setSelected] = useState(null);
  const [radius, setRadius] = useState(() =>
    typeof window === 'undefined' ? 420 : getRadiusForWidth(window.innerWidth)
  );
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({ active: false, startX: 0, startRot: 0, moved: false });
  const stageRef = useRef(null);

  const visibleProjects = useMemo(
    () =>
      activeFilter === 'All'
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeFilter),
    [activeFilter]
  );

  const count = visibleProjects.length;
  const stepDeg = count > 1 ? 360 / count : 0;

  useEffect(() => {
    const onResize = () => setRadius(getRadiusForWidth(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Reset ring angle smoothly when category filter changes
  const handleFilterChange = (category) => {
    setActiveFilter(category);
    setActiveIndex(0);
    setRotationDeg(0);
  };

  // Rotate shortest-path angle to bring targetIndex to the front (0 deg)
  const goToIndex = useCallback(
    (targetIdx) => {
      if (count <= 1) {
        setActiveIndex(0);
        setRotationDeg(0);
        return;
      }
      const wrapped = ((targetIdx % count) + count) % count;
      const desiredMod = -wrapped * stepDeg;
      setRotationDeg((prev) => {
        const diff = ((desiredMod - prev + 540) % 360) - 180;
        return prev + diff;
      });
      setActiveIndex(wrapped);
    },
    [count, stepDeg]
  );

  const handleStep = useCallback(
    (dir) => {
      goToIndex(activeIndex + dir);
    },
    [activeIndex, goToIndex]
  );

  // Pointer drag rotation on the 3D stage
  const handlePointerDown = (e) => {
    if (count <= 1 || e.target.closest('a, button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startRot: rotationDeg,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    setRotationDeg(dragRef.current.startRot + dx * 0.28);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);

    if (dragRef.current.moved && count > 1) {
      const snappedIdx = Math.round(-rotationDeg / stepDeg);
      goToIndex(snappedIdx);
    }
  };

  // Clicking a card: spin to it if side/back; open preview if already front
  const handleCardClick = (idx, project) => {
    if (dragRef.current.moved) return;
    if (idx !== activeIndex) {
      goToIndex(idx);
      return;
    }
    setSelected(project);
  };

  // Keyboard navigation for carousel & Escape for lightbox
  useEffect(() => {
    const onKeyDown = (e) => {
      if (selected) {
        if (e.key === 'Escape') setSelected(null);
        return;
      }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (inView) {
          if (e.key === 'ArrowRight') handleStep(1);
          if (e.key === 'ArrowLeft') handleStep(-1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, handleStep]);

  useEffect(() => {
    if (!selected) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  const activeProject = visibleProjects[activeIndex] || visibleProjects[0];

  return (
    <section id="projects" className="section-shell projects-section">
      <div className="section-inner">
        <div className="projects-top">
          <div className="section-head projects-head">
            <span className="section-kicker">02. Selected Work</span>
            <h2 className="section-title">Featured Projects</h2>
            <p className="section-lead">
              Click any orbiting card or drag to rotate the 3D carousel straight to the project you want to inspect.
            </p>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter projects by category">
            {FILTERS.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeFilter === category}
                className={`filter-tab ${activeFilter === category ? 'active' : ''}`}
                onClick={() => handleFilterChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Circular Carousel Stage */}
        <div
          ref={stageRef}
          className={`carousel3d-viewport ${isDragging ? 'dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="carousel3d-floor-ring" aria-hidden="true" />

          <div className="carousel3d-perspective">
            <div
              className="carousel3d-ring"
              style={{
                transform: `translateZ(${count > 1 ? -radius * 0.65 : 0}px) rotateX(-4deg) rotateY(${rotationDeg}deg)`,
                transition: isDragging ? 'none' : 'transform 680ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {visibleProjects.map((project, idx) => {
                const angle = idx * stepDeg;
                const isActive = idx === activeIndex;
                const rad = ((angle + rotationDeg) * Math.PI) / 180;
                const facing = Math.cos(rad); // 1 = front, -1 = back
                const opacity = count === 1 ? 1 : Math.max(0.32, 0.45 + facing * 0.55);

                return (
                  <div
                    key={project.id}
                    className={`carousel3d-slot ${isActive ? 'is-active' : ''}`}
                    style={{
                      transform:
                        count > 1
                          ? `rotateY(${angle}deg) translateZ(${radius}px)`
                          : 'translateZ(0px)',
                      opacity,
                      zIndex: Math.round((facing + 1) * 10),
                    }}
                  >
                    <article
                      className="carousel3d-card"
                      onClick={() => handleCardClick(idx, project)}
                      role="button"
                      tabIndex={0}
                      aria-label={
                        isActive
                          ? `Open ${project.title} details`
                          : `Rotate carousel to ${project.title}`
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCardClick(idx, project);
                        }
                      }}
                    >
                      <div className="carousel3d-media">
                        <img
                          src={project.image}
                          alt={project.title}
                          draggable="false"
                          referrerPolicy="no-referrer"
                        />
                        <div className="carousel3d-media-scrim" aria-hidden="true" />
                        {isActive && (
                          <span className="carousel3d-inspect-icon" aria-hidden="true">
                            <FaExpandAlt />
                          </span>
                        )}
                      </div>

                      <div className="carousel3d-body">
                        <div className="project-meta-row tabular">
                          <span>{project.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.status}</span>
                        </div>
                        <h3 className="carousel3d-title">{project.title}</h3>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                className="carousel3d-arrow prev"
                onClick={() => handleStep(-1)}
                aria-label="Previous project"
              >
                <FaChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className="carousel3d-arrow next"
                onClick={() => handleStep(1)}
                aria-label="Next project"
              >
                <FaChevronRight aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Active Project Readout + Direct Selector Track */}
        {activeProject && (
          <div className="carousel3d-spotlight">
            <div className="spotlight-info">
              <div className="project-meta-row tabular">
                <span>{activeProject.index}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.year}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProject.status}</span>
              </div>
              <h3 className="spotlight-title">{activeProject.title}</h3>
              <p className="spotlight-desc">{activeProject.summary}</p>
              <p className="spotlight-tech">
                {activeProject.tech.map((t, idx) => (
                  <React.Fragment key={t}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{t}</span>
                  </React.Fragment>
                ))}
              </p>
            </div>

            <div className="spotlight-actions">
              {activeProject.link ? (
                <a
                  href={activeProject.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>Visit Live Site</span>
                  <FaExternalLinkAlt aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setSelected(activeProject)}
                >
                  <span>View Details</span>
                  <FaExpandAlt aria-hidden="true" />
                </button>
              )}
              {activeProject.link && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelected(activeProject)}
                >
                  Case Notes
                </button>
              )}
            </div>
          </div>
        )}

        {count > 1 && (
          <div className="carousel3d-index-bar" role="tablist" aria-label="Jump to project">
            {visibleProjects.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`carousel3d-index-btn tabular ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => goToIndex(idx)}
              >
                <span className="idx-num">{project.index}</span>
                <span className="idx-name">{project.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {selected && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={() => setSelected(null)}
        >
          <div className="lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setSelected(null)}
              aria-label="Close project preview"
            >
              <FaTimes aria-hidden="true" />
            </button>

            <div className="lightbox-media">
              <img src={selected.image} alt={selected.title} referrerPolicy="no-referrer" />
            </div>

            <div className="lightbox-content">
              <div className="project-meta-row tabular">
                <span>{selected.index}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.year}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.status}</span>
              </div>

              <h3 id="lightbox-title" className="lightbox-title">
                {selected.title}
              </h3>

              <p className="lightbox-summary">{selected.summary}</p>
              <p className="lightbox-detail">{selected.details}</p>

              <div className="lightbox-tech">
                {selected.tech.map((t, idx) => (
                  <React.Fragment key={t}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{t}</span>
                  </React.Fragment>
                ))}
              </div>

              <div className="lightbox-actions">
                {selected.link ? (
                  <a
                    href={selected.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <span>Open Live Project</span>
                    <FaExternalLinkAlt aria-hidden="true" />
                  </a>
                ) : (
                  <span className="lightbox-note">
                    Currently in development — reach out via the contact form for a live walkthrough.
                  </span>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelected(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Projects;
