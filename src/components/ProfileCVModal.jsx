import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import './ProfileCVModal.css';
import profileImg from '../assets/profile.jpg';

const cvStats = [
  { icon: 'fas fa-briefcase', value: '3+', label: 'Years Experience' },
  { icon: 'fas fa-code', value: '4+', label: 'Projects Completed' },
  { icon: 'fas fa-users', value: '1+', label: 'Happy Clients' },
  { icon: 'fas fa-star', value: '99%', label: 'Client Satisfaction' },
];

const cvSkills = [
  { name: 'React', icon: 'fab fa-react', color: '#61dafb' },
  { name: 'JavaScript', icon: 'fab fa-js-square', color: '#facc15' },
  { name: 'Node.js', icon: 'fab fa-node-js', color: '#4ade80' },
  { name: 'HTML5', icon: 'fab fa-html5', color: '#fb923c' },
  { name: 'CSS3 / Tailwind', icon: 'fab fa-css3-alt', color: '#38bdf8' },
  { name: 'MongoDB', icon: 'fas fa-database', color: '#22c55e' },
  { name: 'Git & GitHub', icon: 'fab fa-git-alt', color: '#f97316' },
  { name: 'Figma', icon: 'fab fa-figma', color: '#f472b6' },
  { name: 'UI/UX Design', icon: 'fas fa-compass-drafting', color: '#34d399' },
];

