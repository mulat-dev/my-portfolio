import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaTimes,
} from 'react-icons/fa';
import ProjectRing3D from './ProjectRing3D';
import sheqleeImg from '../assets/images/project_sheqlee_workspace_1797962346796.jpg';
import maamImg from '../assets/images/project_maam_anbessa_food_1797962346694.jpg';
import zemaImg from '../assets/images/project_zemaconnect_music_1797962348862.jpg';
import phylariImg from '../Assets/phylari-scent.png';
import gofundTigrayImg from '../assets/images/project_gofund_tigray_1798326640797.jpg';
import nexPharmaImg from '../assets/images/project_nexpharma_1798326757587.jpg';
import '../Styles/Projects.css';

const PROJECTS = [
  {
    id: 'phylari',
    index: '01',
    title: 'Phylari Scent',
    category: 'E-commerce',
    year: '2025',
    summary:
      'A curated multi-brand perfume storefront built during the Arrowstack Virtual Internship Program.',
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
      'A freelancer and client platform connecting digital professionals with growing businesses.',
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
      'A restaurant showcase and food delivery website with an interactive online ordering flow.',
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
      'A collaborative platform for emerging musicians to share stems, demos, and connect.',
    details:
      'Combines clean track discovery feeds, Firebase-backed user profiles, and lightweight community collaboration flows.',
    tech: ['React', 'Firebase', 'Tailwind CSS'],
    image: zemaImg,
    link: 'https://zema-connect.vercel.app/',
    status: 'Live',
  },
  {
    id: 'gofund-tigray',
    index: '05',
    title: 'GoFund Tigray',
    category: 'Community',
    year: '2025',
    summary:
      'A transparent community crowdfunding and relief donation platform dedicated to supporting recovery efforts in Tigray.',
    details:
      'Designed around clear campaign storytelling, real-time funding progress tracking, and accessible mobile-first contribution flows for donors worldwide.',
    tech: ['React', 'Node.js', 'Tailwind CSS'],
    image: gofundTigrayImg,
    link: 'https://go-fund-tigray-j7ln.vercel.app/',
    status: 'Live',
  },
  {
    id: 'nexpharma',
    index: '06',
    title: 'NexPharma',
    category: 'Web Apps',
    year: '2025',
    summary:
      'A modern pharmaceutical inventory, prescription tracking, and pharmacy operations platform.',
    details:
      'Built to streamline stock monitoring, batch expiration alerts, supplier coordination, and fast counter lookup for pharmacies and healthcare teams.',
    tech: ['React', 'Node.js', 'MongoDB'],
    image: nexPharmaImg,
    link: 'https://nex-pharma.vercel.app/',
    status: 'Live',
  },
];

const FILTERS = ['All', 'E-commerce', 'Web Apps', 'Community'];

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeIndex, setActiveIndex] = useState(null);
  const [selected, setSelected] = useState(null);
  const stageRef = useRef(null);

  const visibleProjects = useMemo(
    () =>
      activeFilter === 'All'
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeFilter),
    [activeFilter]
  );

  const count = visibleProjects.length;

  const handleFilterChange = (category) => {
    setActiveFilter(category);
    const nextList =
      category === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === category);
    setActiveIndex(nextList.length === 1 ? 0 : null);
  };

  const goToIndex = useCallback(
    (targetIdx) => {
      if (count <= 1) {
        setActiveIndex(0);
        return;
      }
      const wrapped = ((targetIdx % count) + count) % count;
      setActiveIndex(wrapped);
    },
    [count]
  );

  const activeProject =
    activeIndex !== null && visibleProjects[activeIndex]
      ? visibleProjects[activeIndex]
      : null;

  const handleNumberClick = useCallback(
    (idx) => {
      setActiveIndex((prev) => (prev === idx ? null : idx));
    },
    []
  );

  const handleStep = useCallback(
    (dir) => {
      if (activeIndex === null) {
        goToIndex(dir > 0 ? 0 : count - 1);
      } else {
        goToIndex(activeIndex + dir);
      }
    },
    [activeIndex, count, goToIndex]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (selected) {
        if (e.key === 'Escape') setSelected(null);
        return;
      }
      if (activeIndex !== null && e.key === 'Escape') {
        setActiveIndex(null);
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
  }, [selected, activeIndex, handleStep]);

  useEffect(() => {
    if (!selected) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  return (
    <section id="projects" className="section-shell projects-section">
      <div className="section-inner">
        <div className="projects-top">
          <div className="section-head projects-head">
            <span className="section-kicker">02. Selected Work</span>
            <h2 className="section-title">Featured Projects</h2>
            <p className="section-lead">
              Each project sits on its own square sheet along the Saturn orbit — hover or drag any sheet to inspect both sides.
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

        {/* Interactive Thick Hollow 3D Cylindrical Ring */}
        <div ref={stageRef} className="ring3d-stage">
          <ProjectRing3D
            projects={visibleProjects}
            activeIndex={activeIndex}
            onSelectIndex={goToIndex}
            onOpenProject={setSelected}
          />

          {count > 1 && (
            <>
              <button
                type="button"
                className="saturn-arrow prev"
                onClick={() => handleStep(-1)}
                aria-label="Previous project"
              >
                <FaChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className="saturn-arrow next"
                onClick={() => handleStep(1)}
                aria-label="Next project"
              >
                <FaChevronRight aria-hidden="true" />
              </button>
            </>
          )}

          {activeProject && (
            <div
              className="project-pop-overlay"
              role="region"
              aria-label={`${activeProject.title} quick preview`}
              onClick={() => setActiveIndex(null)}
            >
              <article
                key={activeProject.id}
                className="project-pop-card"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="project-pop-close"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close project card"
                >
                  <FaTimes aria-hidden="true" />
                </button>

                <div className="project-pop-media">
                  <img
                    src={activeProject.image}
                    alt={activeProject.title}
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="project-pop-body">
                  <div className="project-meta-row tabular">
                    <span>{activeProject.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.status}</span>
                  </div>

                  <h3 className="project-pop-title">{activeProject.title}</h3>
                  <p className="project-pop-summary">{activeProject.summary}</p>

                  <div className="project-pop-tech">
                    {activeProject.tech.map((t, i) => (
                      <React.Fragment key={t}>
                        {i > 0 && <span aria-hidden="true">·</span>}
                        <span>{t}</span>
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="project-pop-actions">
                    <button
                      type="button"
                      className="btn-primary project-pop-btn"
                      onClick={() => setSelected(activeProject)}
                    >
                      View Details
                    </button>
                    {activeProject.link && (
                      <a
                        href={activeProject.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary project-pop-btn"
                      >
                        <span>Live Site</span>
                        <FaExternalLinkAlt aria-hidden="true" />
                      </a>
                    )}
                    {count > 1 && (
                      <div className="project-pop-nav">
                        <button
                          type="button"
                          className="project-pop-step"
                          onClick={() => handleStep(-1)}
                          aria-label="Previous project card"
                        >
                          <FaChevronLeft aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="project-pop-step"
                          onClick={() => handleStep(1)}
                          aria-label="Next project card"
                        >
                          <FaChevronRight aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </div>
          )}
        </div>

        <p className="ring3d-hint">
          Click any number or sheet to pop up its card · Drag background to rotate orbit
        </p>

        {/* Minimal unboxed index strip */}
        {count > 1 && (
          <div className="saturn-dots" role="tablist" aria-label="Select project">
            {visibleProjects.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={idx === activeIndex ? `Close ${project.title} card` : `Open ${project.title} card`}
                className={`saturn-dot-btn tabular ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => handleNumberClick(idx)}
              >
                {project.index}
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
