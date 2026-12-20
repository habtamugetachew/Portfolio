import React, { useState } from 'react';

const projects = [
  {
    id: 1,
    title: 'FoodExpress',
    category: 'fullstack',
    categoryLabel: 'Full Stack',
    icon: 'fas fa-utensils',
    image: '/food_express.png',
    accent: '#f59e0b',
    badge: 'Featured',
    shortDescription: 'Modern food delivery platform with real-time tracking and 3D globe driver interface.',
    description: 'A comprehensive food delivery ecosystem featuring dedicated dashboards for Admins, Customers, and Drivers. It includes real-time order tracking, a dynamic menu management system, and a cutting-edge 3D rotating globe interface for driver route visualization.',
    features: [
      'Multi-role Authentication (Admin, Customer, Driver)',
      'Interactive 3D Globe for Driver tracking',
      'Real-time push notifications for order status',
      'Dynamic cart and checkout system',
      'Modern glassmorphic UI with theme switching',
      'Admin analytics and menu management',
    ],
    technologies: ['React', 'Vite', 'Lucide React', 'CSS3', 'Context API'],
    liveDemo: 'https://food-delivery-max.netlify.app/',
    sourceCode: 'https://github.com/habtamugetachew/food-delivery-app.git',
  },
  {
    id: 2,
    title: 'HG Tech Shop',
    category: 'frontend',
    categoryLabel: 'Frontend',
    icon: 'fas fa-shopping-cart',
    image: '/tech_shop.png',
    accent: '#06b6d4',
    badge: null,
    shortDescription: 'Premium e-commerce platform for tech gadgets with dark/light mode UI.',
    description: 'A fully responsive e-commerce front-end showcasing premium technology products. Features include a dynamic product grid, floating theme toggles, custom cursor animations, an interactive shopping cart drawer, and quick-view modals.',
    features: [
      'Dark/Light theme toggle',
      'Custom cursor animation',
      'Interactive shopping cart drawer',
      'Product quick-view modal',
      'Responsive grid layouts',
    ],
    technologies: ['HTML5', 'Vanilla CSS', 'JavaScript'],
    liveDemo: '/techshop.html',
    sourceCode: '#',
  },
  {
    id: 3,
    title: 'Modern Expense Tracker',
    category: 'frontend',
    categoryLabel: 'Frontend',
    icon: 'fas fa-wallet',
    image: '/expense_tracker.png',
    accent: '#10b981',
    badge: null,
    shortDescription: 'Sophisticated financial management tool with multi-language & currency support.',
    description: 'A premium glassmorphic web application designed for personal finance tracking. It features real-time balance updates, categorical spending charts using Chart.js, and support for multiple currencies and languages (English & Amharic).',
    features: [
      'Real-time Balance, Income, and Expense tracking',
      'Interactive spending overview with Chart.js',
      'Multi-currency support (USD, ETB, EUR, etc.)',
      'Bilingual interface (English & Amharic)',
      'Dark/Light theme persistence',
      'Glassmorphic UI with dynamic background',
    ],
    technologies: ['JavaScript ES6+', 'Chart.js', 'HTML5', 'CSS3', 'LocalStorage'],
    liveDemo: '/expense-tracker/index.html',
    sourceCode: '#',
  },
  {
    id: 4,
    title: 'Hospital System Pro',
    category: 'fullstack',
    categoryLabel: 'Full Stack',
    icon: 'fas fa-hospital',
    image: '',
    accent: '#ec4899',
    badge: null,
    shortDescription: 'Healthcare management portal with secure login and admin workflows.',
    description: 'A professional hospital management interface featuring a secure login page, patient administration dashboards, appointment scheduling, and staff management workflows.',
    features: [
      'Secure login and authentication',
      'Patient registration and records management',
      'Appointment scheduling and tracking',
      'Staff and department management',
      'Responsive dashboard design',
    ],
    technologies: ['React', 'CSS3', 'Responsive Design', 'Authentication UI'],
    liveDemo: 'https://hospital-system-pro.netlify.app/login',
    sourceCode: 'https://github.com/habtamugetachew/Hospital-System.git',
  },
];

const filters = [
  { key: 'all',      label: 'All Projects', icon: 'fas fa-th' },
  { key: 'fullstack', label: 'Full Stack',  icon: 'fas fa-layer-group' },
  { key: 'frontend', label: 'Frontend',     icon: 'fas fa-paint-brush' },
];