const printFormattedCV = () => {
  const cvHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Habtamu Getachew - CV</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; }
    body { color: #0f172a; padding: 40px; line-height: 1.55; max-width: 820px; margin: 0 auto; }
    header { border-bottom: 2px solid #16a34a; padding-bottom: 18px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; }
    h1 { font-size: 28px; color: #0f172a; }
    h1 span { color: #16a34a; }
    .role { font-size: 14px; font-weight: 600; color: #16a34a; margin-top: 4px; }
    .contact { text-align: right; font-size: 12.5px; color: #334155; }
    section { margin-bottom: 20px; }
    h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; color: #16a34a; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 10px; }
    p { font-size: 13.5px; color: #334155; }
    .skills { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; }
    .project { margin-bottom: 10px; }
    .project strong { font-size: 13.5px; color: #0f172a; }
    .project span { font-size: 12px; color: #64748b; margin-left: 6px; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Habtamu <span>Getachew</span></h1>
      <div class="role">Full Stack Web Developer &amp; UI/UX Enthusiast</div>
    </div>
    <div class="contact">
      <div>Debre Berhan, Ethiopia</div>
      <div>habtamugetachew101@gmail.com</div>
      <div>+251 942 306 750</div>
      <div>github.com/HabtamuGetachew</div>
    </div>
  </header>
  <section>
    <h2>Profile Summary</h2>
    <p>Passionate Full Stack Developer with 3+ years of experience building modern, responsive, and user-friendly web applications. Dedicated to turning ideas into clean, efficient code and intuitive digital experiences.</p>
  </section>
  <section>
    <h2>Core Skills &amp; Technologies</h2>
    <div class="skills">
      ${cvSkills.map((s) => `<span class="skill">${s.name}</span>`).join('')}
    </div>
  </section>
  <section>
    <h2>Featured Projects</h2>
    <div class="project">
      <strong>FoodExpress</strong> <span>Full Stack Web App</span>
      <p>Food delivery ecosystem with Admin, Customer, and Driver dashboards, real-time tracking, and dynamic menu management.</p>
    </div>
    <div class="project">
      <strong>Hospital System Pro</strong> <span>Full Stack Web App</span>
      <p>Hospital management platform with secure login, patient/staff workflows, and appointment administration.</p>
    </div>
    <div class="project">
      <strong>HG Tech Shop</strong> <span>Frontend E-Commerce UI</span>
      <p>Modern tech storefront featuring quick-view product cards, theme switching, and interactive cart drawer.</p>
    </div>
    <div class="project">
      <strong>Modern Expense Tracker</strong> <span>Frontend Web App</span>
      <p>Financial tracker with interactive analytics, multi-currency support, and bilingual UI.</p>
    </div>
  </section>
</body>
</html>`;

  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(cvHtml);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          iframe.remove();
        }, 1000);
      }, 150);
    }
  } catch {
    // Ignore print fallback errors silently
  }
};

const ProfileCVModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNavigateSection = (sectionId) => {
    onClose();
    setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 120);
  };

  return createPortal(
    <div
      className="cv-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
    >
      <div className="cv-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="cv-close-btn"
          onClick={onClose}
          aria-label="Close CV profile modal"
        >
          <i className="fas fa-times" />
        </button>

        {/* Top Header Section */}
        <div className="cv-hero-grid">
          <div className="cv-photo-box">
            <img
              src={profileImg}
              alt="Habtamu Getachew"
              onError={(e) => {
                if (!e.target.dataset.fallback) {
                  e.target.dataset.fallback = 'public';
                  e.target.src = '/profile.jpg';
                } else if (e.target.dataset.fallback === 'public') {
                  e.target.dataset.fallback = 'yona';
                  e.target.src = '/yona.png';
                }
              }}
            />
            <div className="cv-status-pill">
              <span className="cv-status-dot" />
              Available for Work
            </div>
          </div>

          <div className="cv-hero-info">
            <div className="cv-badges-row">
              <span className="cv-role-badge">
                <i className="fas fa-code" /> Full Stack Developer
              </span>
              <span className="cv-premium-badge">
                <i className="fas fa-crown" /> Premium
              </span>
            </div>

            <h2 id="cv-modal-title" className="cv-name">
              Habtamu <span>Getachew</span>
            </h2>
            <p className="cv-tagline">
              Building modern, responsive and user-friendly web applications.
            </p>

            <div className="cv-contact-list">
              <div className="cv-contact-item">
                <span className="cv-contact-icon">
                  <i className="fas fa-user" />
                </span>
                <div>
                  <span className="cv-contact-label">Name</span>
                  <span className="cv-contact-value">Habtamu Getachew</span>
                </div>
              </div>

              <div className="cv-contact-item">
                <span className="cv-contact-icon">
                  <i className="fas fa-envelope" />
                </span>
                <div>
                  <span className="cv-contact-label">Email</span>
                  <a
                    href="mailto:habtamugetachew101@gmail.com"
                    className="cv-contact-value cv-contact-link"
                  >
                    habtamugetachew101@gmail.com
                  </a>
                </div>
              </div>

              <div className="cv-contact-item">
                <span className="cv-contact-icon">
                  <i className="fas fa-map-marker-alt" />
                </span>
                <div>
                  <span className="cv-contact-label">Location</span>
                  <span className="cv-contact-value">Debre Berhan, Ethiopia</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Stats Bar */}
        <div className="cv-stats-card">
          {cvStats.map((stat, idx) => (
            <div className="cv-stat-item" key={idx}>
              <div className="cv-stat-icon">
                <i className={stat.icon} />
              </div>
              <div className="cv-stat-value">{stat.value}</div>
              <div className="cv-stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* About Me Card with Developer Desk Illustration */}
        <div className="cv-about-card">
          <div className="cv-about-text">
            <h3 className="cv-section-heading">
              <i className="fas fa-user-circle" /> About Me
            </h3>
            <p>
              Passionate full stack developer with experience in building modern web
              applications using the latest technologies. I love turning ideas into
              reality through clean code and great design.
            </p>
          </div>

          <div className="cv-about-visual" aria-hidden="true">
            <svg viewBox="0 0 210 118" className="cv-desk-svg">
              <defs>
                <radialGradient id="cvDeskGlow" cx="55%" cy="42%" r="55%">
                  <stop offset="0%" stopColor="rgba(74, 222, 128, 0.45)" />
                  <stop offset="55%" stopColor="rgba(34, 197, 94, 0.14)" />
                  <stop offset="100%" stopColor="rgba(34, 197, 94, 0)" />
                </radialGradient>
                <linearGradient id="cvScreenBg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0f1b16" />
                  <stop offset="100%" stopColor="#070c0a" />
                </linearGradient>
              </defs>
              <ellipse cx="115" cy="60" rx="85" ry="52" fill="url(#cvDeskGlow)" />
              {/* Desk surface */}
              <rect x="8" y="96" width="194" height="4" rx="2" fill="rgba(255,255,255,0.08)" />
              {/* Small desk plant */}
              <rect x="24" y="80" width="16" height="16" rx="3" fill="#1f2937" />
              <path d="M32 80 C26 70, 20 68, 22 60 C27 64, 30 70, 32 80 Z" fill="#22c55e" />
              <path d="M32 80 C34 67, 42 63, 44 58 C42 66, 36 72, 32 80 Z" fill="#4ade80" />
              <path d="M32 80 C30 66, 32 58, 34 54 C35 62, 34 72, 32 80 Z" fill="#16a34a" />
              {/* Laptop screen */}
              <rect
                x="62"
                y="22"
                width="96"
                height="62"
                rx="6"
                fill="url(#cvScreenBg)"
                stroke="#334155"
                strokeWidth="2.5"
              />
              {/* Code lines */}
              <rect x="72" y="33" width="28" height="3.2" rx="1.5" fill="#4ade80" />
              <rect x="104" y="33" width="22" height="3.2" rx="1.5" fill="#60a5fa" />
              <rect x="78" y="42" width="38" height="3.2" rx="1.5" fill="#fbbf24" />
              <rect x="120" y="42" width="22" height="3.2" rx="1.5" fill="#f472b6" />
              <rect x="78" y="51" width="20" height="3.2" rx="1.5" fill="#38bdf8" />
              <rect x="102" y="51" width="34" height="3.2" rx="1.5" fill="#4ade80" />
              <rect x="72" y="60" width="44" height="3.2" rx="1.5" fill="#a78bfa" />
              <rect x="78" y="69" width="28" height="3.2" rx="1.5" fill="#34d399" />
              {/* Laptop base */}
              <path d="M52 84 L168 84 L176 96 L44 96 Z" fill="#1e293b" />
              <rect x="96" y="88" width="28" height="3" rx="1.5" fill="#334155" />
              {/* Coffee mug */}
              <rect x="174" y="77" width="18" height="19" rx="4" fill="#18211d" stroke="#334155" strokeWidth="1.2" />
              <path d="M192 81 C198 81, 198 92, 192 92" fill="none" stroke="#334155" strokeWidth="2" />
            </svg>
          </div>
        </div>

        {/* Skills & Technologies */}
        <div className="cv-skills-card">
          <h3 className="cv-section-heading">
            <i className="fas fa-tools" /> Skills &amp; Technologies
          </h3>
          <div className="cv-skills-grid">
            {cvSkills.map((skill, idx) => (
              <div className="cv-skill-pill" key={idx}>
                <i className={skill.icon} style={{ color: skill.color }} />
                <span>{skill.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="cv-actions-row">
          <button
            type="button"
            className="cv-btn cv-btn-primary"
            onClick={() => handleNavigateSection('contact')}
          >
            <i className="fas fa-paper-plane" /> Message Me
          </button>
          <button
            type="button"
            className="cv-btn cv-btn-outline"
            onClick={printFormattedCV}
          >
            <i className="fas fa-download" /> Download CV
          </button>
        </div>

        {/* Footer Links & Quote */}
        <div className="cv-footer-row">
          <div className="cv-connect-group">
            <span className="cv-connect-label">Let's Connect</span>
            <div className="cv-social-list">
              <a
                href="https://github.com/HabtamuGetachew"
                target="_blank"
                rel="noopener noreferrer"
                className="cv-social-link"
                aria-label="GitHub"
              >
                <i className="fab fa-github" />
              </a>
              <a
                href="mailto:habtamugetachew101@gmail.com"
                className="cv-social-link"
                aria-label="Email"
              >
                <i className="fas fa-envelope" />
              </a>
              <a
                href="tel:+251942306750"
                className="cv-social-link"
                aria-label="Phone"
              >
                <i className="fas fa-phone-alt" />
              </a>
              <button
                type="button"
                className="cv-social-link"
                onClick={() => handleNavigateSection('work')}
                aria-label="View Portfolio Work"
              >
                <i className="fas fa-globe" />
              </button>
            </div>
          </div>

          <blockquote className="cv-quote">
            <span className="cv-quote-mark">“</span>
            <div>
              <p>Code is like humor. When you have to explain it, it&apos;s bad.</p>
              <cite>— Cory House</cite>
            </div>
          </blockquote>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProfileCVModal;
