import React from 'react';
import { FaCode, FaMobileAlt, FaPaintBrush, FaTachometerAlt } from 'react-icons/fa';
import TiltFrame3D from './TiltFrame3D';
import '../Styles/About.css';

const CAPABILITIES = [
  {
    icon: FaCode,
    title: 'Clean Code',
    detail: 'Maintainable & scalable architecture',
  },
  {
    icon: FaMobileAlt,
    title: 'Responsive',
    detail: 'Fluid layouts across every screen',
  },
  {
    icon: FaPaintBrush,
    title: 'UI / UX Design',
    detail: 'Clear hierarchy & spatial craft',
  },
  {
    icon: FaTachometerAlt,
    title: 'Performance',
    detail: 'Fast load & smooth 60fps motion',
  },
];

const About = () => {
  return (
    <section id="about" className="section-shell about-section">
      <div className="section-inner">
        <div className="section-head">
          <span className="section-kicker">01. About</span>
          <h2 className="section-title">Engineering with rhythm and clarity.</h2>
        </div>

        <div className="about-layout">
          <TiltFrame3D className="code-panel-wrap" maxTilt={6}>
            <div className="code-panel">
              <div className="code-panel-head">
                <span className="code-filename">developer.js</span>
                <span className="code-meta">Addis Ababa · ET</span>
              </div>
              <pre className="code-body">
                <code>
                  <span className="tok-kw">const</span> <span className="tok-name">developer</span> = {'{\n'}
                  {'  '}<span className="tok-prop">name</span>: <span className="tok-str">'Mulat Tesfay'</span>,{'\n'}
                  {'  '}<span className="tok-prop">roles</span>: [<span className="tok-str">'Software Developer'</span>,{'\n'}
                  {'          '}<span className="tok-str">'Telegram App Developer'</span>,{'\n'}
                  {'          '}<span className="tok-str">'Data Analyst'</span>, <span className="tok-str">'Virtual Assistance'</span>],{'\n'}
                  {'  '}<span className="tok-prop">location</span>: <span className="tok-str">'Addis Ababa, Ethiopia'</span>,{'\n'}
                  {'  '}<span className="tok-prop">experience</span>: <span className="tok-num">5</span>,{'\n'}
                  {'  '}<span className="tok-prop">stack</span>: [<span className="tok-str">'React'</span>, <span className="tok-str">'Next.js'</span>, <span className="tok-str">'Three.js'</span>, <span className="tok-str">'Node.js'</span>],{'\n'}
                  {'  '}<span className="tok-prop">focus</span>: <span className="tok-str">'Building memorable digital UIs'</span>{'\n'}
                  {'}'};
                </code>
              </pre>
            </div>
          </TiltFrame3D>

          <div className="about-story">
            <h3>Turning ideas into responsive, lasting products.</h3>
            <p>
              I'm Mulat Tesfay, based in Addis Ababa, with over five years of creative technical work across web applications, Telegram apps, and data analysis.
            </p>
            <p>
              My approach blends clean engineering with visual direction — bringing together interface design, analytical clarity, and reliable virtual assistance so every project runs smoothly end to end.
            </p>

            <div className="capabilities-grid">
              {CAPABILITIES.map(({ icon: Icon, title, detail }) => (
                <div key={title} className="capability-item">
                  <div className="capability-icon" aria-hidden="true">
                    <Icon />
                  </div>
                  <div>
                    <h4>{title}</h4>
                    <p>{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
