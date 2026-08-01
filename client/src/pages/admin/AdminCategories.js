/**
 * pages/admin/AdminCategories.js — Extreme Level Admin Categories
 */
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  PlusIcon, PencilSquareIcon, TrashIcon,
  CheckCircleIcon, XCircleIcon,
} from '@heroicons/react/24/outline';
import { DUMMY_CATEGORIES } from '../../data/dummyData';
import toast from 'react-hot-toast';
import './AdminPages.css';

const EMPTY = { name: '', description: '', sortOrder: 0, isActive: true };

const AdminCategories = () => {
  const [categories, setCategories] = useState(() => {
    try { return JSON.parse(localStorage.getItem('admin_categories')) || DUMMY_CATEGORIES; }
    catch { return DUMMY_CATEGORIES; }
  });
  const [showModal, setShowModal] = useState(false);
  const [editCat,   setEditCat]   = useState(null);
  const [form,      setForm]      = useState(EMPTY);
  const [saving,    setSaving]    = useState(false);

  const save = (cats) => {
    setCategories(cats);
    localStorage.setItem('admin_categories', JSON.stringify(cats));
  };

  const openCreate = () => { setEditCat(null); setForm(EMPTY); setShowModal(true); };
  const openEdit   = (c) => {
    setEditCat(c);
    setForm({ name: c.name, description: c.description||'', sortOrder: c.sortOrder||0, isActive: c.isActive!==false });
    setShowModal(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      if (editCat) {
        save(categories.map(c => c._id === editCat._id ? { ...c, ...form } : c));
        toast.success('✅ Category updated!');
      } else {
        const newCat = {
          ...form,
          _id: 'cat-' + Date.now(),
          slug: form.name.toLowerCase().replace(/\s+/g,'-'),
          productCount: 0,
          image: { url: `https://placehold.co/400x300/7c3aed/white?text=${encodeURIComponent(form.name)}` },
        };
        save([...categories, newCat]);
        toast.success('✅ Category created!');
      }
      setSaving(false);
      setShowModal(false);
    }, 500);
  };

  const handleDelete = (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    save(categories.filter(c => c._id !== id));
    toast.success('Category deleted');
  };

  const toggleActive = (id) => {
    const updated = categories.map(c => c._id === id ? { ...c, isActive: c.isActive === false } : c);
    save(updated);
    const cat = updated.find(c => c._id === id);
    toast.success(cat.isActive !== false ? '✅ Category Active' : '🚫 Category Hidden');
  };

  return (
    <>
      <Helmet><title>Categories — Admin</title></Helmet>

      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">
            Categories <span className="admin-count">({categories.length})</span>
          </h1>
          <p style={{ fontSize:13, color:'var(--color-text-muted)', marginTop:4 }}>
            Organize your product catalogue
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <PlusIcon style={{ width:16, height:16 }} /> Add Category
        </button>
      </div>

      {/* Stats */}
      <div className="admin-stats-row" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
        {[
          { label:'Total',   value:categories.length,                          icon:'📂', color:'#7c3aed' },
          { label:'Active',  value:categories.filter(c=>c.isActive!==false).length, icon:'✅', color:'#10b981' },
          { label:'Hidden',  value:categories.filter(c=>c.isActive===false).length, icon:'🚫', color:'#ef4444' },
        ].map(s => (
          <div key={s.label} className="admin-stat-mini">
            <span className="admin-stat-mini__icon">{s.icon}</span>
            <div>
              <p className="admin-stat-mini__val" style={{ color:s.color }}>{s.value}</p>
              <p className="admin-stat-mini__lbl">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="categories-admin-grid">
        {categories.map(cat => (
          <div key={cat._id} className="card category-admin-card">
            <div className="category-admin-card__image">
              {cat.image?.url
                ? <img src={cat.image.url} alt={cat.name} />
                : <span style={{ fontSize:40 }}>📦</span>
              }
              <div className="category-admin-card__overlay">
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(cat)}>
                  <PencilSquareIcon style={{ width:14, height:14 }} /> Edit
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cat._id, cat.name)}>
                  <TrashIcon style={{ width:14, height:14 }} /> Delete
                </button>
              </div>
            </div>
            <div className="category-admin-card__body">
              <h3>{cat.name}</h3>
              {cat.description && <p>{cat.description}</p>}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:8 }}>
                <span style={{ fontSize:12, color:'var(--color-text-muted)' }}>
                  {cat.productCount || 0} products
                </span>
                <button
                  className={`admin-toggle-btn ${cat.isActive!==false ? 'admin-toggle-btn--active' : 'admin-toggle-btn--hidden'}`}
                  onClick={() => toggleActive(cat._id)}
                >
                  {cat.isActive!==false
                    ? <><CheckCircleIcon style={{ width:12, height:12 }} /> Active</>
                    : <><XCircleIcon    style={{ width:12, height:12 }} /> Hidden</>
                  }
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal card" onClick={e => e.stopPropagation()} style={{ maxWidth:480 }}>
            <div className="admin-modal__header">
              <h2>{editCat ? '✏️ Edit Category' : '➕ Add Category'}</h2>
              <button className="admin-modal__close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-modal__body">
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input type="text" className="form-control" placeholder="e.g. Electronics"
                  value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} placeholder="Brief description…"
                  value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Sort Order</label>
                <input type="number" className="form-control" value={form.sortOrder}
                  onChange={e => setForm(p => ({ ...p, sortOrder: +e.target.value }))} />
              </div>
              <div className="form-group" style={{ display:'flex', alignItems:'center', gap:10, background:'var(--color-surface-2)', padding:'12px 16px', borderRadius:'var(--radius-md)' }}>
                <input type="checkbox" id="catActive" checked={form.isActive}
                  onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
                  style={{ width:18, height:18, accentColor:'#10b981' }} />
                <label htmlFor="catActive" style={{ margin:0, fontWeight:600, fontSize:14, cursor:'pointer' }}>
                  ✅ Active (visible on store)
                </label>
              </div>
              <div className="admin-modal__actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner spinner-sm" /> Saving…</> : `${editCat?'Update':'Create'} Category`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminCategories;
