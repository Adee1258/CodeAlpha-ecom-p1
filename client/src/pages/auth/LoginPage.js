/**
 * pages/auth/LoginPage.js — Extreme Edition
 * New: Google/Facebook social login UI, animated background particles
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ShoppingBagIcon, EyeIcon, EyeSlashIcon,
  TruckIcon, ShieldCheckIcon, StarIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import './AuthPages.css';

const FEATURES = [
  { Icon: TruckIcon,       title: 'Free Shipping',  sub: 'On all orders over $50'      },
  { Icon: ShieldCheckIcon, title: 'Secure Checkout', sub: 'SSL encrypted transactions'  },
  { Icon: StarIcon,        title: '50K+ Products',  sub: 'Curated just for you'         },
];

const LoginPage = () => {
  const { login, isAuth, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirect = new URLSearchParams(location.search).get('redirect') || '/';

  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [showPw,     setShowPw]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  useEffect(() => {
    if (isAuth) navigate(isAdmin ? '/admin' : redirect, { replace: true });
  }, [isAuth, navigate, redirect, isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setSubmitting(true);
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message || 'Invalid email or password.');
    } else {
      navigate(result.role === 'admin' ? '/admin' : redirect, { replace: true });
    }
    setSubmitting(false);
  };

  return (
    <>
      <Helmet><title>Sign In — EcomStore</title></Helmet>
      <div className="auth-page">

        {/* ── Left Decorative Panel ──────────────────────── */}
        <div className="auth-left">
          {/* Floating particles */}
          <div className="auth-particles">
            {Array.from({length:8}).map((_,i) => (
              <div key={i} className="auth-particle" style={{
                width:  `${8+Math.random()*16}px`,
                height: `${8+Math.random()*16}px`,
                top:    `${10+Math.random()*80}%`,
                left:   `${5+Math.random()*90}%`,
                animationDelay:   `${Math.random()*6}s`,
                animationDuration:`${5+Math.random()*5}s`,
              }} />
            ))}
          </div>
          <Link to="/" className="auth-left__logo">
            <div className="auth-left__logo-icon"><ShoppingBagIcon /></div>
            <span>EcomStore</span>
          </Link>
          <h2 className="auth-left__title">
            Welcome<br />Back to <span>EcomStore</span>
          </h2>
          <p className="auth-left__sub">
            Sign in to access your orders, wishlist, and exclusive member deals.
          </p>
          <div className="auth-left__features">
            {FEATURES.map(({ Icon, title, sub }) => (
              <div key={title} className="auth-left__feature">
                <div className="auth-left__feature-icon"><Icon /></div>
                <div>
                  <p className="auth-left__feature-title">{title}</p>
                  <p className="auth-left__feature-sub">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Form Panel ───────────────────────────── */}
        <div className="auth-right">
          <div className="auth-card">
            <div className="auth-card__header">
              <h1 className="auth-card__title">Sign in</h1>
              <p className="auth-card__subtitle">Enter your credentials to continue</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Social Login */}
            <div className="social-login">
              <button type="button" className="social-btn social-btn--google" onClick={async () => {
                setSubmitting(true);
                const result = await login(null, null, 'google');
                if (result?.success) navigate(result.role === 'admin' ? '/admin' : redirect, { replace: true });
                setSubmitting(false);
              }}>
                <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </button>
              <button type="button" className="social-btn social-btn--facebook" onClick={() => alert('Facebook OAuth — connect your backend!')}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                Continue with Facebook
              </button>
            </div>

            <div className="auth-divider">or sign in with email</div>

            {/* Demo credentials */}
            <div className="auth-demo-creds">
              <p><strong>Demo Credentials</strong></p>
              <p>Admin: <code>admin@ecomstore.com</code> / <code>Admin@123456</code></p>
              <p>User:  <code>customer@ecomstore.com</code> / <code>Customer@123456</code></p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email Address</label>
                <input
                  id="email" type="email" className="form-control"
                  placeholder="you@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email" required
                />
              </div>

              <div className="form-group">
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                  <label className="form-label" htmlFor="password" style={{ margin:0 }}>Password</label>
                  <Link to="/forgot-password" className="auth-card__forgot">Forgot password?</Link>
                </div>
                <div className="auth-password-wrap">
                  <input
                    id="password" type={showPw ? 'text' : 'password'} className="form-control"
                    placeholder="••••••••" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password" required
                  />
                  <button type="button" className="auth-password-toggle"
                    onClick={() => setShowPw((s) => !s)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}>
                    {showPw ? <EyeSlashIcon /> : <EyeIcon />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}
                style={{ marginTop: 8 }}>
                {submitting ? 'Signing in…' : 'Sign In →'}
              </button>
            </form>

            <p className="auth-card__switch">
              Don't have an account? <Link to="/register">Create one free</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
