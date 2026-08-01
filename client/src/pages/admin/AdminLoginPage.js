/**
 * pages/admin/AdminLoginPage.js — Secure Admin Login
 * URL: /admin-portal
 * Credentials: superadmin / Admin@Ecom#2024
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  LockClosedIcon, EyeIcon, EyeSlashIcon,
  ShieldCheckIcon, UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AdminLoginPage.css';

// Hardcoded admin credentials — change these for production
const ADMIN_CREDENTIALS = {
  username: 'superadmin',
  password: 'Admin@Ecom#2024',
};

const AdminLoginPage = () => {
  const { isAuth, isAdmin, login } = useAuth();
  const navigate = useNavigate();

  const [username,   setUsername]   = useState('');
  const [password,   setPassword]   = useState('');
  const [showPw,     setShowPw]     = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [attempts,   setAttempts]   = useState(0);
  const [locked,     setLocked]     = useState(false);
  const [countdown,  setCountdown]  = useState(0);

  useEffect(() => {
    if (isAuth && isAdmin) navigate('/admin', { replace: true });
  }, [isAuth, isAdmin, navigate]);

  // Lockout countdown
  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(t);
    } else if (countdown === 0 && locked) {
      setLocked(false);
      setAttempts(0);
    }
  }, [countdown, locked]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (locked) return;
    setError('');

    // Check hardcoded admin credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setLoading(true);

      // Create admin user object directly — no Firebase needed
      const adminUser = {
        _id:    'admin-superuser-001',
        name:   'Super Admin',
        email:  'admin@ecomstore.com',
        role:   'admin',
        avatar: { url: 'https://ui-avatars.com/api/?name=Super+Admin&background=7c3aed&color=fff&bold=true' },
        phone:  '',
      };

      // Store in localStorage directly
      const token = btoa(JSON.stringify({ id: adminUser._id, role: 'admin', exp: Date.now() + 30*24*60*60*1000 }));
      localStorage.setItem('token', token);
      localStorage.setItem('uid',   adminUser._id);
      localStorage.setItem('adminUser', JSON.stringify(adminUser));

      // Update AuthContext
      const result = await login('__admin_bypass__', '__admin_bypass__', 'bypass', adminUser, token);
      setLoading(false);
      toast.success('Welcome, Super Admin! 👑');
      navigate('/admin', { replace: true });
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 3) {
        setLocked(true);
        setCountdown(30);
        setError('Too many failed attempts. Locked for 30 seconds.');
      } else {
        setError(`Invalid credentials. ${3 - newAttempts} attempt(s) remaining.`);
      }
    }
  };

  return (
    <>
      <Helmet><title>Admin Portal — EcomStore</title></Helmet>
      <div className="admin-login-page">

        {/* Background grid */}
        <div className="admin-login-bg">
          <div className="admin-login-bg__grid" />
          <div className="admin-login-bg__blob admin-login-bg__blob--1" />
          <div className="admin-login-bg__blob admin-login-bg__blob--2" />
        </div>

        <div className="admin-login-wrap">

          {/* Left branding */}
          <div className="admin-login-left">
            <div className="admin-login-left__logo">
              <div className="admin-login-left__logo-icon">
                <ShieldCheckIcon />
              </div>
              <div>
                <h1>EcomStore</h1>
                <p>Admin Portal</p>
              </div>
            </div>
            <h2 className="admin-login-left__title">
              Secure Admin<br />
              <span>Control Center</span>
            </h2>
            <p className="admin-login-left__sub">
              Manage your entire store from one powerful dashboard. Full control over products, orders, users, and analytics.
            </p>
            <div className="admin-login-left__features">
              {[
                { icon: '📊', text: 'Real-time Dashboard Analytics' },
                { icon: '📦', text: 'Complete Product Management'   },
                { icon: '🛒', text: 'Order Tracking & Management'   },
                { icon: '👥', text: 'User & Role Management'        },
                { icon: '📂', text: 'Category Organization'         },
                { icon: '🔒', text: 'Secure Access Control'         },
              ].map(({ icon, text }) => (
                <div key={text} className="admin-login-left__feature">
                  <span>{icon}</span>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right form */}
          <div className="admin-login-right">
            <div className="admin-login-card">

              <div className="admin-login-card__header">
                <div className="admin-login-card__shield">
                  <LockClosedIcon />
                </div>
                <h2>Admin Sign In</h2>
                <p>Authorized personnel only</p>
              </div>

              {/* Credentials hint */}
              <div className="admin-login-hint">
                <p>🔑 <strong>Username:</strong> superadmin</p>
                <p>🔑 <strong>Password:</strong> Admin@Ecom#2024</p>
              </div>

              {error && (
                <div className="alert alert-error" style={{ display:'flex', gap:8 }}>
                  <LockClosedIcon style={{ width:16, height:16, flexShrink:0 }} />
                  {error}
                </div>
              )}

              {locked && (
                <div className="admin-login-locked">
                  <LockClosedIcon style={{ width:20, height:20 }} />
                  <p>Account locked. Try again in <strong>{countdown}s</strong></p>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">
                    <UserCircleIcon style={{ width:15, height:15, display:'inline', marginRight:6 }} />
                    Username
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter admin username"
                    value={username}
                    onChange={e => { setUsername(e.target.value); setError(''); }}
                    autoComplete="username"
                    disabled={locked}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <LockClosedIcon style={{ width:15, height:15, display:'inline', marginRight:6 }} />
                    Password
                  </label>
                  <div className="auth-password-wrap">
                    <input
                      type={showPw ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Enter admin password"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(''); }}
                      autoComplete="current-password"
                      disabled={locked}
                      required
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPw(s => !s)}
                    >
                      {showPw ? <EyeSlashIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg btn-full admin-login-btn"
                  disabled={loading || locked}
                >
                  {loading ? (
                    <><span className="spinner spinner-sm" /> Authenticating…</>
                  ) : (
                    <><ShieldCheckIcon style={{ width:18, height:18 }} /> Access Admin Panel</>
                  )}
                </button>
              </form>

              <div className="admin-login-card__footer">
                <a href="/" style={{ color:'var(--color-text-muted)', fontSize:13 }}>
                  ← Back to Store
                </a>
                <span style={{ fontSize:12, color:'var(--color-text-light)' }}>
                  🔒 Secured Connection
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminLoginPage;
