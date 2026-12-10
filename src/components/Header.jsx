import React, { useState, useEffect, useRef, useCallback } from 'react';
import './BubbleNav.css';
import ProfileCVModal from './ProfileCVModal';
import profileImg from '../assets/profile.jpg';

const navItems = [
  { id: 'home', icon: 'fas fa-home', color: '#ef4444' },
  { id: 'about', icon: 'far fa-user', color: '#f59e0b' },
  { id: 'skills', icon: 'fas fa-code', color: '#10b981' },
  { id: 'work', icon: 'fas fa-briefcase', color: '#3b82f6' },
  { id: 'contact', icon: 'far fa-comment-dots', color: '#a855f7' }
];

const Header = ({ theme = 'light', toggleTheme }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return navItems.some((item) => item.id === hash) ? hash : 'home';
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const scrollLockUntilRef = useRef(0);

  const detectActiveSection = useCallback(() => {
    if (Date.now() < scrollLockUntilRef.current) {
      return;
    }

    const scrollBottom = window.innerHeight + window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    if (docHeight > window.innerHeight + 60 && scrollBottom >= docHeight - 40) {
      setActiveSection('contact');
      return;
    }

    const triggerLine = Math.min(220, window.innerHeight * 0.32);
    let current = 'home';

    for (let i = 0; i < navItems.length; i++) {
      const el = document.getElementById(navItems[i].id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= triggerLine) {
        current = navItems[i].id;
      }
    }

    setActiveSection(current);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
      detectActiveSection();
    };

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (navItems.some((item) => item.id === hash)) {
        scrollLockUntilRef.current = Date.now() + 750;
        setActiveSection(hash);
      } else {
        detectActiveSection();
      }
    };

    const clearScrollLock = () => {
      scrollLockUntilRef.current = 0;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', detectActiveSection, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('wheel', clearScrollLock, { passive: true });
    window.addEventListener('touchstart', clearScrollLock, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', detectActiveSection);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('wheel', clearScrollLock);
      window.removeEventListener('touchstart', clearScrollLock);
    };
  }, [detectActiveSection]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const navigateToSection = (sectionId) => {
    setIsMobileMenuOpen(false);
    scrollLockUntilRef.current = Date.now() + 750;
    setActiveSection(sectionId);

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (window.location.hash !== `#${sectionId}`) {
      window.history.replaceState(null, '', `#${sectionId}`);
    }
  };

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    navigateToSection(sectionId);
  };

  const activeIndex = navItems.findIndex(item => item.id === activeSection);
  const currentIndex = activeIndex === -1 ? 0 : activeIndex;

  return (
    <header id="main-header" className={isScrolled ? 'scrolled' : ''}>
      <div className="container">
        <nav className="navbar">
          <div
            className="logo-container"
            role="button"
            tabIndex={0}
            onClick={() => setShowProfileModal(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShowProfileModal(true);
              }
            }}
            style={{ cursor: 'pointer' }}
            aria-label="Open Habtamu Getachew CV profile"
          >
            <img
              src={profileImg}
              alt="Habtamu Getachew"
              className="logo"
              style={{ objectPosition: 'center 18%' }}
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
            <div className="logo-name-stack">
              <span className="logo-first-name">Habtamu</span>
              <span className="logo-last-name">Getachew</span>
            </div>
          </div>

          <div className={`bubble-nav-container ${isMobileMenuOpen ? 'active' : ''}`} id="nav-menu">
            <nav className="bubble-nav">
              <ul>
                {navItems.map((item) => (
                  <li
                    key={item.id}
                    className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleNavClick(e, item.id)}
                    >
                      <span className="icon">
                        <i className={item.icon}></i>
                      </span>
                      <span className="text">{item.id.charAt(0).toUpperCase() + item.id.slice(1)}</span>
                    </a>
                  </li>
                ))}
                <div
                  className="bubble-indicator"
                  style={{
                    transform: `translateX(${currentIndex * 70}px)`,
                    backgroundColor: navItems[currentIndex].color,
                    boxShadow: `0 8px 20px ${navItems[currentIndex].color}80`
                  }}
                ></div>
              </ul>
            </nav>
            <a
              href="#contact"
              className="hire-me-btn hire-me-mobile"
              onClick={(e) => handleNavClick(e, 'contact')}
            >
              <i className="fas fa-paper-plane"></i>
              <span>Hire Me</span>
            </a>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className={`nav-theme-toggle ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              aria-pressed={theme === 'dark'}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              <span className="nav-theme-thumb" />
              <span className="nav-theme-slot is-sun">
                <i className="fas fa-sun"></i>
              </span>
              <span className="nav-theme-slot is-moon">
                <i className="fas fa-moon"></i>
              </span>
            </button>

            <a
              href="#contact"
              className="hire-me-btn hire-me-desktop"
              onClick={(e) => handleNavClick(e, 'contact')}
            >
              <i className="fas fa-paper-plane"></i>
              <span>Hire Me</span>
            </a>

            <div className={`hamburger ${isMobileMenuOpen ? 'active' : ''}`} id="hamburger-btn" onClick={toggleMobileMenu}>
              <i className="fas fa-bars"></i>
            </div>
          </div>
        </nav>
      </div>

      <ProfileCVModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </header>
  );
};

export default Header;
