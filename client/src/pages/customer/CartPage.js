/**
 * pages/customer/CartPage.js — Extreme Edition
 * New: Coupon code, free shipping progress bar, animated empty state
 */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  TagIcon, CheckCircleIcon, TruckIcon, TrashIcon,
  ShoppingBagIcon, ArrowRightIcon, TicketIcon,
} from '@heroicons/react/24/outline';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import CartItem    from '../../components/cart/CartItem';
import toast       from 'react-hot-toast';
import './CartPage.css';

const VALID_COUPONS = {
  'SAVE10':  { pct: 10, label: '10% off' },
  'SAVE20':  { pct: 20, label: '20% off' },
  'WELCOME': { pct: 15, label: '15% welcome discount' },
};

const CartPage = () => {
  const { items, itemsPrice, shippingPrice, taxPrice, totalPrice, clearCart } = useCart();
  const { isAuth } = useAuth();
  const navigate   = useNavigate();

  const [couponInput,    setCouponInput]    = useState('');
  const [appliedCoupon,  setAppliedCoupon]  = useState(null);
  const [couponError,    setCouponError]    = useState('');

  const FREE_SHIPPING_THRESHOLD = 50;
  const toFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - itemsPrice);
  const shippingProgress = Math.min(100, (itemsPrice / FREE_SHIPPING_THRESHOLD) * 100);

  const couponDiscount = appliedCoupon
    ? Math.round(itemsPrice * (appliedCoupon.pct / 100) * 100) / 100
    : 0;
  const finalTotal = Math.round((totalPrice - couponDiscount) * 100) / 100;

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) { setCouponError('Please enter a coupon code.'); return; }
    if (VALID_COUPONS[code]) {
      setAppliedCoupon({ code, ...VALID_COUPONS[code] });
      setCouponError('');
      toast.success(`Coupon "${code}" applied — ${VALID_COUPONS[code].label}!`);
    } else {
      setCouponError('Invalid coupon code. Try SAVE10, SAVE20, or WELCOME.');
      setAppliedCoupon(null);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    toast.success('Coupon removed');
  };

  const handleCheckout = () => {
    if (!isAuth) navigate('/login?redirect=/checkout');
    else         navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <>
        <Helmet><title>Cart — EcomStore</title></Helmet>
        <div className="cart-empty-state">
          <div className="cart-empty-state__icon">
            <ShoppingBagIcon />
          </div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet. Start shopping!</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Browse Products <ArrowRightIcon style={{ width:18, height:18 }} />
          </Link>
          <div className="cart-empty-state__suggestions">
            <Link to="/products?featured=true" className="btn btn-secondary btn-sm">✨ Featured</Link>
            <Link to="/products?sort=popular"  className="btn btn-secondary btn-sm">🔥 Popular</Link>
            <Link to="/products?sort=newest"   className="btn btn-secondary btn-sm">🆕 New Arrivals</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet><title>{'Cart (' + items.length + ') — EcomStore'}</title></Helmet>

      <div className="page-header">
        <div className="container">
          <h1>Shopping Cart</h1>
          <p>{items.length} {items.length === 1 ? 'item' : 'items'}</p>
        </div>
      </div>

      <div className="container cart-page">

        {/* ── Items ─────────────────────────────────────────── */}
        <div className="cart-items card">

          {/* Free Shipping Progress */}
          <div className="cart-shipping-progress">
            <div className="cart-shipping-progress__header">
              <TruckIcon style={{ width:16, height:16, color: shippingProgress >= 100 ? 'var(--color-success)' : 'var(--color-text-muted)' }} />
              {shippingProgress >= 100 ? (
                <span className="cart-shipping-progress__msg cart-shipping-progress__msg--done">
                  🎉 You've unlocked <strong>FREE shipping!</strong>
                </span>
              ) : (
                <span className="cart-shipping-progress__msg">
                  Add <strong>${toFreeShipping.toFixed(2)}</strong> more for free shipping
                </span>
              )}
            </div>
            <div className="progress-bar">
              <div className="progress-bar__fill" style={{ width: `${shippingProgress}%` }} />
            </div>
          </div>

          <div className="cart-items__header">
            <span>Product</span>
            <span style={{ marginLeft:'auto', marginRight:16 }}>Qty</span>
            <span style={{ minWidth:80, textAlign:'right' }}>Subtotal</span>
            <span style={{ width:30 }} />
          </div>

          {items.map(item => (
            <CartItem key={`${item.product._id}-${item.variant}`} item={item} />
          ))}

          <div className="cart-items__footer">
            <button className="btn btn-secondary btn-sm" onClick={clearCart}>
              <TrashIcon style={{ width:14, height:14 }} /> Clear Cart
            </button>
            <Link to="/products" className="btn btn-secondary btn-sm">
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* ── Summary ───────────────────────────────────────── */}
        <aside className="cart-summary card">
          <h2 className="cart-summary__title">Order Summary</h2>

          {/* Coupon Code */}
          <div className="coupon-box">
            {appliedCoupon ? (
              <div style={{ display:'flex', alignItems:'center', gap:10, width:'100%' }}>
                <CheckCircleIcon style={{ width:18, height:18, color:'var(--color-success)', flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:700, color:'var(--color-success)' }}>
                    "{appliedCoupon.code}" applied
                  </p>
                  <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>
                    -{appliedCoupon.label}
                  </p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={removeCoupon}>Remove</button>
              </div>
            ) : (
              <>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Coupon code"
                  value={couponInput}
                  onChange={e => { setCouponInput(e.target.value); setCouponError(''); }}
                  onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                  style={{ textTransform:'uppercase', letterSpacing:'0.06em' }}
                />
                <button className="btn btn-outline-primary btn-sm" onClick={applyCoupon} style={{ whiteSpace:'nowrap' }}>
                  <TagIcon style={{ width:14, height:14 }} /> Apply
                </button>
              </>
            )}
          </div>
          {couponError && (
            <p style={{ fontSize:12, color:'var(--color-danger)', marginTop:-8, marginBottom:8 }}>
              {couponError}
            </p>
          )}

          {/* Hint: available coupons */}
          {!appliedCoupon && (
            <div className="cart-coupon-hint">
              <TicketIcon style={{ width:13, height:13 }} />
              Try: <strong>SAVE10</strong>, <strong>SAVE20</strong>, <strong>WELCOME</strong>
            </div>
          )}

          <div className="cart-summary__rows">
            <div className="cart-summary__row">
              <span>Subtotal</span>
              <span>${itemsPrice.toFixed(2)}</span>
            </div>
            {appliedCoupon && (
              <div className="cart-summary__row" style={{ color:'var(--color-success)' }}>
                <span>Discount ({appliedCoupon.pct}%)</span>
                <span>-${couponDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="cart-summary__row">
              <span>Shipping</span>
              <span>
                {shippingPrice === 0
                  ? <span className="badge badge-success">Free</span>
                  : `$${shippingPrice.toFixed(2)}`
                }
              </span>
            </div>
            {shippingPrice > 0 && toFreeShipping > 0 && (
              <div className="cart-summary__hint">
                Add ${toFreeShipping.toFixed(2)} more for free shipping
              </div>
            )}
            <div className="cart-summary__row">
              <span>Tax (8%)</span>
              <span>${taxPrice.toFixed(2)}</span>
            </div>
          </div>

          <div className="cart-summary__divider" />

          <div className="cart-summary__total">
            <span>Total</span>
            <span>${finalTotal.toFixed(2)}</span>
          </div>

          <button className="btn btn-primary btn-lg btn-full" onClick={handleCheckout}>
            Proceed to Checkout →
          </button>

          <div className="cart-summary__secure">
            <CheckCircleIcon style={{ width:13, height:13 }} /> SSL encrypted &amp; secure checkout
          </div>

          {/* Accepted payments */}
          <div className="cart-summary__payments">
            {['VISA','MC','PAYPAL','STRIPE','AMEX'].map(b => (
              <span key={b} className="cart-summary__payment-badge">{b}</span>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
};

export default CartPage;
