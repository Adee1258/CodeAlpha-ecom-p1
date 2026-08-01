/**
 * layouts/Footer.js — Extreme Edition
 * New: newsletter signup row, real payment SVG icons, back-to-top hint
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBagIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  PaperAirplaneIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import './Footer.css';

const SHOP_LINKS    = [['All Products','/products'],['Featured','/products?featured=true'],['New Arrivals','/products?sort=newest'],['Best Sellers','/products?sort=popular'],['Sale Items','/products?sort=price-asc']];
const ACCOUNT_LINKS = [['My Profile','/profile'],['My Orders','/orders'],['Wishlist','/wishlist'],['Cart','/cart'],['Checkout','/checkout']];
const SUPPORT_LINKS = [['Help Center','#!'],['Shipping Policy','#!'],['Returns & Refunds','#!'],['Track Order','#!'],['Contact Us','#!']];

const FacebookIcon  = () => <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>;
const TwitterIcon   = () => <svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>;
const InstagramIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
const YouTubeIcon   = () => <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>;
const TikTokIcon    = () => <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/></svg>;

/* Real payment brand SVGs */
const VisaIcon    = () => <svg viewBox="0 0 38 24" className="footer__payment-svg"><rect width="38" height="24" rx="4" fill="#1A1F71"/><path d="M15.66 16.5H13.1l1.59-9.5h2.56L15.66 16.5zm-4.08-9.5l-2.44 6.53-.29-1.46-.86-4.38S7.82 7 7.06 7H3.03l-.05.17s1.21.25 2.62 1.1l2.18 8.23h2.67l4.08-9.5h-2.95zm19.4 9.5h2.34L31.3 7h-2.06a1.15 1.15 0 00-1.08.72l-3.82 8.78h2.68l.53-1.47h3.27l.3 1.47zm-2.83-3.48l1.35-3.72.76 3.72h-2.11zm-3.84-4.41l.37-2.1s-1.13-.43-2.31-.43c-1.27 0-4.3.56-4.3 3.27 0 2.55 3.55 2.58 3.55 3.91 0 1.33-3.19 1.09-4.24.25l-.38 2.21s1.15.56 2.91.56 4.44-.92 4.44-3.38c0-2.57-3.58-2.81-3.58-3.91 0-1.1 2.5-.96 3.54-.38z" fill="white"/></svg>;
const MastercardIcon = () => <svg viewBox="0 0 38 24" className="footer__payment-svg"><rect width="38" height="24" rx="4" fill="#252525"/><circle cx="15" cy="12" r="7" fill="#EB001B"/><circle cx="23" cy="12" r="7" fill="#F79E1B"/><path d="M19 7.3a7 7 0 010 9.4A7 7 0 0119 7.3z" fill="#FF5F00"/></svg>;
const PaypalIcon  = () => <svg viewBox="0 0 38 24" className="footer__payment-svg"><rect width="38" height="24" rx="4" fill="#003087"/><path d="M13.5 7h4.2c2.1 0 3.5 1.2 3.2 3.1-.3 2.1-1.9 3.2-4 3.2h-1.1l-.7 3.7H13l.5-10zm2.2 4.8h.9c.8 0 1.4-.4 1.5-1.1.1-.6-.3-1-1-1h-.9l-.5 2.1zM20.5 11h2.1c1.8 0 2.9 1 2.7 2.6-.3 1.8-1.6 2.7-3.4 2.7h-.9l-.4 2h-2l1.9-7.3zm1.8 3.7h.8c.6 0 1.1-.3 1.2-.9.1-.5-.2-.8-.8-.8h-.8l-.4 1.7z" fill="#fff"/></svg>;
const StripeIcon  = () => <svg viewBox="0 0 38 24" className="footer__payment-svg"><rect width="38" height="24" rx="4" fill="#635BFF"/><path d="M19.5 10.5c0-.8.7-1.1 1.8-1.1 1.6 0 3.7.5 5.2 1.4V7.4c-1.7-.7-3.5-1-5.2-1-4.3 0-7.1 2.2-7.1 5.9 0 5.7 7.9 4.8 7.9 7.3 0 1-.8 1.3-2 1.3-1.7 0-4-.7-5.7-1.7v3.5c1.9.8 3.9 1.2 5.7 1.2 4.4 0 7.4-2.1 7.4-5.9-.1-6.2-8-5-8-6.5z" fill="white"/></svg>;
const AmexIcon    = () => <svg viewBox="0 0 38 24" className="footer__payment-svg"><rect width="38" height="24" rx="4" fill="#007BC1"/><text x="4" y="16" fontSize="9" fontWeight="bold" fill="white" fontFamily="Arial">AMEX</text></svg>;

