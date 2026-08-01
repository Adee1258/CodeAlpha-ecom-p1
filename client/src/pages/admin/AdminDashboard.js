/**
 * pages/admin/AdminDashboard.js — Industry Level Dashboard
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  CurrencyDollarIcon, ShoppingCartIcon, CubeIcon,
  UsersIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon,
  ClockIcon, CheckCircleIcon, TruckIcon, XCircleIcon,
} from '@heroicons/react/24/outline';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';
import './AdminPages.css';

const STATUS_BADGE = {
  pending:    'badge-warning',
  confirmed:  'badge-info',
  processing: 'badge-info',
  shipped:    'badge-primary',
  delivered:  'badge-success',
  cancelled:  'badge-danger',
  refunded:   'badge-gray',
};

const STATUS_ICON = {
  pending: '⏳', confirmed: '✅', processing: '⚙️',
  shipped: '🚚', delivered: '📦', cancelled: '❌', refunded: '💰',
};

const AdminDashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboard()
      .then(({ data }) => setData(data.dashboard))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullScreen />;
  if (!data)   return <div className="alert alert-error">Failed to load dashboard.</div>;

  const { stats, recentOrders, lowStockProducts, topProducts } = data;

  const statCards = [
    {
      label: 'Total Revenue',
      value: `$${(stats.totalRevenue || 0).toFixed(2)}`,
      icon: CurrencyDollarIcon,
      color: '#7c3aed',
      bg: 'linear-gradient(135deg,#ede9fe,#ddd6fe)',
      change: '+12.5%',
      up: true,
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders || 0,
      icon: ShoppingCartIcon,
      color: '#f59e0b',
      bg: 'linear-gradient(135deg,#fef3c7,#fde68a)',
      change: '+8.2%',
      up: true,
    },
    {
      label: 'Total Products',
      value: stats.totalProducts || 0,
      icon: CubeIcon,
      color: '#10b981',
      bg: 'linear-gradient(135deg,#d1fae5,#a7f3d0)',
      change: '+4.1%',
      up: true,
    },
    {
      label: 'Total Users',
      value: stats.totalUsers || 0,
      icon: UsersIcon,
      color: '#3b82f6',
      bg: 'linear-gradient(135deg,#dbeafe,#bfdbfe)',
      change: '+18.7%',
      up: true,
    },
  ];

  return (
    <>
      <Helmet><title>Dashboard — Admin</title></Helmet>

      {/* Welcome */}
      <div className="dashboard-welcome">
        <div>
          <h1 className="admin-page-title">Welcome back, Admin! 👋</h1>
          <p style={{ fontSize:14, color:'var(--color-text-muted)', marginTop:4 }}>
            Here's what's happening with your store today.
          </p>
        </div>
        <div style={{ fontSize:13, color:'var(--color-text-muted)', display:'flex', alignItems:'center', gap:6 }}>
          <ClockIcon style={{ width:14, height:14 }} />
          {new Date().toLocaleDateString('en-US',{ weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="dashboard-stats">
        {statCards.map(s => (
          <div key={s.label} className="stat-card card">
            <div className="stat-card__icon" style={{ background: s.bg }}>
              <s.icon style={{ width:26, height:26, color: s.color }} />
            </div>
            <div style={{ flex:1 }}>
              <p className="stat-card__value" style={{ color: s.color }}>{s.value}</p>
              <p className="stat-card__label">{s.label}</p>
            </div>
            <div className={`stat-card__change ${s.up ? 'up' : 'down'}`}>
              {s.up
                ? <ArrowTrendingUpIcon style={{ width:14, height:14 }} />
                : <ArrowTrendingDownIcon style={{ width:14, height:14 }} />
              }
              {s.change}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="dashboard-quick-actions">
        <h3 style={{ fontSize:14, fontWeight:700, color:'var(--color-text-muted)', marginBottom:12, textTransform:'uppercase', letterSpacing:'0.06em' }}>
          Quick Actions
        </h3>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          {[
            { label:'Add Product',    to:'/admin/products',   color:'#7c3aed', icon:'📦' },
            { label:'Add Category',   to:'/admin/categories', color:'#f59e0b', icon:'📂' },
            { label:'View Orders',    to:'/admin/orders',     color:'#10b981', icon:'🛒' },
            { label:'Manage Users',   to:'/admin/users',      color:'#3b82f6', icon:'👥' },
            { label:'View Store',     to:'/',                 color:'#ec4899', icon:'🏪' },
          ].map(a => (
            <Link key={a.label} to={a.to}
              style={{
                display:'flex', alignItems:'center', gap:8, padding:'10px 18px',
                background:'var(--color-surface)', border:`1.5px solid ${a.color}30`,
                borderRadius:'var(--radius-lg)', fontSize:13, fontWeight:600,
                color: a.color, textDecoration:'none', transition:'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = `${a.color}10`}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}
            >
              <span style={{ fontSize:18 }}>{a.icon}</span>
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="dashboard-grid">

        {/* Recent Orders */}
        <div className="card dashboard-card">
          <div className="dashboard-card__header">
            <h3>🛒 Recent Orders</h3>
            <Link to="/admin/orders" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div style={{ padding:'32px', textAlign:'center', color:'var(--color-text-muted)' }}>
              <p style={{ fontSize:36, marginBottom:8 }}>🛒</p>
              <p>No orders yet</p>
            </div>
          ) : (
            <div className="table-wrapper" style={{ borderRadius:0, border:'none', boxShadow:'none', marginBottom:0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(o => (
                    <tr key={o._id}>
                      <td>
                        <strong style={{ color:'var(--color-primary)', fontSize:13 }}>
                          {o.orderNumber}
                        </strong>
                      </td>
                      <td style={{ fontSize:13 }}>
                        {o.shippingAddress?.fullName || o.user?.name || 'N/A'}
                      </td>
                      <td>
                        <strong style={{ color:'var(--color-primary)' }}>
                          ${o.totalPrice?.toFixed(2)}
                        </strong>
                      </td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[o.status]||'badge-gray'}`}>
                          {STATUS_ICON[o.status]} {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="card dashboard-card">
          <div className="dashboard-card__header">
            <h3>⚠️ Low Stock Alert</h3>
            <Link to="/admin/products" className="btn btn-secondary btn-sm">Manage</Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <div style={{ padding:'32px', textAlign:'center', color:'var(--color-text-muted)' }}>
              <CheckCircleIcon style={{ width:36, height:36, color:'var(--color-success)', margin:'0 auto 8px' }} />
              <p>All products well stocked!</p>
            </div>
          ) : (
            <div className="table-wrapper" style={{ borderRadius:0, border:'none', boxShadow:'none', marginBottom:0 }}>
              <table>
                <thead>
                  <tr><th>Product</th><th>SKU</th><th>Stock</th></tr>
                </thead>
                <tbody>
                  {lowStockProducts.map(p => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <img
                            src={p.images?.[0]?.url || `https://placehold.co/36x36`}
                            alt={p.name}
                            style={{ width:36, height:36, borderRadius:8, objectFit:'cover' }}
                          />
                          <span style={{ fontWeight:600, fontSize:13 }}>{p.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize:12, color:'var(--color-text-muted)' }}>{p.sku||'—'}</td>
                      <td>
                        <span className={`badge ${p.stock===0?'badge-danger':'badge-warning'}`}>
                          {p.stock===0 ? '❌ Out' : `⚠️ ${p.stock}`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Top Products */}
      {topProducts?.length > 0 && (
        <div className="card dashboard-card" style={{ marginTop:20 }}>
          <div className="dashboard-card__header">
            <h3>🏆 Top Products by Rating</h3>
            <Link to="/admin/products" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div className="top-products-list">
            {topProducts.map((p, i) => (
              <div key={p._id} className="top-product-item">
                <span className="top-product-item__rank">#{i+1}</span>
                <img
                  src={p.images?.[0]?.url||`https://placehold.co/48x48`}
                  alt={p.name}
                  style={{ width:48, height:48, borderRadius:10, objectFit:'cover' }}
                />
                <div className="top-product-item__info">
                  <p className="top-product-item__name">{p.name}</p>
                  <p className="top-product-item__price">
                    ${p.price?.toFixed(2)}
                    {p.isFeatured && <span className="badge badge-warning" style={{ marginLeft:6, fontSize:10 }}>⭐ Featured</span>}
                  </p>
                </div>
                <div className="top-product-item__sold">
                  <strong style={{ color:'#f59e0b' }}>⭐ {p.ratings?.average||0}</strong>
                  <span>{p.ratings?.count||0} reviews</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;