/* ── Full-screen Detail Page ── */
const ProjectDetail = ({ project, onClose }) => {
  if (!project) return null;

  const [imgError, setImgError] = React.useState(false);

  // close on Escape
  React.useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="pd-backdrop" onClick={onClose}>
      <div className="pd-panel" onClick={e => e.stopPropagation()}>

        {/* Colored header bar */}
        <div className="pd-hero" style={{ '--pd-accent': project.accent }}>
          <div className="pd-hero-bg" style={{ background: `linear-gradient(135deg, ${project.accent}cc, ${project.accent}55)` }}></div>

          {/* Close */}
          <button className="pd-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>

          {/* Nav breadcrumb */}
          <div className="pd-breadcrumb">
            <span onClick={onClose}><i className="fas fa-th-large"></i> All Projects</span>
            <i className="fas fa-chevron-right"></i>
            <span>{project.title}</span>
          </div>

          {/* Hero content */}
          <div className="pd-hero-content">
            <div className="pd-hero-left">
              <div className="pd-category-pill" style={{ background: `${project.accent}33`, color: project.accent, border: `1px solid ${project.accent}55` }}>
                <i className={project.icon}></i> {project.categoryLabel}
              </div>
              {project.badge && (
                <div className="pd-badge" style={{ background: project.accent }}>
                  <i className="fas fa-star"></i> {project.badge}
                </div>
              )}
              <h1 className="pd-title">{project.title}</h1>
              <p className="pd-short-desc">{project.shortDescription}</p>
              <div className="pd-hero-actions">
                <a href={project.liveDemo} target="_blank" rel="noopener noreferrer"
                  className="pd-btn-live"
                  style={{ background: project.accent }}
                  onClick={e => { if (project.liveDemo === '#') { e.preventDefault(); alert('Live demo coming soon!'); } }}>
                  <i className="fas fa-external-link-alt"></i> Live Demo
                </a>
                <a href={project.sourceCode} target="_blank" rel="noopener noreferrer"
                  className="pd-btn-source"
                  style={{ borderColor: 'rgba(255,255,255,0.5)', color: 'white' }}
                  onClick={e => { if (project.sourceCode === '#') { e.preventDefault(); alert('Source code coming soon!'); } }}>
                  <i className="fab fa-github"></i> Source Code
                </a>
              </div>
            </div>

            <div className="pd-hero-img-wrap">
              {project.image && !imgError ? (
                <img src={project.image} alt={project.title} onError={() => setImgError(true)} />
              ) : (
                <div className="pd-hero-img-placeholder" style={{ background: `${project.accent}22` }}>
                  <i className={project.icon} style={{ color: project.accent }}></i>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="pd-body">

          {/* Overview */}
          <div className="pd-section">
            <div className="pd-section-label" style={{ color: project.accent }}>
              <i className="fas fa-align-left"></i> Overview
            </div>
            <p className="pd-overview">{project.description}</p>
          </div>

          <div className="pd-two-col">
            {/* Features */}
            <div className="pd-section">
              <div className="pd-section-label" style={{ color: project.accent }}>
                <i className="fas fa-check-circle"></i> Key Features
              </div>
              <ul className="pd-feature-list">
                {project.features.map((f, i) => (
                  <li key={i} className="pd-feature-item" style={{ animationDelay: `${i * 0.06}s` }}>
                    <div className="pd-feature-icon" style={{ background: `${project.accent}22`, color: project.accent }}>
                      <i className="fas fa-check"></i>
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Technologies */}
            <div className="pd-section">
              <div className="pd-section-label" style={{ color: project.accent }}>
                <i className="fas fa-layer-group"></i> Tech Stack
              </div>
              <div className="pd-tech-grid">
                {project.technologies.map((t, i) => (
                  <div key={i} className="pd-tech-card" style={{ '--t-accent': project.accent }}>
                    <i className="fas fa-code"></i>
                    <span>{t}</span>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="pd-stats-row">
                <div className="pd-stat" style={{ '--s-accent': project.accent }}>
                  <span>{project.features.length}</span>
                  <p>Features</p>
                </div>
                <div className="pd-stat" style={{ '--s-accent': project.accent }}>
                  <span>{project.technologies.length}</span>
                  <p>Technologies</p>
                </div>
                <div className="pd-stat" style={{ '--s-accent': project.accent }}>
                  <span>{project.categoryLabel}</span>
                  <p>Category</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom action bar */}
          <div className="pd-bottom-bar">
            <button className="pd-back-btn" onClick={onClose}>
              <i className="fas fa-arrow-left"></i> Back to Projects
            </button>
            <div className="pd-bottom-links">
              <a href={project.liveDemo} target="_blank" rel="noopener noreferrer"
                className="pd-btn-live"
                style={{ background: project.accent }}
                onClick={e => { if (project.liveDemo === '#') { e.preventDefault(); alert('Live demo coming soon!'); } }}>
                <i className="fas fa-external-link-alt"></i> Live Demo
              </a>
              <a href={project.sourceCode} target="_blank" rel="noopener noreferrer"
                className="pd-btn-source"
                style={{ borderColor: project.accent, color: project.accent }}
                onClick={e => { if (project.sourceCode === '#') { e.preventDefault(); alert('Source code coming soon!'); } }}>
                <i className="fab fa-github"></i> Source Code
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

/* ── Main Component ── */
const Work = () => {
  const [active, setActive] = useState('all');
  const [selected, setSelected] = useState(null);
  const [animKey, setAnimKey] = useState(0);

  const filtered = active === 'all' ? projects : projects.filter(p => p.category === active);

  const handleFilter = (key) => {
    setActive(key);
    setAnimKey(prev => prev + 1); // force re-mount of cards to replay animation
  };

  return (
    <section id="work" className="work-premium-section">
      <div className="work-blob work-blob-1"></div>
      <div className="work-blob work-blob-2"></div>

      <div className="container">
        <div className="work-shelf-heading reveal">
          <div>
            <div className="work-shelf-eyebrow"><span></span> Selected projects</div>
            <h2>My <em>Work</em></h2>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="work-filters reveal">
          {filters.map(f => (
            <button
              key={f.key}
              className={`work-filter-btn ${active === f.key ? 'active' : ''}`}
              onClick={() => handleFilter(f.key)}
              aria-pressed={active === f.key}
            >
              <span>{f.label}</span>
              <span className="work-filter-count">
                {f.key === 'all'
                  ? projects.length
                  : projects.filter(p => p.category === f.key).length}
              </span>
            </button>
          ))}
        </div>

        {/* Projects grid */}
        <div className="work-grid">
          {filtered.map((project, index) => (
            <div
              key={`${animKey}-${project.id}`}
              className="work-card work-card-animate"
              style={{ '--card-accent': project.accent, animationDelay: `${index * 0.1}s` }}
              onClick={() => setSelected(project)}
            >
              {/* Image area */}
              <div className="work-card-img">
                {project.image ? (
                  <img src={project.image} alt={project.title} />
                ) : (
                  <div className="work-card-placeholder" style={{ background: `linear-gradient(135deg, ${project.accent}33, ${project.accent}11)` }}>
                    <i className={project.icon} style={{ color: project.accent }}></i>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="work-card-overlay">
                  <button className="work-overlay-btn" style={{ background: project.accent }}>
                    <i className="fas fa-eye"></i> View Project
                  </button>
                </div>

                {/* Badge */}
                {project.badge && (
                  <div className="work-card-badge" style={{ background: project.accent }}>
                    <i className="fas fa-star"></i> {project.badge}
                  </div>
                )}

                {/* Category pill */}
                <div className="work-card-cat" style={{ color: project.accent, borderColor: `${project.accent}44` }}>
                  {project.categoryLabel}
                </div>
              </div>

              {/* Card info */}
              <div className="work-card-body">
                <div className="work-card-topline">
                  <span className="work-card-number">{String(project.id).padStart(2, '0')}</span>
                  <span className="work-card-status"><i></i> Completed</span>
                </div>

                <h3 className="work-card-title">{project.title}</h3>
                <p className="work-card-desc">{project.shortDescription}</p>

                <div className="work-card-tags">
                  {project.technologies.slice(0, 3).map((t, i) => (
                    <span key={i} className="work-tag">{t}</span>
                  ))}
                  {project.technologies.length > 3 && (
                    <span className="work-tag">+{project.technologies.length - 3}</span>
                  )}
                </div>

                <div className="work-card-footer">
                  <button className="work-details-btn" style={{ color: project.accent }}>
                    Details <i className="fas fa-arrow-right"></i>
                  </button>
                  <div className="work-card-links">
                    <a href={project.liveDemo} target="_blank" rel="noopener noreferrer"
                      title="Live Demo"
                      onClick={e => { e.stopPropagation(); if (project.liveDemo === '#') { e.preventDefault(); } }}>
                      <i className="fas fa-external-link-alt"></i>
                    </a>
                    <a href={project.sourceCode} target="_blank" rel="noopener noreferrer"
                      title="Source Code"
                      onClick={e => { e.stopPropagation(); if (project.sourceCode === '#') { e.preventDefault(); } }}>
                      <i className="fab fa-github"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="work-cta reveal">
          <p>Want to see more of my work?</p>
          <a href="https://github.com/HabtamuGetachew" target="_blank" rel="noopener noreferrer" className="work-cta-btn">
            <i className="fab fa-github"></i> View GitHub Profile
          </a>
        </div>
      </div>

      {selected && <ProjectDetail project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
};

export default Work;
