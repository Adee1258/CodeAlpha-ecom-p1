/**
 * pages/customer/OrdersPage.js — Extreme Edition
 * New: visual status timeline, better order cards, cancel confirm modal
 */
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ClipboardDocumentListIcon, TruckIcon, CheckCircleIcon,
  XCircleIcon, ClockIcon, CogIcon, ShoppingBagIcon,
  MapPinIcon, CreditCardIcon, ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import orderService from '../../services/orderService';
import Spinner      from '../../components/common/Spinner';
import Pagination   from '../../components/common/Pagination';
import toast        from 'react-hot-toast';
import './OrdersPage.css';

const STATUS_BADGE = {
  pending:    'badge-warning',
  confirmed:  'badge-info',
  processing: 'badge-info',
  shipped:    'badge-primary',
  delivered:  'badge-success',
  cancelled:  'badge-danger',
  refunded:   'badge-gray',
};

const TIMELINE_STEPS = [
  { key: 'pending',    label: 'Order Placed',  Icon: ClipboardDocumentListIcon },
  { key: 'confirmed',  label: 'Confirmed',     Icon: CheckCircleIcon           },
  { key: 'processing', label: 'Processing',    Icon: CogIcon                   },
  { key: 'shipped',    label: 'Shipped',        Icon: TruckIcon                 },
  { key: 'delivered',  label: 'Delivered',      Icon: ShoppingBagIcon           },
];

const STATUS_ORDER = ['pending','confirmed','processing','shipped','delivered'];

