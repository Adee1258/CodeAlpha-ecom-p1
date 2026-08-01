/**
 * pages/auth/RegisterPage.js — Premium Two-Panel Register
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ShoppingBagIcon, EyeIcon, EyeSlashIcon,
  GiftIcon, CurrencyDollarIcon, HeartIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import './AuthPages.css';

const FEATURES = [
  { Icon: GiftIcon,          title: 'Welcome Bonus',    sub: '10% off your first order'        },
  { Icon: CurrencyDollarIcon,title: 'Exclusive Deals',  sub: 'Member-only prices every day'    },
  { Icon: HeartIcon,         title: 'Save Favourites',  sub: 'Wishlist synced across devices'  },
];

const RegisterPage = () => {
  const { register, isAuth } = useAuth();
  const navigate = useNavigate();

  const [form,  setForm]  = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSub] = useState(false);
  const [error, setError]   = useState('');

  useEffect(() => { if (isAuth) navigate('/', { replace: true }); }, [isAuth, navigate]);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strengthLabel = ['', 'Weak', 'Fair', 'Strong'][strength];

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.name || !form.email || !form.password) { setError('All fields are required.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setSub(true);
    const result = await register({ name: form.name, email: form.email, password: form.password });
    if (!result.success) setError(result.message || 'Registration failed.');
    setSub(false);
  };

  return (
    <>
      <Helmet><title>Create Account — EcomStore</title></Helmet>
      <div className="auth-page">

        {/* ── Left Panel ─────────────────────────────────── */}
        <div className="auth-left">
          {/* Floating particles */}
          <div className="auth-particles">
            {Array.from({length:8}).map((_,i) => (
              <div key={i} className="auth-particle" style={{
                width:  `${8+i*3}px`,
                height: `${8+i*3}px`,
                top:    `${10+i*10}%`,
                left:   `${5+i*11}%`,
                animationDelay:   `${i*0.8}s`,
                animationDuration:`${5+i*0.6}s`,
              }} />
            ))}
          </div>
          <Link to="/" className="auth-left__logo">
            <div className="auth-left__logo-icon"><ShoppingBagIcon /></div>
            <span>EcomStore</span>
          </Link>
          <h2 className="auth-left__title">
            Join <span>50,000+</span><br />Happy Shoppers
          </h2>
          <p className="auth-left__sub">
            Create a free account and unlock exclusive deals, faster checkout, and personalised recommendations.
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

        {/* ── Right Panel ─────────────────────────────────── */}
        <div className="auth-right">
          <div className="auth-card">
            <div className="auth-card__header">
              <h1 className="auth-card__title">Create account</h1>
              <p className="auth-card__subtitle">It's free and only takes a minute</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Social signup */}
            <div className="social-login">
              <button type="button" className="social-btn social-btn--google" onClick={async () => {
                setSub(true);
                const result = await register(null, 'google');
                if (!result?.success) setError(result?.message || 'Google signup failed');
                setSub(false);
              }}>
                <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Sign up with Google
              </button>
              <button type="button" className="social-btn social-btn--facebook" onClick={() => alert('Facebook OAuth — connect your backend!')}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                Sign up with Facebook
              </button>
            </div>

            <div className="auth-divider">or create with email</div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="name">Full Name</label>
                <input id="name" name="name" type="text" className="form-control"
                  placeholder="John Doe" value={form.name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email Address</label>
                <input id="email" name="email" type="email" className="form-control"
                  placeholder="you@example.com" value={form.email} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <div className="auth-password-wrap">
                  <input id="password" name="password" type={showPw ? 'text' : 'password'}
                    className="form-control" placeholder="Min. 6 characters"
                    value={form.password} onChange={onChange} required />
                  <button type="button" className="auth-password-toggle"
                    onClick={() => setShowPw((s) => !s)} aria-label="Toggle password">
                    {showPw ? <EyeSlashIcon /> : <EyeIcon />}
                  </button>
                </div>
                {form.password && (
                  <div className="auth-strength">
                    <div className="auth-strength__bars">
                      {[1,2,3].map((s) => (
                        <div key={s} className={`auth-strength__bar-seg ${strength >= s ? `filled-${strength}` : ''}`} />
                      ))}
                    </div>
                    <span className="auth-strength__label">Strength: <strong>{strengthLabel}</strong></span>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirm">Confirm Password</label>
                <input id="confirm" name="confirm" type={showPw ? 'text' : 'password'}
                  className={`form-control ${form.confirm && form.confirm !== form.password ? 'error' : ''}`}
                  placeholder="Re-enter password" value={form.confirm} onChange={onChange} required />
                {form.confirm && form.confirm !== form.password && (
                  <p className="form-error">Passwords do not match</p>
                )}
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}
                style={{ marginTop: 8 }}>
                {submitting ? 'Creating account…' : 'Create Free Account →'}
              </button>
            </form>

            <p className="auth-card__switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisterPage;
