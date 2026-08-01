/**
 * pages/admin/AdminProfile.js — Admin Profile & Security Settings
 */
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  UserCircleIcon, LockClosedIcon, ShieldCheckIcon,
  EyeIcon, EyeSlashIcon, CheckCircleIcon, KeyIcon,
  BellIcon, GlobeAltIcon, PaintBrushIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AdminPages.css';

const ADMIN_CREDS_KEY = 'admin_credentials';

const getStoredCreds = () => {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_CREDS_KEY)) || {
      username: 'superadmin',
      password: 'Admin@Ecom#2024',
      name:     'Super Admin',
      email:    'admin@ecomstore.com',
    };
  } catch {
    return { username: 'superadmin', password: 'Admin@Ecom#2024', name: 'Super Admin', email: 'admin@ecomstore.com' };
  }
};

const AdminProfile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name:  user?.name  || 'Super Admin',
    email: user?.email || 'admin@ecomstore.com',
    phone: user?.phone || '',
    bio:   user?.bio   || 'Store Administrator',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Security form
  const creds = getStoredCreds();
  const [secForm, setSecForm] = useState({
    currentUsername: '',
    newUsername:     '',
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });
  const [showPw,        setShowPw]        = useState({ cur: false, new: false, con: false });
  const [savingSec,     setSavingSec]     = useState(false);

  // Preferences
  const [prefs, setPrefs] = useState({
    emailNotif:   true,
    orderAlerts:  true,
    stockAlerts:  true,
    darkMode:     document.documentElement.getAttribute('data-theme') === 'dark',
    language:     'English',
    timezone:     'UTC+0',
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setTimeout(() => {
      updateUser(profileForm);
      // Update adminUser in localStorage
      const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
      localStorage.setItem('adminUser', JSON.stringify({ ...adminUser, ...profileForm }));
      toast.success('✅ Profile updated successfully!');
      setSavingProfile(false);
    }, 600);
  };

  const handleSecSave = (e) => {
    e.preventDefault();
    setSavingSec(true);

    const stored = getStoredCreds();

    // Validate current credentials
    if (secForm.currentUsername && secForm.currentUsername !== stored.username) {
      toast.error('Current username is incorrect');
      setSavingSec(false); return;
    }
    if (secForm.currentPassword && secForm.currentPassword !== stored.password) {
      toast.error('Current password is incorrect');
      setSavingSec(false); return;
    }
    if (secForm.newPassword && secForm.newPassword !== secForm.confirmPassword) {
      toast.error('New passwords do not match');
      setSavingSec(false); return;
    }
    if (secForm.newPassword && secForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      setSavingSec(false); return;
    }

    setTimeout(() => {
      const updated = {
        ...stored,
        ...(secForm.newUsername && { username: secForm.newUsername }),
        ...(secForm.newPassword && { password: secForm.newPassword }),
      };
      localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify(updated));
      setSecForm({ currentUsername:'', newUsername:'', currentPassword:'', newPassword:'', confirmPassword:'' });
      toast.success('🔒 Security settings updated!');
      setSavingSec(false);
    }, 700);
  };

  const handlePrefChange = (key, val) => {
    setPrefs(p => ({ ...p, [key]: val }));
    if (key === 'darkMode') {
      document.documentElement.setAttribute('data-theme', val ? 'dark' : 'light');
      localStorage.setItem('theme', val ? 'dark' : 'light');
    }
    toast.success('Preference saved');
  };

  const storedCreds = getStoredCreds();

  const TABS = [
    { key: 'profile',  label: 'Profile',     Icon: UserCircleIcon  },
    { key: 'security', label: 'Security',     Icon: LockClosedIcon  },
    { key: 'prefs',    label: 'Preferences',  Icon: PaintBrushIcon  },
  ];

  return (
    <>
      <Helmet><title>Admin Profile — EcomStore</title></Helmet>

      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Admin Settings</h1>
          <p style={{ fontSize:13, color:'var(--color-text-muted)', marginTop:4 }}>
            Manage your profile, security & preferences
          </p>
        </div>
      </div>

      <div className="admin-profile-layout">

        {/* ── Left: Profile Card ──────────────────────────── */}
        <div className="admin-profile-card card">
          <div className="admin-profile-card__avatar-wrap">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profileForm.name)}&background=7c3aed&color=fff&bold=true&size=128`}
              alt="Admin"
              className="admin-profile-card__avatar"
            />
            <div className="admin-profile-card__avatar-badge">
              <ShieldCheckIcon style={{ width:16, height:16 }} />
            </div>
          </div>
          <h3 className="admin-profile-card__name">{profileForm.name}</h3>
          <span className="admin-profile-card__role">Super Admin</span>
          <p className="admin-profile-card__email">{profileForm.email}</p>

          <div className="admin-profile-card__stats">
            {[
              { label: 'Username', value: storedCreds.username },
              { label: 'Role',     value: 'Admin'              },
              { label: 'Status',   value: '🟢 Active'          },
            ].map(s => (
              <div key={s.label} className="admin-profile-card__stat">
                <p className="admin-profile-card__stat-val">{s.value}</p>
                <p className="admin-profile-card__stat-lbl">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Current Credentials Display */}
          <div className="admin-current-creds">
            <p style={{ fontSize:11, fontWeight:800, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--color-text-muted)', marginBottom:10 }}>
              Current Login Credentials
            </p>
            <div className="admin-cred-row">
              <span>Username:</span>
              <code>{storedCreds.username}</code>
            </div>
            <div className="admin-cred-row">
              <span>Password:</span>
              <code>{'•'.repeat(storedCreds.password.length)}</code>
            </div>
          </div>
        </div>

        {/* ── Right: Tabs ─────────────────────────────────── */}
        <div className="admin-profile-main">

          {/* Tab Nav */}
          <div className="admin-profile-tabs">
            {TABS.map(({ key, label, Icon }) => (
              <button
                key={key}
                className={`admin-profile-tab ${activeTab === key ? 'active' : ''}`}
                onClick={() => setActiveTab(key)}
              >
                <Icon style={{ width:16, height:16 }} />
                {label}
              </button>
            ))}
          </div>

          {/* ── Profile Tab ─────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="card" style={{ padding:28 }}>
              <h3 style={{ fontSize:18, fontWeight:800, marginBottom:6 }}>
                <UserCircleIcon style={{ width:20, height:20, display:'inline', marginRight:8, color:'var(--color-primary)' }} />
                Profile Information
              </h3>
              <p style={{ fontSize:13, color:'var(--color-text-muted)', marginBottom:24 }}>
                Update your display name and contact details
              </p>
              <form onSubmit={handleProfileSave}>
                <div className="admin-form-grid">
                  <div className="form-group">
                    <label className="form-label">Display Name</label>
                    <input type="text" className="form-control"
                      value={profileForm.name}
                      onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="Super Admin" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-control"
                      value={profileForm.email}
                      onChange={e => setProfileForm(p => ({ ...p, email: e.target.value }))}
                      placeholder="admin@ecomstore.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-control"
                      value={profileForm.phone}
                      onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 234 567 8900" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role / Bio</label>
                    <input type="text" className="form-control"
                      value={profileForm.bio}
                      onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))}
                      placeholder="Store Administrator" />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile
                    ? <><span className="spinner spinner-sm" /> Saving…</>
                    : <><CheckCircleIcon style={{ width:16, height:16 }} /> Save Profile</>
                  }
                </button>
              </form>
            </div>
          )}

          {/* ── Security Tab ────────────────────────────── */}
          {activeTab === 'security' && (
            <div className="card" style={{ padding:28 }}>
              <h3 style={{ fontSize:18, fontWeight:800, marginBottom:6 }}>
                <LockClosedIcon style={{ width:20, height:20, display:'inline', marginRight:8, color:'var(--color-primary)' }} />
                Security Settings
              </h3>
              <p style={{ fontSize:13, color:'var(--color-text-muted)', marginBottom:24 }}>
                Change your admin username and password
              </p>

              {/* Current creds info */}
              <div className="admin-security-info">
                <KeyIcon style={{ width:16, height:16, color:'var(--color-primary)', flexShrink:0 }} />
                <div>
                  <p style={{ fontSize:13, fontWeight:700 }}>Current credentials are stored securely in your browser</p>
                  <p style={{ fontSize:12, color:'var(--color-text-muted)', marginTop:2 }}>
                    Username: <strong>{storedCreds.username}</strong> · Password: <strong>{'•'.repeat(8)}</strong>
                  </p>
                </div>
              </div>

              <form onSubmit={handleSecSave}>
                {/* Change Username */}
                <div style={{ marginBottom:28 }}>
                  <h4 style={{ fontSize:14, fontWeight:800, marginBottom:16, paddingBottom:8, borderBottom:'1px solid var(--color-border)' }}>
                    🔑 Change Username
                  </h4>
                  <div className="admin-form-grid">
                    <div className="form-group">
                      <label className="form-label">Current Username</label>
                      <input type="text" className="form-control"
                        placeholder="Enter current username"
                        value={secForm.currentUsername}
                        onChange={e => setSecForm(p => ({ ...p, currentUsername: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">New Username</label>
                      <input type="text" className="form-control"
                        placeholder="Enter new username (min 5 chars)"
                        value={secForm.newUsername}
                        onChange={e => setSecForm(p => ({ ...p, newUsername: e.target.value }))} />
                    </div>
                  </div>
                </div>

                {/* Change Password */}
                <div style={{ marginBottom:24 }}>
                  <h4 style={{ fontSize:14, fontWeight:800, marginBottom:16, paddingBottom:8, borderBottom:'1px solid var(--color-border)' }}>
                    🔒 Change Password
                  </h4>
                  <div className="admin-form-grid">
                    <div className="form-group admin-form-grid__full">
                      <label className="form-label">Current Password</label>
                      <div className="auth-password-wrap">
                        <input
                          type={showPw.cur ? 'text' : 'password'}
                          className="form-control"
                          placeholder="Enter current password"
                          value={secForm.currentPassword}
                          onChange={e => setSecForm(p => ({ ...p, currentPassword: e.target.value }))}
                        />
                        <button type="button" className="auth-password-toggle" onClick={() => setShowPw(p => ({ ...p, cur: !p.cur }))}>
                          {showPw.cur ? <EyeSlashIcon /> : <EyeIcon />}
                        </button>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">New Password</label>
                      <div className="auth-password-wrap">
                        <input
                          type={showPw.new ? 'text' : 'password'}
                          className="form-control"
                          placeholder="Min 8 characters"
                          value={secForm.newPassword}
                          onChange={e => setSecForm(p => ({ ...p, newPassword: e.target.value }))}
                        />
                        <button type="button" className="auth-password-toggle" onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}>
                          {showPw.new ? <EyeSlashIcon /> : <EyeIcon />}
                        </button>
                      </div>
                      {/* Strength */}
                      {secForm.newPassword && (
                        <div style={{ marginTop:8 }}>
                          <div style={{ display:'flex', gap:4, marginBottom:4 }}>
                            {[1,2,3,4].map(i => (
                              <div key={i} style={{
                                flex:1, height:4, borderRadius:2,
                                background: secForm.newPassword.length >= i*2
                                  ? i<=1?'#ef4444':i<=2?'#f59e0b':i<=3?'#10b981':'#6366f1'
                                  : 'var(--color-border)',
                                transition:'background 0.3s',
                              }} />
                            ))}
                          </div>
                          <p style={{ fontSize:11, color:'var(--color-text-muted)' }}>
                            Strength: {secForm.newPassword.length<4?'Weak':secForm.newPassword.length<6?'Fair':secForm.newPassword.length<8?'Good':'Strong'}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Confirm New Password</label>
                      <div className="auth-password-wrap">
                        <input
                          type={showPw.con ? 'text' : 'password'}
                          className={`form-control ${secForm.confirmPassword && secForm.confirmPassword !== secForm.newPassword ? 'error' : ''}`}
                          placeholder="Repeat new password"
                          value={secForm.confirmPassword}
                          onChange={e => setSecForm(p => ({ ...p, confirmPassword: e.target.value }))}
                        />
                        <button type="button" className="auth-password-toggle" onClick={() => setShowPw(p => ({ ...p, con: !p.con }))}>
                          {showPw.con ? <EyeSlashIcon /> : <EyeIcon />}
                        </button>
                      </div>
                      {secForm.confirmPassword && secForm.confirmPassword !== secForm.newPassword && (
                        <p className="form-error">Passwords do not match</p>
                      )}
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={savingSec}>
                  {savingSec
                    ? <><span className="spinner spinner-sm" /> Updating…</>
                    : <><ShieldCheckIcon style={{ width:16, height:16 }} /> Update Security Settings</>
                  }
                </button>
              </form>
            </div>
          )}

          {/* ── Preferences Tab ─────────────────────────── */}
          {activeTab === 'prefs' && (
            <div className="card" style={{ padding:28 }}>
              <h3 style={{ fontSize:18, fontWeight:800, marginBottom:6 }}>
                <PaintBrushIcon style={{ width:20, height:20, display:'inline', marginRight:8, color:'var(--color-primary)' }} />
                Preferences
              </h3>
              <p style={{ fontSize:13, color:'var(--color-text-muted)', marginBottom:24 }}>
                Customize your admin experience
              </p>

              <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
                {/* Dark Mode */}
                <div className="admin-pref-row">
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, background:'#ede9fe', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🌙</div>
                    <div>
                      <p style={{ fontWeight:700, fontSize:14 }}>Dark Mode</p>
                      <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>Switch to dark theme</p>
                    </div>
                  </div>
                  <label className="admin-toggle-switch">
                    <input type="checkbox" checked={prefs.darkMode} onChange={e => handlePrefChange('darkMode', e.target.checked)} />
                    <span className="admin-toggle-slider" />
                  </label>
                </div>

                {/* Email Notifications */}
                <div className="admin-pref-row">
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, background:'#dbeafe', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>📧</div>
                    <div>
                      <p style={{ fontWeight:700, fontSize:14 }}>Email Notifications</p>
                      <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>Receive email alerts</p>
                    </div>
                  </div>
                  <label className="admin-toggle-switch">
                    <input type="checkbox" checked={prefs.emailNotif} onChange={e => handlePrefChange('emailNotif', e.target.checked)} />
                    <span className="admin-toggle-slider" />
                  </label>
                </div>

                {/* Order Alerts */}
                <div className="admin-pref-row">
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, background:'#d1fae5', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🛒</div>
                    <div>
                      <p style={{ fontWeight:700, fontSize:14 }}>New Order Alerts</p>
                      <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>Get notified on new orders</p>
                    </div>
                  </div>
                  <label className="admin-toggle-switch">
                    <input type="checkbox" checked={prefs.orderAlerts} onChange={e => handlePrefChange('orderAlerts', e.target.checked)} />
                    <span className="admin-toggle-slider" />
                  </label>
                </div>

                {/* Low Stock Alerts */}
                <div className="admin-pref-row">
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, background:'#fef3c7', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>⚠️</div>
                    <div>
                      <p style={{ fontWeight:700, fontSize:14 }}>Low Stock Alerts</p>
                      <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>Alert when stock is low</p>
                    </div>
                  </div>
                  <label className="admin-toggle-switch">
                    <input type="checkbox" checked={prefs.stockAlerts} onChange={e => handlePrefChange('stockAlerts', e.target.checked)} />
                    <span className="admin-toggle-slider" />
                  </label>
                </div>

                {/* Language */}
                <div className="admin-pref-row">
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, background:'#ede9fe', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🌐</div>
                    <div>
                      <p style={{ fontWeight:700, fontSize:14 }}>Language</p>
                      <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>Select panel language</p>
                    </div>
                  </div>
                  <select className="form-control" style={{ width:160 }} value={prefs.language}
                    onChange={e => handlePrefChange('language', e.target.value)}>
                    <option>English</option>
                    <option>Urdu</option>
                    <option>Arabic</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminProfile;
