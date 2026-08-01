/**
 * pages/customer/CheckoutPage.js — Checkout: shipping address + order summary + place order
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  TruckIcon, ShieldCheckIcon, ArrowPathIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import orderService from '../../services/orderService';
import toast from 'react-hot-toast';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const { items, itemsPrice, shippingPrice, taxPrice, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step,       setStep]       = useState(1); // 1=address, 2=payment, 3=review
  const [submitting, setSubmitting] = useState(false);

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    street:   '',
    city:     '',
    state:    '',
    country:  '',
    zipCode:  '',
    phone:    user?.phone || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes,         setNotes]         = useState('');

  const handleAddressChange = (e) => {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateAddress = () => {
    const required = ['fullName', 'street', 'city', 'state', 'country', 'zipCode', 'phone'];
    for (const f of required) {
      if (!address[f].trim()) {
        toast.error(`${f.charAt(0).toUpperCase() + f.slice(1)} is required`);
        return false;
      }
    }
    return true;
  };

  const placeOrder = async () => {
    setSubmitting(true);
    try {
      const orderData = {
        items: items.map((i) => ({
          product:  i.product,
          quantity: i.quantity,
          variant:  i.variant || '',
        })),
        shippingAddress: address,
        paymentMethod,
        notes,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
      };

      const { data } = await orderService.createOrder(orderData);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <>
      <Helmet><title>Checkout — EcomStore</title></Helmet>

      <div className="page-header">
        <div className="container">
          <h1>Checkout</h1>
          {/* Steps indicator */}
          <div className="checkout-steps">
            {['Shipping', 'Payment', 'Review'].map((s, i) => (
              <React.Fragment key={s}>
                {i > 0 && (
                  <div className={`checkout-step-connector ${step > i ? 'done' : ''}`} />
                )}
                <div className={`checkout-step ${step > i + 1 ? 'done' : ''} ${step === i + 1 ? 'active' : ''}`}>
                  <span className="checkout-step__num">{step > i + 1 ? '✓' : i + 1}</span>
                  <span className="checkout-step__label">{s}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="container checkout-page">
        {/* Left: Form */}
        <div className="checkout-form-area">
          {/* Step 1: Shipping */}
          {step === 1 && (
            <div className="card checkout-card">
              <h2>📦 Shipping Address</h2>
              <div className="checkout-form-grid">
                {[
                  { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
                  { name: 'phone',    label: 'Phone Number', type: 'tel', placeholder: '+1 234 567 8900' },
                  { name: 'street',   label: 'Street Address', type: 'text', placeholder: '123 Main St', full: true },
                  { name: 'city',     label: 'City', type: 'text', placeholder: 'New York' },
                  { name: 'state',    label: 'State / Province', type: 'text', placeholder: 'NY' },
                  { name: 'country',  label: 'Country', type: 'text', placeholder: 'United States' },
                  { name: 'zipCode',  label: 'ZIP / Postal Code', type: 'text', placeholder: '10001' },
                ].map((f) => (
                  <div key={f.name} className={`form-group ${f.full ? 'checkout-form-grid__full' : ''}`}>
                    <label className="form-label" htmlFor={f.name}>{f.label} *</label>
                    <input
                      id={f.name}
                      name={f.name}
                      type={f.type}
                      className="form-control"
                      placeholder={f.placeholder}
                      value={address[f.name]}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="notes">Order Notes (optional)</label>
                <textarea id="notes" className="form-control" rows={3}
                  placeholder="Special delivery instructions…"
                  value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-lg"
                onClick={() => { if (validateAddress()) setStep(2); }}>
                Continue to Payment →
              </button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card checkout-card">
              <h2>💳 Payment Method</h2>
              <div className="payment-options">
                {[
                  { value: 'cod',    label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                  { value: 'stripe', label: 'Credit / Debit Card', icon: '💳', desc: 'Secure payment via Stripe' },
                  { value: 'paypal', label: 'PayPal', icon: '🅿️', desc: 'Pay with your PayPal account' },
                ].map((p) => (
                  <label key={p.value} className={`payment-option ${paymentMethod === p.value ? 'selected' : ''}`}>
                    <input type="radio" name="payment" value={p.value}
                      checked={paymentMethod === p.value}
                      onChange={() => setPaymentMethod(p.value)} />
                    <span className="payment-option__icon">{p.icon}</span>
                    <div>
                      <p className="payment-option__label">{p.label}</p>
                      <p className="payment-option__desc">{p.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {paymentMethod === 'stripe' && (
                <div className="alert alert-info">
                  Card payment integration uses Stripe. In demo mode, orders are placed as COD.
                </div>
              )}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-secondary btn-lg" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary btn-lg" onClick={() => setStep(3)}>Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="card checkout-card">
              <h2>✅ Review Your Order</h2>
              <div className="review-section">
                <h4>Shipping to:</h4>
                <p>{address.fullName}, {address.street}, {address.city}, {address.state} {address.zipCode}, {address.country}</p>
                <p>📞 {address.phone}</p>
              </div>
              <div className="review-section">
                <h4>Payment:</h4>
                <p>{paymentMethod === 'cod' ? '💵 Cash on Delivery' : paymentMethod === 'stripe' ? '💳 Credit Card' : '🅿️ PayPal'}</p>
              </div>
              <div className="review-section">
                <h4>Items ({items.length}):</h4>
                {items.map((item) => (
                  <div key={`${item.product._id}-${item.variant}`} className="review-order-item">
                    <img src={item.product.images?.[0]?.url || 'https://via.placeholder.com/48'} alt={item.product.name} />
                    <span className="review-order-item__name">{item.product.name} {item.variant && `(${item.variant})`}</span>
                    <span>×{item.quantity}</span>
                    <span className="review-order-item__price">
                      ${((item.product.discountPrice > 0 && item.product.discountPrice < item.product.price
                        ? item.product.discountPrice : item.product.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button className="btn btn-secondary btn-lg" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary btn-lg" onClick={placeOrder} disabled={submitting} style={{ flex: 1 }}>
                  {submitting ? 'Placing Order…' : `Place Order — $${totalPrice.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="checkout-summary card">
          <h3>Order Summary</h3>
          <div className="checkout-summary__items">
            {items.map((item) => {
              const price = item.product.discountPrice > 0 && item.product.discountPrice < item.product.price
                ? item.product.discountPrice : item.product.price;
              return (
                <div key={`${item.product._id}-${item.variant}`} className="checkout-summary__item">
                  <span className="checkout-summary__item-name">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span>${(price * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>
          <div className="divider" />
          <div className="checkout-summary__row"><span>Subtotal</span><span>${itemsPrice.toFixed(2)}</span></div>
          <div className="checkout-summary__row"><span>Shipping</span><span>{shippingPrice === 0 ? 'Free' : `$${shippingPrice.toFixed(2)}`}</span></div>
          <div className="checkout-summary__row"><span>Tax (8%)</span><span>${taxPrice.toFixed(2)}</span></div>
          <div className="divider" />
          <div className="checkout-summary__total"><span>Total</span><span>${totalPrice.toFixed(2)}</span></div>

          {/* Trust badges */}
          <div className="checkout-trust-badges">
            {[
              { Icon: LockClosedIcon,   text: 'SSL Secure Checkout'   },
              { Icon: ShieldCheckIcon,  text: 'Buyer Protection'       },
              { Icon: ArrowPathIcon,    text: 'Free 30-Day Returns'    },
              { Icon: TruckIcon,        text: 'Fast Delivery'          },
            ].map(({ Icon, text }) => (
              <div key={text} className="checkout-trust-badge">
                <Icon style={{ width:14, height:14, color:'var(--color-success)', flexShrink:0 }} />
                <span>{text}</span>
              </div>
            ))}
          </div>

          <div className="checkout-summary__payments">
            {['VISA','MC','PAYPAL','STRIPE'].map(b => (
              <span key={b} className="checkout-summary__payment-badge">{b}</span>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
};

export default CheckoutPage;
