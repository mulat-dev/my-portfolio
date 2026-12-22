import React from 'react';
import TiltFrame3D from './TiltFrame3D';
import '../Styles/Skills.css';

const CORE_SKILLS = [
  { name: 'JavaScript / TypeScript', level: 0.95, pct: '95%' },
  { name: 'React & Ecosystem', level: 0.9, pct: '90%' },
  { name: 'HTML5 & CSS3', level: 0.95, pct: '95%' },
  { name: 'Next.js', level: 0.85, pct: '85%' },
  { name: 'Tailwind / Bootstrap', level: 0.9, pct: '90%' },
];

const TOOL_GROUPS = [
  {
    label: 'Frontend & Motion',
    items: ['React', 'Next.js', 'TypeScript', 'Three.js', 'Tailwind CSS', 'HTML5', 'CSS3'],
  },
  {
    label: 'Backend, Apps & Data',
    items: ['Node.js', 'MongoDB', 'Firebase', 'GraphQL', 'Redux', 'Telegram Apps'],
  },
  {
    label: 'Software & Craft',
    items: ['Software Architecture', 'Git', 'Webpack', 'Jest', 'Figma', 'Data Analysis'],
  },
];

const Skills = () => {
  return (
    <section id="skills" className="section-shell skills-section">
      <div className="section-inner">
        <div className="section-head">
          <span className="section-kicker">03. Technical Stack</span>
          <h2 className="section-title">Tools &amp; Craft</h2>
          <p className="section-lead">
            Modern frontend architecture, interactive 3D graphics, and practical backend tooling used to ship dependable products.
          </p>
        </div>

        <div className="skills-layout">
          <TiltFrame3D className="skills-panel-wrap" maxTilt={5}>
            <div className="skills-panel">
              <h3>Core Proficiency</h3>
              <div className="meter-list">
                {CORE_SKILLS.map((skill) => (
                  <div key={skill.name} className="meter-item">
                    <div className="meter-head">
                      <span className="meter-name">{skill.name}</span>
                      <span className="meter-pct tabular">{skill.pct}</span>
                    </div>
                    <div className="meter-track" aria-hidden="true">
                      <div
                        className="meter-fill"
                        style={{ transform: `scaleX(${skill.level})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TiltFrame3D>

          <TiltFrame3D className="skills-panel-wrap" maxTilt={5}>
            <div className="skills-panel">
              <h3>Stack Index</h3>
              <div className="tool-groups">
                {TOOL_GROUPS.map((group) => (
                  <div key={group.label} className="tool-group">
                    <h4>{group.label}</h4>
                    <p className="tool-inline-list">
                      {group.items.map((item, idx) => (
                        <React.Fragment key={item}>
                          {idx > 0 && <span className="tool-sep" aria-hidden="true">·</span>}
                          <span>{item}</span>
                        </React.Fragment>
                      ))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </TiltFrame3D>
        </div>
      </div>
    </section>
  );
};

export default Skills;
