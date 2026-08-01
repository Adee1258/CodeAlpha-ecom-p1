/**
 * pages/customer/ProfilePage.js — User profile & password change
 */

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../../context/AuthContext';
import userService from '../../services/userService';
import api         from '../../services/api';
import toast       from 'react-hot-toast';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');
  const [saving,    setSaving]    = useState(false);

  // Profile form
  const [name,   setName]   = useState(user?.name  || '');
  const [phone,  setPhone]  = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user?.avatar?.url || '');

  // Password form
  const [currentPw, setCurrentPw] = useState('');
  const [newPw,     setNewPw]     = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name',  name);
      fd.append('phone', phone);
      if (avatar) fd.append('avatar', avatar);

      const { data } = await userService.updateProfile(fd);
      updateUser(data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPw !== confirmPw) { toast.error('New passwords do not match'); return; }
    if (newPw.length < 6)    { toast.error('Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: currentPw, newPassword: newPw });
      toast.success('Password changed successfully');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setSaving(false); }
  };

  return (
    <>
      <Helmet><title>My Profile — EcomStore</title></Helmet>

      <div className="page-header">
        <div className="container">
          <h1>My Profile</h1>
          <p>Manage your account settings</p>
        </div>
      </div>

      <div className="container profile-page">
        {/* Sidebar */}
        <aside className="profile-sidebar card">
          <div className="profile-sidebar__user">
            <img
              src={preview || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=120`}
              alt={user?.name}
              className="profile-sidebar__avatar"
            />
            <h3 className="profile-sidebar__name">{user?.name}</h3>
            <p className="profile-sidebar__email">{user?.email}</p>
            <span className={`badge ${user?.role === 'admin' ? 'badge-primary' : 'badge-success'}`}>
              {user?.role}
            </span>
          </div>
          <nav className="profile-sidebar__nav">
            {[
              { key: 'profile',  label: '👤 Profile Info' },
              { key: 'password', label: '🔒 Change Password' },
            ].map((t) => (
              <button
                key={t.key}
                className={`profile-sidebar__link ${activeTab === t.key ? 'active' : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="profile-content">
          {activeTab === 'profile' && (
            <div className="card profile-card">
              <h2>Profile Information</h2>
              <form onSubmit={handleProfileSave}>
                {/* Avatar */}
                <div className="profile-avatar-section">
                  <img
                    src={preview || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=100`}
                    alt="Avatar"
                    className="profile-avatar-preview"
                  />
                  <div>
                    <label className="btn btn-secondary btn-sm" htmlFor="avatar-upload" style={{ cursor: 'pointer' }}>
                      📷 Change Photo
                    </label>
                    <input id="avatar-upload" type="file" accept="image/*" style={{ display: 'none' }}
                      onChange={handleAvatarChange} />
                    <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
                      JPG, PNG, WebP — max 2MB
                    </p>
                  </div>
                </div>

                <div className="profile-form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="profile-name">Full Name</label>
                    <input id="profile-name" type="text" className="form-control"
                      value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="profile-email">Email</label>
                    <input id="profile-email" type="email" className="form-control" value={user?.email} disabled
                      style={{ opacity: 0.6 }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="profile-phone">Phone Number</label>
                    <input id="profile-phone" type="tel" className="form-control" placeholder="+1 234 567 8900"
                      value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="card profile-card">
              <h2>Change Password</h2>
              <form onSubmit={handlePasswordChange} style={{ maxWidth: '400px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="cur-pw">Current Password</label>
                  <input id="cur-pw" type="password" className="form-control"
                    value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-pw">New Password</label>
                  <input id="new-pw" type="password" className="form-control" placeholder="Min. 6 characters"
                    value={newPw} onChange={(e) => setNewPw(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="confirm-pw">Confirm New Password</label>
                  <input id="confirm-pw" type="password" className="form-control"
                    value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
