import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Work from './components/Work';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CustomCursor from './components/CustomCursor';

function App() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isLampOn, setIsLampOn] = useState(false);

  useEffect(() => {
    if (!isLampOn) {
      document.body.style.overflow = 'hidden';
      document.body.style.backgroundColor = '#0a0a0a';
    } else {
      document.body.style.overflow = 'auto';
      document.body.style.backgroundColor = '';
    }
  }, [isLampOn]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal');
    const revealCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    };
    const revealObserver = new IntersectionObserver(revealCallback, {
      threshold: 0.15,
      rootMargin: "0px 0px -50px 0px"
    });
    revealElements.forEach((el) => revealObserver.observe(el));
    return () => revealElements.forEach((el) => revealObserver.unobserve(el));
  }, []);

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const toggleLamp = () => setIsLampOn(!isLampOn);

  return (
    <div className={`app-container ${isLampOn ? 'lamp-on' : 'lamp-off'}`}>
      <CustomCursor />

      <div style={{ opacity: isLampOn ? 1 : 0, pointerEvents: isLampOn ? 'auto' : 'none', transition: 'opacity 0.8s' }}>
        <Header theme={theme} toggleTheme={toggleTheme} />
      </div>
      <main>
        <Hero isLampOn={isLampOn} toggleLamp={toggleLamp} />
        <div style={{ opacity: isLampOn ? 1 : 0, transition: 'opacity 1s ease 0.3s', pointerEvents: isLampOn ? 'auto' : 'none' }}>
          <About />
          <Skills />
          <Work />
          <Contact />
        </div>
      </main>
      <div style={{ opacity: isLampOn ? 1 : 0, pointerEvents: isLampOn ? 'auto' : 'none' }}>
        <Footer />
      </div>
      
      <div 
        className={`back-to-top ${showBackToTop ? 'active' : ''}`} 
        onClick={scrollToTop}
        id="back-to-top"
      >
        <i className="fas fa-arrow-up"></i>
      </div>
    </div>
  );
}

export default App;
