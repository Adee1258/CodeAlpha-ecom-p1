/**
 * pages/admin/AdminProducts.js — Extreme Level Admin Products
 * Features: Feature toggle, search, filter, CRUD with dummy data
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  MagnifyingGlassIcon, PlusIcon, PencilSquareIcon,
  TrashIcon, StarIcon, EyeIcon, EyeSlashIcon,
  SparklesIcon, CheckCircleIcon, XCircleIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { DUMMY_PRODUCTS, DUMMY_CATEGORIES } from '../../data/dummyData';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';
import './AdminPages.css';

const EMPTY_FORM = {
  name: '', description: '', shortDescription: '', price: '',
  discountPrice: '', category: '', brand: '', stock: '',
  sku: '', isFeatured: false, isActive: true, tags: '',
};

const AdminProducts = () => {
  const [products,    setProducts]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('admin_products')) || DUMMY_PRODUCTS; }
    catch { return DUMMY_PRODUCTS; }
  });
  const [search,      setSearch]      = useState('');
  const [categoryF,   setCategoryF]   = useState('');
  const [statusF,     setStatusF]     = useState('');
  const [page,        setPage]        = useState(1);
  const [showModal,   setShowModal]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [saving,      setSaving]      = useState(false);
  const LIMIT = 12;

  const saveProducts = (prods) => {
    setProducts(prods);
    localStorage.setItem('admin_products', JSON.stringify(prods));
  };

  // Filter
  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !search || p.name.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q);
    const matchCat    = !categoryF || p.category?._id === categoryF || p.category?.name === categoryF;
    const matchStatus = !statusF
      || (statusF === 'featured' && p.isFeatured)
      || (statusF === 'active'   && p.isActive !== false)
      || (statusF === 'outstock' && p.stock === 0);
    return matchSearch && matchCat && matchStatus;
  });

  const total  = filtered.length;
  const pages  = Math.ceil(total / LIMIT) || 1;
  const paged  = filtered.slice((page-1)*LIMIT, page*LIMIT);

  const openCreate = () => { setEditProduct(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit   = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name, description: p.description || '',
      shortDescription: p.shortDescription || '',
      price: p.price, discountPrice: p.discountPrice || '',
      category: p.category?._id || p.category?.name || '',
      brand: p.brand || '', stock: p.stock, sku: p.sku || '',
      isFeatured: p.isFeatured || false, isActive: p.isActive !== false,
      tags: p.tags?.join(', ') || '',
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      if (editProduct) {
        const updated = products.map(p => p._id === editProduct._id
          ? { ...p, ...form, price: +form.price, discountPrice: +form.discountPrice || 0, stock: +form.stock,
              tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) }
          : p
        );
        saveProducts(updated);
        toast.success('✅ Product updated!');
      } else {
        const newProd = {
          ...form,
          _id: 'p-' + Date.now(),
          slug: form.name.toLowerCase().replace(/\s+/g, '-'),
          price: +form.price, discountPrice: +form.discountPrice || 0,
          stock: +form.stock,
          tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
          images: [{ url: `https://placehold.co/400x400/7c3aed/white?text=${encodeURIComponent(form.name.slice(0,10))}`, alt: form.name }],
          ratings: { average: 0, count: 0 },
          category: DUMMY_CATEGORIES.find(c => c._id === form.category || c.name === form.category) || { _id: form.category, name: form.category },
        };
        saveProducts([newProd, ...products]);
        toast.success('✅ Product created!');
      }
      setSaving(false);
      setShowModal(false);
    }, 600);
  };

  const handleDelete = (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    saveProducts(products.filter(p => p._id !== id));
    toast.success('Product deleted');
  };

  const toggleFeatured = (id) => {
    const updated = products.map(p =>
      p._id === id ? { ...p, isFeatured: !p.isFeatured } : p
    );
    saveProducts(updated);
    const prod = updated.find(p => p._id === id);
    toast.success(prod.isFeatured ? '⭐ Product Featured!' : 'Removed from Featured');
  };

  const toggleActive = (id) => {
    const updated = products.map(p =>
      p._id === id ? { ...p, isActive: p.isActive === false } : p
    );
    saveProducts(updated);
    const prod = updated.find(p => p._id === id);
    toast.success(prod.isActive !== false ? '✅ Product Activated' : '🚫 Product Hidden');
  };

  return (
    <>
      <Helmet><title>Products — Admin</title></Helmet>

      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">
            Products
            <span className="admin-count"> ({total})</span>
          </h1>
          <p style={{ fontSize:13, color:'var(--color-text-muted)', marginTop:4 }}>
            Manage your product catalogue
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <PlusIcon style={{ width:16, height:16 }} /> Add Product
        </button>
      </div>

      {/* Stats row */}
      <div className="admin-stats-row">
        {[
          { label:'Total',    value: products.length,                          color:'#6366f1', icon:'📦' },
          { label:'Featured', value: products.filter(p=>p.isFeatured).length,  color:'#f59e0b', icon:'⭐' },
          { label:'In Stock', value: products.filter(p=>p.stock>0).length,     color:'#10b981', icon:'✅' },
          { label:'Out Stock',value: products.filter(p=>p.stock===0).length,   color:'#ef4444', icon:'❌' },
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

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <MagnifyingGlassIcon style={{ width:16, height:16 }} />
          <input type="search" className="form-control" placeholder="Search products, brand, SKU…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-control" value={categoryF} style={{ maxWidth:180 }}
          onChange={e => { setCategoryF(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {DUMMY_CATEGORIES.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="form-control" value={statusF} style={{ maxWidth:160 }}
          onChange={e => { setStatusF(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="featured">⭐ Featured</option>
          <option value="active">✅ Active</option>
          <option value="outstock">❌ Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Featured</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'var(--color-text-muted)' }}>No products found</td></tr>
            ) : paged.map(p => (
              <tr key={p._id}>
                <td>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <img
                      src={p.images?.[0]?.url || `https://placehold.co/48x48/f1f5f9/94a3b8?text=${p.name?.slice(0,2)}`}
                      alt={p.name}
                      style={{ width:48, height:48, borderRadius:10, objectFit:'cover', flexShrink:0, border:'1.5px solid var(--color-border)' }}
                    />
                    <div>
                      <p style={{ fontWeight:700, fontSize:13 }}>{p.name}</p>
                      <p style={{ fontSize:11, color:'var(--color-text-muted)' }}>
                        {p.sku ? `SKU: ${p.sku}` : p.brand || ''}
                      </p>
                      {p.ratings?.count > 0 && (
                        <div style={{ display:'flex', alignItems:'center', gap:3, marginTop:2 }}>
                          <StarSolid style={{ width:11, height:11, color:'#f59e0b' }} />
                          <span style={{ fontSize:11, color:'var(--color-text-muted)' }}>{p.ratings.average} ({p.ratings.count})</span>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <span className="badge badge-info" style={{ fontSize:11 }}>
                    {p.category?.name || '—'}
                  </span>
                </td>
                <td>
                  <p style={{ fontWeight:700, fontSize:14 }}>${p.price?.toFixed(2)}</p>
                  {p.discountPrice > 0 && (
                    <p style={{ fontSize:11, color:'var(--color-danger)', textDecoration:'line-through' }}>
                      ${p.price?.toFixed(2)} → <span style={{ textDecoration:'none', color:'var(--color-success)' }}>${p.discountPrice?.toFixed(2)}</span>
                    </p>
                  )}
                </td>
                <td>
                  <span className={`badge ${p.stock === 0 ? 'badge-danger' : p.stock <= 5 ? 'badge-warning' : 'badge-success'}`}>
                    {p.stock} units
                  </span>
                </td>
                <td>
                  <button
                    className={`admin-toggle-btn ${p.isFeatured ? 'admin-toggle-btn--on' : ''}`}
                    onClick={() => toggleFeatured(p._id)}
                    title={p.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
                  >
                    {p.isFeatured
                      ? <StarSolid style={{ width:16, height:16, color:'#f59e0b' }} />
                      : <StarIcon  style={{ width:16, height:16 }} />
                    }
                    {p.isFeatured ? 'Featured' : 'Feature'}
                  </button>
                </td>
                <td>
                  <button
                    className={`admin-toggle-btn ${p.isActive !== false ? 'admin-toggle-btn--active' : 'admin-toggle-btn--hidden'}`}
                    onClick={() => toggleActive(p._id)}
                  >
                    {p.isActive !== false
                      ? <><CheckCircleIcon style={{ width:14, height:14 }} /> Active</>
                      : <><XCircleIcon    style={{ width:14, height:14 }} /> Hidden</>
                    }
                  </button>
                </td>
                <td>
                  <div style={{ display:'flex', gap:6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)} title="Edit">
                      <PencilSquareIcon style={{ width:14, height:14 }} />
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id, p.name)} title="Delete">
                      <TrashIcon style={{ width:14, height:14 }} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      {/* Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal card" onClick={e => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editProduct ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
              <button className="admin-modal__close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-modal__body">
              <div className="admin-form-grid">
                <div className="form-group admin-form-grid__full">
                  <label className="form-label">Product Name *</label>
                  <input name="name" type="text" className="form-control" placeholder="e.g. Wireless Headphones Pro"
                    value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select name="category" className="form-control" value={form.category} onChange={handleChange} required>
                    <option value="">Select category</option>
                    {DUMMY_CATEGORIES.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input name="brand" type="text" className="form-control" placeholder="e.g. Apple, Samsung"
                    value={form.brand} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price ($) *</label>
                  <input name="price" type="number" step="0.01" min="0" className="form-control"
                    placeholder="0.00" value={form.price} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount Price ($)</label>
                  <input name="discountPrice" type="number" step="0.01" min="0" className="form-control"
                    placeholder="0.00 (leave empty for no discount)" value={form.discountPrice} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock *</label>
                  <input name="stock" type="number" min="0" className="form-control"
                    placeholder="0" value={form.stock} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">SKU</label>
                  <input name="sku" type="text" className="form-control" placeholder="e.g. PROD-001"
                    value={form.sku} onChange={handleChange} />
                </div>
                <div className="form-group admin-form-grid__full">
                  <label className="form-label">Short Description</label>
                  <input name="shortDescription" type="text" className="form-control"
                    placeholder="Brief product summary (max 300 chars)" value={form.shortDescription} onChange={handleChange} />
                </div>
                <div className="form-group admin-form-grid__full">
                  <label className="form-label">Full Description *</label>
                  <textarea name="description" className="form-control" rows={4}
                    placeholder="Detailed product description…" value={form.description} onChange={handleChange} required />
                </div>
                <div className="form-group admin-form-grid__full">
                  <label className="form-label">Tags (comma separated)</label>
                  <input name="tags" type="text" className="form-control"
                    placeholder="wireless, bluetooth, audio, premium" value={form.tags} onChange={handleChange} />
                </div>
                <div className="form-group" style={{ display:'flex', alignItems:'center', gap:10, background:'var(--color-surface-2)', padding:'12px 16px', borderRadius:'var(--radius-md)' }}>
                  <input type="checkbox" id="isFeatured" name="isFeatured" checked={form.isFeatured} onChange={handleChange}
                    style={{ width:18, height:18, accentColor:'#f59e0b' }} />
                  <label htmlFor="isFeatured" style={{ margin:0, fontWeight:600, fontSize:14, cursor:'pointer' }}>
                    ⭐ Mark as Featured Product
                  </label>
                </div>
                <div className="form-group" style={{ display:'flex', alignItems:'center', gap:10, background:'var(--color-surface-2)', padding:'12px 16px', borderRadius:'var(--radius-md)' }}>
                  <input type="checkbox" id="isActive" name="isActive" checked={form.isActive} onChange={handleChange}
                    style={{ width:18, height:18, accentColor:'#10b981' }} />
                  <label htmlFor="isActive" style={{ margin:0, fontWeight:600, fontSize:14, cursor:'pointer' }}>
                    ✅ Active (visible on store)
                  </label>
                </div>
              </div>
              <div className="admin-modal__actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner spinner-sm" /> Saving…</> : `${editProduct ? 'Update' : 'Create'} Product`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminProducts;
