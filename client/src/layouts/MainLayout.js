/**
 * layouts/MainLayout.js — Customer-facing layout wrapper
 * Includes dark mode provider, promo bar, scroll-to-top
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import useScrollTop from '../hooks/useScrollTop';
import { XMarkIcon, ChevronUpIcon, MegaphoneIcon } from '@heroicons/react/24/outline';

const MainLayout = ({ children }) => {
  useScrollTop();

  const [promoVisible, setPromoVisible]   = useState(true);
  const [showBackTop,  setShowBackTop]    = useState(false);
  const [theme,        setTheme]          = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Back-to-top visibility
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

      {/* ── Promo Announcement Bar ─────────────────────────── */}
      {promoVisible && (
        <div className="promo-bar">
          <div className="promo-bar__inner">
            <span style={{ display:'flex', alignItems:'center', gap:8 }}>
              <MegaphoneIcon style={{ width:15, height:15, color:'#fde68a' }} />
              <span className="promo-bar__text">
                🎉 Summer Sale — Up to <strong>70% OFF</strong>!&nbsp;
                <Link to="/products?featured=true">Shop Now →</Link>
              </span>
            </span>
          </div>
          <button
            className="promo-bar__close"
            onClick={() => setPromoVisible(false)}
            aria-label="Close announcement"
          >
            <XMarkIcon />
          </button>
        </div>
      )}

      {/* ── Navbar (pass theme toggle) ─────────────────────── */}
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      {/* ── Page Content ───────────────────────────────────── */}
      <main style={{ flex: 1 }}>
        {children}
      </main>

      {/* ── Footer ─────────────────────────────────────────── */}
      <Footer />

      {/* ── Back to Top ────────────────────────────────────── */}
      <button
        className={`back-to-top ${showBackTop ? 'visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <ChevronUpIcon />
      </button>
    </div>
  );
};

export default MainLayout;