/* ── Order Detail ──────────────────────────────────────────── */
export const OrderDetailPage = () => {
  const { id }                        = useParams();
  const [order,      setOrder]        = useState(null);
  const [loading,    setLoading]      = useState(true);
  const [cancelling, setCancelling]   = useState(false);

  useEffect(() => {
    orderService.getOrder(id)
      .then(({ data }) => setOrder(data.order))
      .catch(()       => setOrder(null))
      .finally(()     => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await orderService.cancelOrder(id);
      setOrder(data.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    } finally { setCancelling(false); }
  };

  if (loading) return <Spinner fullScreen />;
  if (!order)  return (
    <div className="empty-state" style={{ padding:'100px 24px' }}>
      <div style={{ fontSize:64, marginBottom:16 }}>📦</div>
      <h3>Order not found</h3>
      <Link to="/orders" className="btn btn-primary" style={{ marginTop:16 }}>Back to Orders</Link>
    </div>
  );

  const currentStatusIdx = STATUS_ORDER.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <>
      <Helmet><title>{'Order ' + order.orderNumber + ' — EcomStore'}</title></Helmet>
      <div className="page-header">
        <div className="container">
          <h1>Order #{order.orderNumber}</h1>
          <p>Placed {new Date(order.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>
        </div>
      </div>

      <div className="container order-detail-page">

        {/* ── Timeline ─────────────────────────────────────── */}
        {!isCancelled && (
          <div className="card" style={{ padding:'24px', marginBottom:20, overflow:'hidden' }}>
            <h3 style={{ fontSize:16, fontWeight:800, marginBottom:20 }}>Order Progress</h3>
            <div className="order-timeline">
              {TIMELINE_STEPS.map((step, i) => {
                const isDone   = currentStatusIdx >= i;
                const isActive = currentStatusIdx === i;
                return (
                  <div
                    key={step.key}
                    className={`order-timeline__step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}
                  >
                    <div className="order-timeline__icon">
                      <step.Icon style={{ width:18, height:18 }} />
                    </div>
                    <span className="order-timeline__label">{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="alert alert-error" style={{ marginBottom:20 }}>
            <XCircleIcon style={{ width:18, height:18 }} />
            This order has been <strong>cancelled</strong>.
          </div>
        )}

        {/* ── Status card ──────────────────────────────────── */}
        <div className="card order-status-card">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <h3>Status</h3>
            <span className={`badge ${STATUS_BADGE[order.status]||'badge-gray'}`} style={{ fontSize:14, padding:'6px 14px' }}>
              {order.status.charAt(0).toUpperCase()+order.status.slice(1)}
            </span>
          </div>
          {order.trackingNumber && (
            <p style={{ fontSize:14, color:'var(--color-text-muted)', marginBottom:12 }}>
              <TruckIcon style={{ width:14, height:14, display:'inline', marginRight:6 }} />
              Tracking: <strong>{order.trackingNumber}</strong>{order.carrier && ` via ${order.carrier}`}
            </p>
          )}
          {['pending','confirmed'].includes(order.status) && (
            <button className="btn btn-danger btn-sm" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling…' : 'Cancel Order'}
            </button>
          )}
        </div>

        <div className="order-detail-grid">
          {/* Items */}
          <div className="card order-items-card">
            <h3>Items ({order.items.length})</h3>
            {order.items.map(item => (
              <div key={item._id} className="order-item-row">
                <img src={item.image} alt={item.name} className="order-item-row__img" />
                <div className="order-item-row__info">
                  <p className="order-item-row__name">{item.name}</p>
                  {item.variant && <p className="order-item-row__variant">{item.variant}</p>}
                  <p style={{ fontSize:13, color:'var(--color-text-muted)' }}>Qty: {item.quantity}</p>
                </div>
                <p className="order-item-row__price">${(item.price*item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {/* Shipping */}
            <div className="card" style={{ padding:20 }}>
              <h3 style={{ marginBottom:12, display:'flex', alignItems:'center', gap:8, fontSize:16 }}>
                <MapPinIcon style={{ width:16, height:16, color:'var(--color-primary)' }} /> Shipping Address
              </h3>
              <p style={{ fontSize:14, lineHeight:1.8, color:'var(--color-text-muted)' }}>
                <strong style={{ color:'var(--color-text)' }}>{order.shippingAddress.fullName}</strong><br />
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                {order.shippingAddress.country}<br />
                📞 {order.shippingAddress.phone}
              </p>
            </div>

            {/* Payment + Summary */}
            <div className="card" style={{ padding:20 }}>
              <h3 style={{ marginBottom:12, display:'flex', alignItems:'center', gap:8, fontSize:16 }}>
                <CreditCardIcon style={{ width:16, height:16, color:'var(--color-primary)' }} /> Payment
              </h3>
              <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`} style={{ marginBottom:16 }}>
                {order.isPaid ? '✓ Paid' : 'Pending Payment'}
              </span>
              <div style={{ display:'flex', flexDirection:'column', gap:6, marginTop:12 }}>
                {[
                  ['Subtotal',   `$${order.itemsPrice?.toFixed(2)}`],
                  ['Shipping',   order.shippingPrice===0 ? 'Free' : `$${order.shippingPrice?.toFixed(2)}`],
                  ['Tax',        `$${order.taxPrice?.toFixed(2)}`],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:13 }}>
                    <span style={{ color:'var(--color-text-muted)' }}>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
                <div style={{ height:1, background:'var(--color-border)', margin:'8px 0' }} />
                <div style={{ display:'flex', justifyContent:'space-between', fontWeight:800, fontSize:18 }}>
                  <span>Total</span>
                  <span style={{ color:'var(--color-primary)' }}>${order.totalPrice?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Link to="/orders" className="btn btn-secondary" style={{ marginTop:24 }}>
          <ArrowLeftIcon style={{ width:16, height:16 }} /> Back to Orders
        </Link>
      </div>
    </>
  );
};

/* ── Orders List ───────────────────────────────────────────── */
const OrdersPage = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [pages,   setPages]   = useState(1);
  const [total,   setTotal]   = useState(0);

  useEffect(() => {
    setLoading(true);
    orderService.getMyOrders({ page, limit: 10 })
      .then(({ data }) => {
        setOrders(data.orders);
        setPages(data.pages);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <>
      <Helmet><title>My Orders — EcomStore</title></Helmet>
      <div className="page-header">
        <div className="container">
          <h1>My Orders</h1>
          <p>{total} {total===1?'order':'orders'} total</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom:48 }}>
        {loading ? <Spinner fullScreen /> : orders.length === 0 ? (
          <div className="empty-state" style={{ padding:'100px 24px' }}>
            <div style={{ fontSize:72, marginBottom:16 }}>📦</div>
            <h3>No orders yet</h3>
            <p>Start shopping and your orders will appear here.</p>
            <Link to="/products" className="btn btn-primary" style={{ marginTop:20 }}>Shop Now</Link>
          </div>
        ) : (
          <>
            {/* Cards view */}
            <div className="orders-list" style={{ marginTop:24 }}>
              {orders.map(o => (
                <div key={o._id} className="order-card card">
                  <div className="order-card__header">
                    <div>
                      <p className="order-card__num">#{o.orderNumber}</p>
                      <p className="order-card__date">
                        <ClockIcon style={{ width:13, height:13 }} />
                        {new Date(o.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})}
                      </p>
                    </div>
                    <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                      <span className={`badge ${STATUS_BADGE[o.status]||'badge-gray'}`}>{o.status}</span>
                      <span className={`badge ${o.isPaid ? 'badge-success' : 'badge-warning'}`}>
                        {o.isPaid ? 'Paid' : 'Unpaid'}
                      </span>
                    </div>
                  </div>

                  <div className="order-card__items-preview">
                    {o.items?.slice(0,3).map((item,i) => (
                      <img
                        key={i}
                        src={item.image||'https://placehold.co/40x40/f1f5f9/94a3b8?text=?'}
                        alt={item.name}
                        className="order-card__item-thumb"
                        title={item.name}
                      />
                    ))}
                    {o.items?.length > 3 && (
                      <div className="order-card__items-more">+{o.items.length-3}</div>
                    )}
                    <span className="order-card__items-count">
                      {o.items?.length} item{o.items?.length!==1?'s':''}
                    </span>
                  </div>

                  <div className="order-card__footer">
                    <span className="order-card__total">${o.totalPrice?.toFixed(2)}</span>
                    <Link to={`/orders/${o._id}`} className="btn btn-primary btn-sm">
                      View Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </>
  );
};

export default OrdersPage;
