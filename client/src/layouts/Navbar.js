/**
 * layouts/Navbar.js — Premium Navigation Bar with Heroicons
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  HeartIcon,
  UserCircleIcon,
  ChevronDownIcon,
  Bars3Icon,
  XMarkIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ShoppingBagIcon,
  UserIcon,
  ClipboardDocumentListIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useAuth }     from '../context/AuthContext';
import { useCart }     from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import useClickOutside from '../hooks/useClickOutside';
import './Navbar.css';

const Navbar = ({ theme = 'light', onToggleTheme }) => {
  const { user, isAuth, isAdmin, logout } = useAuth();
  const { itemCount }        = useCart();
  const { count: wishCount } = useWishlist();
  const navigate  = useNavigate();
  const location  = useLocation();

  const [menuOpen,    setMenuOpen]    = useState(false);
  const [userOpen,    setUserOpen]    = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled,    setScrolled]    = useState(false);

  const userRef = useClickOutside(() => setUserOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setUserOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">

        {/* ── Logo ─────────────────────────────────────────────────── */}
        <Link to="/" className="navbar__logo">
          <div className="navbar__logo-icon">
            <ShoppingBagIcon />
          </div>
          <span className="navbar__logo-text">EcomStore</span>
        </Link>

        {/* ── Search — desktop ──────────────────────────────────────── */}
        <form className="navbar__search" onSubmit={handleSearch}>
          <MagnifyingGlassIcon className="navbar__search-icon" />
          <input
            type="text"
            placeholder="Search products, brands…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="navbar__search-input"
            aria-label="Search products"
          />
          {searchQuery && (
            <button type="button" className="navbar__search-clear" onClick={() => setSearchQuery('')} aria-label="Clear">
              <XMarkIcon />
            </button>
          )}
          <button type="submit" className="navbar__search-btn" aria-label="Search">Search</button>
        </form>

        {/* ── Desktop Nav Links ─────────────────────────────────────── */}
        <nav className="navbar__links" aria-label="Main navigation">
          <Link to="/"         className={`navbar__link ${isActive('/')         ? 'active' : ''}`}>Home</Link>
          <Link to="/products" className={`navbar__link ${isActive('/products') ? 'active' : ''}`}>Products</Link>
        </nav>

        {/* ── Actions ───────────────────────────────────────────────── */}
        <div className="navbar__actions">

          {/* Wishlist */}
          <Link to="/wishlist" className="navbar__icon-btn" aria-label={`Wishlist (${wishCount})`}>
            {wishCount > 0
              ? <HeartSolid className="navbar__icon navbar__icon--heart" />
              : <HeartIcon   className="navbar__icon" />
            }
            {wishCount > 0 && <span className="navbar__badge navbar__badge--pulse">{wishCount > 9 ? '9+' : wishCount}</span>}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="navbar__icon-btn" aria-label={`Cart (${itemCount})`}>
            <ShoppingCartIcon className="navbar__icon" />
            {itemCount > 0 && <span className="navbar__badge navbar__badge--pulse">{itemCount > 9 ? '9+' : itemCount}</span>}
          </Link>

          {/* User Menu */}
          {isAuth ? (
            <div className="navbar__user" ref={userRef}>
              <button
                className={`navbar__user-btn ${userOpen ? 'open' : ''}`}
                onClick={() => setUserOpen((o) => !o)}
                aria-expanded={userOpen}
                aria-haspopup="true"
              >
                <img
                  src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&bold=true`}
                  alt={user?.name}
                  className="navbar__avatar"
                />
                <span className="navbar__user-name">{user?.name?.split(' ')[0]}</span>
                <ChevronDownIcon className={`navbar__chevron-icon ${userOpen ? 'rotated' : ''}`} />
              </button>

              {userOpen && (
                <div className="navbar__dropdown animate-scaleIn" role="menu">
                  <div className="navbar__dropdown-header">
                    <div className="navbar__dropdown-avatar">
                      <img
                        src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&bold=true`}
                        alt={user?.name}
                      />
                    </div>
                    <div>
                      <p className="navbar__dropdown-name">{user.name}</p>
                      <p className="navbar__dropdown-email">{user.email}</p>
                    </div>
                  </div>
                  <div className="navbar__dropdown-divider" />
                  <Link to="/profile" className="navbar__dropdown-item" onClick={() => setUserOpen(false)} role="menuitem">
                    <UserIcon /> My Profile
                  </Link>
                  <Link to="/orders" className="navbar__dropdown-item" onClick={() => setUserOpen(false)} role="menuitem">
                    <ClipboardDocumentListIcon /> My Orders
                  </Link>
                  <Link to="/wishlist" className="navbar__dropdown-item" onClick={() => setUserOpen(false)} role="menuitem">
                    <HeartIcon /> Wishlist
                  </Link>
                  {isAdmin && (
                    <>
                      <div className="navbar__dropdown-divider" />
                      <Link to="/admin" className="navbar__dropdown-item navbar__dropdown-item--admin" onClick={() => setUserOpen(false)} role="menuitem">
                        <Cog6ToothIcon /> Admin Panel
                      </Link>
                    </>
                  )}
                  <div className="navbar__dropdown-divider" />
                  <button className="navbar__dropdown-item navbar__dropdown-item--logout" onClick={handleLogout} role="menuitem">
                    <ArrowRightOnRectangleIcon /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar__auth">
              <Link to="/login"    className="btn btn-ghost   btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}

          {/* Dark Mode Toggle */}
          {onToggleTheme && (
            <button
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            >
              {theme === 'dark'
                ? <SunIcon  style={{ width: 18, height: 18 }} />
                : <MoonIcon style={{ width: 18, height: 18 }} />
              }
            </button>
          )}

          {/* Hamburger */}
          <button
            className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <XMarkIcon /> : <Bars3Icon />}
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ───────────────────────────────────────────── */}
      <div className={`navbar__mobile ${menuOpen ? 'open' : ''}`} role="dialog" aria-label="Mobile navigation">
        <div className="navbar__mobile-inner">
          <form className="navbar__mobile-search" onSubmit={handleSearch}>
            <MagnifyingGlassIcon className="navbar__search-icon" />
            <input
              type="text"
              placeholder="Search products…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-control"
              aria-label="Search"
            />
          </form>
          <nav className="navbar__mobile-nav">
            <Link to="/"         className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/products" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>Products</Link>
            <Link to="/cart"     className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>
              Cart {itemCount > 0 && <span className="navbar__mobile-badge">{itemCount}</span>}
            </Link>
            <Link to="/wishlist" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>
              Wishlist {wishCount > 0 && <span className="navbar__mobile-badge">{wishCount}</span>}
            </Link>
            {isAuth ? (
              <>
                <Link to="/profile" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>Profile</Link>
                <Link to="/orders"  className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>My Orders</Link>
                {isAdmin && <Link to="/admin" className="navbar__mobile-link navbar__mobile-link--admin" onClick={() => setMenuOpen(false)}>Admin Panel</Link>}
                <button className="navbar__mobile-link navbar__mobile-link--logout" onClick={handleLogout}>Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login"    className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>Sign In</Link>
                <Link to="/register" className="navbar__mobile-link navbar__mobile-link--primary" onClick={() => setMenuOpen(false)}>Create Account</Link>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile overlay */}
      {menuOpen && <div className="navbar__overlay" onClick={() => setMenuOpen(false)} />}
    </header>
  );
};

export default Navbar;
