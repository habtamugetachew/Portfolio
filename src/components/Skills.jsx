import React, { useRef } from 'react';

const technicalSkills = [
  { name: 'HTML & CSS',    icon: 'fab fa-html5',        color: '#e34f26' },
  { name: 'JavaScript',   icon: 'fab fa-js',            color: '#f7df1e' },
  { name: 'React',        icon: 'fab fa-react',         color: '#61dafb' },
  { name: 'Node.js',      icon: 'fab fa-node-js',       color: '#68a063' },
  { name: 'MongoDB',      icon: 'fas fa-database',      color: '#47a248' },
  { name: 'Git & GitHub', icon: 'fab fa-github',        color: '#a78bfa' },
];

const toolSkills = [
  { name: 'Figma',           icon: 'fab fa-figma',        color: '#f24e1e' },
  { name: 'Vite',            icon: 'fas fa-bolt',          color: '#a855f7' },
  { name: 'REST APIs',       icon: 'fas fa-plug',          color: '#06b6d4' },
  { name: 'CSS3 / Tailwind', icon: 'fab fa-css3-alt',      color: '#38bdf8' },
  { name: 'Problem Solving', icon: 'fas fa-puzzle-piece',  color: '#f59e0b' },
  { name: 'UI/UX Design',    icon: 'fas fa-paint-brush',   color: '#ec4899' },
];

const techStack = [
  { label: 'React',      icon: 'fab fa-react',      color: '#61dafb' },
  { label: 'JavaScript', icon: 'fab fa-js',          color: '#f7df1e' },
  { label: 'Node.js',    icon: 'fab fa-node-js',     color: '#68a063' },
  { label: 'HTML5',      icon: 'fab fa-html5',       color: '#e34f26' },
  { label: 'CSS3',       icon: 'fab fa-css3-alt',    color: '#38bdf8' },
  { label: 'MongoDB',    icon: 'fas fa-database',    color: '#47a248' },
  { label: 'Git',        icon: 'fab fa-github',      color: '#a78bfa' },
  { label: 'Figma',      icon: 'fab fa-figma',       color: '#f24e1e' },
  { label: 'Vite',       icon: 'fas fa-bolt',        color: '#a855f7' },
];

const stats = [
  { value: '2+',  label: 'Years Experience',    icon: 'fas fa-code' },
  { value: '4+',  label: 'Projects Built',      icon: 'fas fa-rocket' },
  { value: '99%', label: 'Client Satisfaction', icon: 'fas fa-star' },
];

/* Clean skill card — icon + name only */
const SkillCard = ({ name, icon, color }) => (
  <div className="skill-icon-card">
    <div className="skill-icon-box" style={{ background: `${color}18`, border: `2px solid ${color}40` }}>
      <i className={icon} style={{ color }}></i>
    </div>
    <p className="skill-icon-name">{name}</p>
  </div>
);

const Skills = () => {
  const sectionRef = useRef(null);

  return (
    <section id="skills" className="section skills-premium-section" ref={sectionRef}>
      <div className="skills-blob skills-blob-1"></div>
      <div className="skills-blob skills-blob-2"></div>

      <div className="container">
        <h2 className="section-title reveal">My <span>Skills</span></h2>
        <p className="skills-subtitle reveal">Technologies and tools I use to bring ideas to life</p>

        {/* Stats bar */}
        <div className="skills-stats-row reveal">
          {stats.map((s, i) => (
            <div className="skills-stat-card" key={i}>
              <div className="skills-stat-icon"><i className={s.icon}></i></div>
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Technical Skills */}
        <div className="skills-block reveal">
          <div className="skills-block-header">
            <span className="skills-block-badge"><i className="fas fa-laptop-code"></i></span>
            <h3>Technical Skills</h3>
          </div>
          <div className="skill-icons-grid">
            {technicalSkills.map((skill, i) => (
              <SkillCard key={i} {...skill} />
            ))}
          </div>
        </div>

        {/* Tools & Expertise */}
        <div className="skills-block reveal delay-1">
          <div className="skills-block-header">
            <span className="skills-block-badge secondary"><i className="fas fa-tools"></i></span>
            <h3>Tools &amp; Expertise</h3>
          </div>
          <div className="skill-icons-grid">
            {toolSkills.map((skill, i) => (
              <SkillCard key={i} {...skill} />
            ))}
          </div>
        </div>

        {/* Tech Stack pills */}
        <div className="skills-stack-section reveal delay-2">
          <h3 className="skills-stack-title"><i className="fas fa-layer-group"></i> Tech Stack</h3>
          <div className="skills-stack-pills">
            {techStack.map((t, i) => (
              <div className="stack-pill" key={i} style={{ '--pill-color': t.color }}>
                <i className={t.icon} style={{ color: t.color }}></i>
                <span>{t.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default Skills;