const Footer = () => {
  const year = new Date().getFullYear();
  const [email,  setEmail]  = useState('');
  const [sent,   setSent]   = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) { setSent(true); setEmail(''); }
  };

  return (
    <footer className="footer">
      {/* Top wave */}
      <div className="footer__wave">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,60 L0,60 Z" fill="#0f172a"/>
        </svg>
      </div>

      <div className="footer__body">
        <div className="container footer__inner-wrap">

          {/* ── Newsletter Row ──────────────────────────── */}
          <div className="footer__newsletter">
            <div className="footer__newsletter-text">
              <h4>📬 Stay in the loop</h4>
              <p>Get exclusive deals &amp; new arrivals straight to your inbox.</p>
            </div>
            {sent ? (
              <div className="footer__newsletter-success">
                <CheckCircleIcon style={{ width:20, height:20, color:'#10b981' }} />
                <span>You're subscribed! Check your inbox.</span>
              </div>
            ) : (
              <form className="footer__newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  className="footer__newsletter-input"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ whiteSpace:'nowrap', gap:6 }}>
                  <PaperAirplaneIcon style={{ width:14, height:14 }} /> Subscribe
                </button>
              </form>
            )}
          </div>

          {/* ── Main Grid ───────────────────────────────── */}
          <div className="footer__inner">
            {/* Brand col */}
            <div className="footer__brand">
              <Link to="/" className="footer__logo">
                <div className="footer__logo-icon"><ShoppingBagIcon /></div>
                <span>EcomStore</span>
              </Link>
              <p className="footer__tagline">
                Your one-stop shop for everything you love. Quality products, fast delivery, unbeatable prices.
              </p>
              <div className="footer__contact">
                <div className="footer__contact-item"><EnvelopeIcon /><span>support@ecomstore.com</span></div>
                <div className="footer__contact-item"><PhoneIcon    /><span>+1 (800) 123-4567</span></div>
                <div className="footer__contact-item"><MapPinIcon   /><span>New York, NY 10001</span></div>
              </div>
              <div className="footer__socials">
                <a href="#!" aria-label="Facebook"  className="footer__social-link footer__social-link--fb"><FacebookIcon  /></a>
                <a href="#!" aria-label="Twitter"   className="footer__social-link footer__social-link--tw"><TwitterIcon   /></a>
                <a href="#!" aria-label="Instagram" className="footer__social-link footer__social-link--ig"><InstagramIcon /></a>
                <a href="#!" aria-label="YouTube"   className="footer__social-link footer__social-link--yt"><YouTubeIcon   /></a>
                <a href="#!" aria-label="TikTok"    className="footer__social-link footer__social-link--tk"><TikTokIcon    /></a>
              </div>
            </div>

            {/* Link columns */}
            {[['Shop', SHOP_LINKS], ['Account', ACCOUNT_LINKS], ['Support', SUPPORT_LINKS]].map(([title, links]) => (
              <div key={title} className="footer__col">
                <h4 className="footer__col-title">{title}</h4>
                <ul className="footer__links">
                  {links.map(([label, href]) => (
                    <li key={label}><Link to={href}>{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* ── Bottom Bar ──────────────────────────────── */}
          <div className="footer__bottom">
            <div className="container footer__bottom-inner">
              <p>© {year} EcomStore. All rights reserved.</p>

              {/* Real payment icons */}
              <div className="footer__payment-icons">
                <VisaIcon />
                <MastercardIcon />
                <PaypalIcon />
                <StripeIcon />
                <AmexIcon />
              </div>

              <div className="footer__bottom-links">
                <a href="#!">Privacy</a>
                <a href="#!">Terms</a>
                <a href="#!">Cookies</a>
              </div>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
