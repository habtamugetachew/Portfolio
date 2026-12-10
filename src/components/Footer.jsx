import React from 'react';
import './Footer.css';
import profileImg from '../assets/profile.jpg';

const quickLinks = [
  { id: 'home', label: 'Home', icon: 'fas fa-home' },
  { id: 'about', label: 'About', icon: 'far fa-user' },
  { id: 'skills', label: 'Skills', icon: 'fas fa-code' },
  { id: 'work', label: 'Work', icon: 'fas fa-briefcase' },
  { id: 'contact', label: 'Contact', icon: 'far fa-comment-dots' },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="main-footer">
      <div className="container">
        {/* Top Glass Call-to-Action Strip */}
        <div className="footer-cta-banner">
          <div className="footer-cta-copy">
            <span className="footer-status-badge">
              <span className="footer-status-dot" />
              Available for Freelance &amp; Full-Time
            </span>
            <h3>Have a project in mind? Let&apos;s build it together.</h3>
          </div>
          <a href="#contact" className="footer-cta-btn">
            <i className="fas fa-paper-plane" />
            <span>Start a Conversation</span>
          </a>
        </div>

        {/* Main 3-Column Glass Cards */}
        <div className="footer-content">
          <div className="footer-glass-card footer-about">
            <div className="footer-logo">
              <img
                src={profileImg}
                alt="Habtamu Getachew"
                className="footer-avatar"
                style={{ objectPosition: 'center 18%' }}
                onError={(e) => {
                  if (!e.target.dataset.fallback) {
                    e.target.dataset.fallback = 'public';
                    e.target.src = '/profile.jpg';
                  }
                }}
              />
              <div>
                <span className="footer-logo-text">Habtamu Getachew</span>
                <span className="footer-role-tag">Full Stack Web Developer</span>
              </div>
            </div>
            <p>
              Passionate about building modern, responsive, and user-friendly web
              applications that combine clean architecture with thoughtful design.
            </p>
            <div className="social-icons">
              <a
                href="https://github.com/HabtamuGetachew"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="social-btn"
              >
                <i className="fab fa-github" />
              </a>
              <a
                href="mailto:habtamugetachew101@gmail.com"
                aria-label="Email"
                className="social-btn"
              >
                <i className="fas fa-envelope" />
              </a>
              <a
                href="tel:+251942306750"
                aria-label="Phone"
                className="social-btn"
              >
                <i className="fas fa-phone-alt" />
              </a>
            </div>
          </div>

          <div className="footer-glass-card footer-links">
            <h3>Quick Links</h3>
            <ul>
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`}>
                    <span className="footer-link-icon">
                      <i className={link.icon} />
                    </span>
                    <span>{link.label}</span>
                    <i className="fas fa-arrow-right footer-link-arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-glass-card footer-contact">
            <h3>Get in Touch</h3>
            <p>
              Ready to collaborate or have a question? Reach out anytime — I reply within
              24 hours.
            </p>
            <div className="footer-contact-details">
              <a
                href="mailto:habtamugetachew101@gmail.com"
                className="footer-contact-item footer-contact-link"
              >
                <span className="footer-contact-badge is-blue">
                  <i className="fas fa-envelope" />
                </span>
                <span>habtamugetachew101@gmail.com</span>
              </a>
              <a
                href="tel:+251942306750"
                className="footer-contact-item footer-contact-link"
              >
                <span className="footer-contact-badge is-emerald">
                  <i className="fas fa-phone-alt" />
                </span>
                <span>+251 942 306 750</span>
              </a>
              <div className="footer-contact-item">
                <span className="footer-contact-badge is-pink">
                  <i className="fas fa-map-marker-alt" />
                </span>
                <span>Debre Berhan, Ethiopia</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Habtamu Getachew. All Rights Reserved.</p>
          <span className="footer-made-with">
            Crafted with <i className="fas fa-heart" /> using React &amp; Vite
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
