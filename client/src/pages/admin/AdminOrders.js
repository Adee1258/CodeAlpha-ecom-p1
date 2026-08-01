/**
 * pages/admin/AdminOrders.js — Firestore Orders (Extreme Level)
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  MagnifyingGlassIcon, TruckIcon, CheckCircleIcon,
  ClockIcon, XCircleIcon, EyeIcon,
} from '@heroicons/react/24/outline';
import orderService from '../../services/orderService';
import Spinner    from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import toast      from 'react-hot-toast';
import './AdminPages.css';

const STATUS_OPTIONS = ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'];
const STATUS_BADGE   = {
  pending:    'badge-warning',
  confirmed:  'badge-info',
  processing: 'badge-info',
  shipped:    'badge-primary',
  delivered:  'badge-success',
  cancelled:  'badge-danger',
  refunded:   'badge-gray',
};
const STATUS_ICON = {
  pending:    '⏳',
  confirmed:  '✅',
  processing: '⚙️',
  shipped:    '🚚',
  delivered:  '📦',
  cancelled:  '❌',
  refunded:   '💰',
};

const AdminOrders = () => {
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [page,      setPage]      = useState(1);
  const [pages,     setPages]     = useState(1);
  const [total,     setTotal]     = useState(0);
  const [search,    setSearch]    = useState('');
  const [statusF,   setStatusF]   = useState('');
  const [selected,  setSelected]  = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [tracking,  setTracking]  = useState('');
  const [carrier,   setCarrier]   = useState('DHL');
  const [updating,  setUpdating]  = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await orderService.getAllOrders({ page, limit: 15 });
      let filtered = data.orders;
      if (search)  filtered = filtered.filter(o =>
        o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
        o.shippingAddress?.fullName?.toLowerCase().includes(search.toLowerCase())
      );
      if (statusF) filtered = filtered.filter(o => o.status === statusF);
      setOrders(filtered);
      setTotal(filtered.length);
      setPages(Math.ceil(filtered.length / 15) || 1);
    } finally { setLoading(false); }
  }, [page, search, statusF]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const openOrder = (order) => {
    setSelected(order);
    setNewStatus(order.status);
    setTracking(order.trackingNumber || '');
    setCarrier(order.carrier || 'DHL');
  };

  const handleUpdateStatus = async () => {
    setUpdating(true);
    try {
      await orderService.updateStatus(selected._id, { status: newStatus, trackingNumber: tracking, carrier });
      toast.success(`✅ Order updated to "${newStatus}"`);
      setSelected(prev => ({ ...prev, status: newStatus, trackingNumber: tracking, carrier }));
      fetchOrders();
    } catch { toast.error('Update failed'); }
    finally { setUpdating(false); }
  };

  const totalRevenue = orders.reduce((s, o) => o.status !== 'cancelled' ? s + (o.totalPrice || 0) : s, 0);

  return (
    <>
      <Helmet><title>Orders — Admin</title></Helmet>

      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Orders <span className="admin-count">({total})</span></h1>
          <p style={{ fontSize:13, color:'var(--color-text-muted)', marginTop:4 }}>
            Total Revenue: <strong style={{ color:'var(--color-primary)' }}>${totalRevenue.toFixed(2)}</strong>
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="admin-stats-row">
        {STATUS_OPTIONS.slice(0,4).map(s => (
          <div key={s} className="admin-stat-mini" style={{ cursor:'pointer' }} onClick={() => setStatusF(s===statusF?'':s)}>
            <span className="admin-stat-mini__icon">{STATUS_ICON[s]}</span>
            <div>
              <p className="admin-stat-mini__val">{orders.filter(o=>o.status===s).length}</p>
              <p className="admin-stat-mini__lbl">{s.charAt(0).toUpperCase()+s.slice(1)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <MagnifyingGlassIcon style={{ width:16, height:16 }} />
          <input type="search" className="form-control" placeholder="Search by order # or customer…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-control" value={statusF} style={{ maxWidth:180 }}
          onChange={e => { setStatusF(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{STATUS_ICON[s]} {s.charAt(0).toUpperCase()+s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? <Spinner fullScreen /> : orders.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontSize:56 }}>🛒</p>
          <h3>No orders yet</h3>
          <p>Orders will appear here when customers place them.</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td>
                      <strong style={{ color:'var(--color-primary)', fontSize:13 }}>
                        {o.orderNumber}
                      </strong>
                    </td>
                    <td>
                      <p style={{ fontWeight:600, fontSize:13 }}>
                        {o.shippingAddress?.fullName || 'N/A'}
                      </p>
                      <p style={{ fontSize:11, color:'var(--color-text-muted)' }}>
                        {o.shippingAddress?.city}, {o.shippingAddress?.country}
                      </p>
                    </td>
                    <td style={{ fontSize:12, color:'var(--color-text-muted)' }}>
                      {new Date(o.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                    </td>
                    <td>
                      <span className="badge badge-gray">{o.items?.length || 0} items</span>
                    </td>
                    <td>
                      <strong style={{ color:'var(--color-primary)', fontSize:14 }}>
                        ${o.totalPrice?.toFixed(2)}
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[o.status]||'badge-gray'}`}>
                        {STATUS_ICON[o.status]} {o.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${o.isPaid ? 'badge-success' : 'badge-warning'}`}>
                        {o.isPaid ? '💳 Paid' : '⏳ Pending'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => openOrder(o)}>
                        <EyeIcon style={{ width:13, height:13 }} /> Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      {/* Order Modal */}
      {selected && (
        <div className="admin-modal-overlay" onClick={() => setSelected(null)}>
          <div className="admin-modal card" onClick={e => e.stopPropagation()} style={{ maxWidth:640 }}>
            <div className="admin-modal__header">
              <h2>Order {selected.orderNumber}</h2>
              <span className={`badge ${STATUS_BADGE[selected.status]||'badge-gray'}`}>
                {STATUS_ICON[selected.status]} {selected.status}
              </span>
              <button className="admin-modal__close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="admin-modal__body">

              {/* Items */}
              <div style={{ marginBottom:20 }}>
                <p style={{ fontWeight:700, fontSize:12, color:'var(--color-text-muted)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.06em' }}>
                  Order Items
                </p>
                {selected.items?.map((item, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:'1px solid var(--color-border)' }}>
                    <img src={item.image||`https://placehold.co/40x40`} alt={item.name}
                      style={{ width:40, height:40, borderRadius:8, objectFit:'cover' }} />
                    <div style={{ flex:1 }}>
                      <p style={{ fontWeight:600, fontSize:13 }}>{item.name}</p>
                      {item.variant && <p style={{ fontSize:11, color:'var(--color-text-muted)' }}>{item.variant}</p>}
                    </div>
                    <p style={{ fontSize:13 }}>×{item.quantity}</p>
                    <p style={{ fontWeight:700, color:'var(--color-primary)' }}>${(item.price*item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              {/* Grid */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
                <div style={{ background:'var(--color-surface-2)', padding:14, borderRadius:10 }}>
                  <p style={{ fontWeight:700, fontSize:12, color:'var(--color-text-muted)', marginBottom:8, textTransform:'uppercase' }}>Ship To</p>
                  <p style={{ fontSize:13, lineHeight:1.8 }}>
                    <strong>{selected.shippingAddress?.fullName}</strong><br />
                    {selected.shippingAddress?.street}<br />
                    {selected.shippingAddress?.city}, {selected.shippingAddress?.state} {selected.shippingAddress?.zipCode}<br />
                    {selected.shippingAddress?.country}<br />
                    📞 {selected.shippingAddress?.phone}
                  </p>
                </div>
                <div style={{ background:'var(--color-surface-2)', padding:14, borderRadius:10 }}>
                  <p style={{ fontWeight:700, fontSize:12, color:'var(--color-text-muted)', marginBottom:8, textTransform:'uppercase' }}>Summary</p>
                  <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                    {[
                      ['Subtotal', `$${selected.itemsPrice?.toFixed(2)}`],
                      ['Shipping', selected.shippingPrice===0?'Free':`$${selected.shippingPrice?.toFixed(2)}`],
                      ['Tax',      `$${selected.taxPrice?.toFixed(2)}`],
                    ].map(([k,v]) => (
                      <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:13 }}>
                        <span style={{ color:'var(--color-text-muted)' }}>{k}</span><span>{v}</span>
                      </div>
                    ))}
                    <div style={{ display:'flex', justifyContent:'space-between', fontWeight:800, fontSize:16, borderTop:'1px solid var(--color-border)', paddingTop:8, marginTop:4 }}>
                      <span>Total</span>
                      <span style={{ color:'var(--color-primary)' }}>${selected.totalPrice?.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Update Status */}
              <div style={{ background:'linear-gradient(135deg,#f5f3ff,#eff6ff)', padding:16, borderRadius:10, border:'1px solid #e0e7ff' }}>
                <p style={{ fontWeight:700, fontSize:13, marginBottom:12, color:'var(--color-primary)' }}>
                  🔄 Update Order Status
                </p>
                <div className="admin-form-grid">
                  <div className="form-group">
                    <label className="form-label">New Status</label>
                    <select className="form-control" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{STATUS_ICON[s]} {s.charAt(0).toUpperCase()+s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Carrier</label>
                    <select className="form-control" value={carrier} onChange={e => setCarrier(e.target.value)}>
                      {['DHL','FedEx','UPS','USPS','BlueDart','Other'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group admin-form-grid__full">
                    <label className="form-label">Tracking Number</label>
                    <input type="text" className="form-control" placeholder="e.g. 1Z999AA10123456784"
                      value={tracking} onChange={e => setTracking(e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
            <div className="admin-modal__actions">
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Close</button>
              <button className="btn btn-primary" onClick={handleUpdateStatus} disabled={updating}>
                {updating ? <><span className="spinner spinner-sm" /> Updating…</> : '✅ Update Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminOrders;
