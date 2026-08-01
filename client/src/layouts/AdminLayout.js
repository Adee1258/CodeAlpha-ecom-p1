/**
 * layouts/AdminLayout.js — Industry Level Admin Panel
 */
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChartBarIcon, CubeIcon, TagIcon, ShoppingCartIcon,
  UsersIcon, Bars3Icon, XMarkIcon, ArrowLeftOnRectangleIcon,
  ShieldCheckIcon, BellIcon, MagnifyingGlassIcon,
  ChevronRightIcon, HomeIcon, SunIcon, MoonIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import useScrollTop from '../hooks/useScrollTop';
import './AdminLayout.css';

const NAV_ITEMS = [
  { path: '/admin',            label: 'Dashboard',  Icon: ChartBarIcon,     exact: true,  badge: null  },
  { path: '/admin/products',   label: 'Products',   Icon: CubeIcon,         exact: false, badge: null  },
  { path: '/admin/categories', label: 'Categories', Icon: TagIcon,          exact: false, badge: null  },
  { path: '/admin/orders',     label: 'Orders',     Icon: ShoppingCartIcon, exact: false, badge: 'new' },
  { path: '/admin/users',      label: 'Users',      Icon: UsersIcon,        exact: false, badge: null  },
  { path: '/admin/profile',    label: 'Profile',    Icon: UserCircleIcon,   exact: false, badge: null  },
];

const AdminLayout = ({ children }) => {
  const { user, logout }              = useAuth();
  const { pathname }                  = useLocation();
  const navigate                      = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode,    setDarkMode]    = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');
  useScrollTop();

  const handleLogout = () => {
    logout();
    navigate('/admin-portal');
  };

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const isActive = (path, exact) =>
    exact ? pathname === path : pathname.startsWith(path);

  const currentPage = NAV_ITEMS.find(n => isActive(n.path, n.exact))?.label || 'Admin';

  return (
    <div className={`admin-layout ${sidebarOpen ? 'sidebar-open' : ''}`}>

      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>

        {/* Logo */}
        <div className="admin-sidebar__logo">
          <div className="admin-sidebar__logo-icon">
            <ShieldCheckIcon />
          </div>
          <div className="admin-sidebar__logo-text">
            <span className="admin-sidebar__logo-name">EcomStore</span>
            <span className="admin-sidebar__logo-sub">Admin Portal</span>
          </div>
          <button className="admin-sidebar__close" onClick={() => setSidebarOpen(false)}>
            <XMarkIcon style={{ width:20, height:20 }} />
          </button>
        </div>

        {/* Admin profile */}
        <div className="admin-sidebar__profile">
          <img
            src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name||'A')}&background=7c3aed&color=fff&bold=true`}
            alt={user?.name}
            className="admin-sidebar__profile-img"
          />
          <div className="admin-sidebar__profile-info">
            <p className="admin-sidebar__profile-name">{user?.name || 'Admin'}</p>
            <span className="admin-sidebar__profile-role">Super Admin</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="admin-sidebar__nav">
          <p className="admin-sidebar__nav-label">Main Menu</p>
          {NAV_ITEMS.map(({ path, label, Icon, exact, badge }) => (
            <Link
              key={path}
              to={path}
              className={`admin-sidebar__link ${isActive(path, exact) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <div className="admin-sidebar__link-icon">
                <Icon />
              </div>
              <span className="admin-sidebar__link-label">{label}</span>
              {badge === 'new' && <span className="admin-sidebar__badge">New</span>}
              {isActive(path, exact) && <ChevronRightIcon className="admin-sidebar__link-arrow" />}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="admin-sidebar__footer">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-sidebar__link admin-sidebar__link--store"
          >
            <div className="admin-sidebar__link-icon"><HomeIcon /></div>
            <span className="admin-sidebar__link-label">View Store</span>
          </a>
          <button className="admin-sidebar__link admin-sidebar__link--logout" onClick={handleLogout}>
            <div className="admin-sidebar__link-icon"><ArrowLeftOnRectangleIcon /></div>
            <span className="admin-sidebar__link-label">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="admin-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main ──────────────────────────────────────────────────── */}
      <div className="admin-main">

        {/* Topbar */}
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button className="admin-topbar__menu-btn" onClick={() => setSidebarOpen(true)}>
              <Bars3Icon style={{ width:22, height:22 }} />
            </button>
            <div className="admin-topbar__breadcrumb">
              <Link to="/admin" className="admin-topbar__breadcrumb-home">
                <ChartBarIcon style={{ width:14, height:14 }} />
              </Link>
              <ChevronRightIcon style={{ width:14, height:14, color:'#64748b' }} />
              <span>{currentPage}</span>
            </div>
          </div>

          <div className="admin-topbar__right">
            {/* Dark mode */}
            <button className="admin-topbar__icon-btn" onClick={toggleDark} title="Toggle theme">
              {darkMode
                ? <SunIcon  style={{ width:18, height:18 }} />
                : <MoonIcon style={{ width:18, height:18 }} />
              }
            </button>

            {/* Notifications */}
            <button className="admin-topbar__icon-btn admin-topbar__notif-btn" title="Notifications">
              <BellIcon style={{ width:18, height:18 }} />
              <span className="admin-topbar__notif-dot" />
            </button>

            {/* User */}
            <div className="admin-topbar__user">
              <img
                src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name||'A')}&background=7c3aed&color=fff&bold=true`}
                alt={user?.name}
                className="admin-topbar__avatar"
              />
              <div className="admin-topbar__user-info">
                <span className="admin-topbar__user-name">{user?.name || 'Admin'}</span>
                <span className="admin-topbar__user-role">Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
