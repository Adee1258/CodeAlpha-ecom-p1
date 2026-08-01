/**
 * pages/customer/HomePage.js — Extreme Edition
 * New: Countdown timer, Testimonials, Newsletter, enhanced Hero
 */
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  MagnifyingGlassIcon, ArrowRightIcon, StarIcon, TruckIcon,
  ArrowPathIcon, ShieldCheckIcon, ChatBubbleLeftRightIcon,
  FireIcon, SparklesIcon, TagIcon, ComputerDesktopIcon,
  ShoppingBagIcon, BookOpenIcon, HomeModernIcon, TrophyIcon,
  HeartIcon, PuzzlePieceIcon, SquaresPlusIcon, ClockIcon,
  CheckCircleIcon, EnvelopeIcon, GiftIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import productService  from '../../services/productService';
import categoryService from '../../services/categoryService';
import ProductCard     from '../../components/product/ProductCard';
import Spinner         from '../../components/common/Spinner';
import './HomePage.css';

const CATEGORY_META = {
  'Electronics':    { Icon: ComputerDesktopIcon, gradient: 'linear-gradient(135deg,#6366f1,#4f46e5)', light: '#ede9fe', text: '#4f46e5' },
  'Clothing':       { Icon: ShoppingBagIcon,     gradient: 'linear-gradient(135deg,#ec4899,#db2777)', light: '#fce7f3', text: '#be185d' },
  'Books':          { Icon: BookOpenIcon,         gradient: 'linear-gradient(135deg,#f59e0b,#d97706)', light: '#fef3c7', text: '#92400e' },
  'Home & Kitchen': { Icon: HomeModernIcon,       gradient: 'linear-gradient(135deg,#10b981,#059669)', light: '#d1fae5', text: '#065f46' },
  'Sports':         { Icon: TrophyIcon,           gradient: 'linear-gradient(135deg,#3b82f6,#2563eb)', light: '#dbeafe', text: '#1e40af' },
  'Beauty':         { Icon: HeartIcon,            gradient: 'linear-gradient(135deg,#f43f5e,#e11d48)', light: '#ffe4e6', text: '#be123c' },
  'Toys & Games':   { Icon: PuzzlePieceIcon,      gradient: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', light: '#ede9fe', text: '#6d28d9' },
  'Furniture':      { Icon: SquaresPlusIcon,       gradient: 'linear-gradient(135deg,#0ea5e9,#0284c7)', light: '#e0f2fe', text: '#075985' },
};

const TRUST_ITEMS = [
  { Icon: TruckIcon,               title: 'Free Shipping',  desc: 'On orders over $50',        color: '#6366f1' },
  { Icon: ArrowPathIcon,           title: 'Easy Returns',   desc: '30-day hassle-free returns', color: '#10b981' },
  { Icon: ShieldCheckIcon,         title: 'Secure Payment', desc: 'SSL encrypted checkout',     color: '#3b82f6' },
  { Icon: ChatBubbleLeftRightIcon, title: '24/7 Support',   desc: 'Always here to help',        color: '#f59e0b' },
];

const TESTIMONIALS = [
  { id: 1, name: 'Sarah Johnson', role: 'Verified Buyer', rating: 5, avatar: 'https://i.pravatar.cc/150?img=1',  text: 'Absolutely love EcomStore! Fast delivery, amazing quality products. The noise-cancelling headphones were exactly as described. Will definitely shop again!' },
  { id: 2, name: 'Mike Chen',     role: 'Loyal Customer', rating: 5, avatar: 'https://i.pravatar.cc/150?img=3',  text: 'Best online shopping experience I\'ve had. The checkout is seamless, returns are hassle-free, and customer support is incredibly responsive.' },
  { id: 3, name: 'Emma Williams', role: 'Verified Buyer', rating: 5, avatar: 'https://i.pravatar.cc/150?img=5',  text: 'Got my order in 2 days! Product quality exceeded my expectations. The packaging was beautiful too. EcomStore is now my go-to for everything.' },
];

/* Counter animation hook */
const useCounter = (target, duration = 2000, start = false) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
};

/* Countdown to midnight */
const useCountdown = () => {
  const getTime = () => {
    const now = new Date();
    const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
    const diff = midnight - now;
    return {
      h: Math.floor(diff / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(getTime);
  useEffect(() => {
    const t = setInterval(() => setTime(getTime()), 1000);
    return () => clearInterval(t);
  }, []);
  return time;
};

const HomePage = () => {
  const navigate = useNavigate();
  const heroRef  = useRef(null);

  const [featured,    setFeatured]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [searchQ,     setSearchQ]     = useState('');
  const [heroVisible, setHeroVisible] = useState(false);
  const [newsletter,  setNewsletter]  = useState('');
  const [nlSent,      setNlSent]      = useState(false);

  const countdown = useCountdown();
  const productCount  = useCounter(50000, 2200, heroVisible);
  const customerCount = useCounter(12000, 2000, heroVisible);
  const ratingCount   = useCounter(98,    1800, heroVisible);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setHeroVisible(true); }, { threshold: 0.3 });
    if (heroRef.current) obs.observe(heroRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, catRes, newRes] = await Promise.all([
          productService.getFeatured(8),
          categoryService.getAll(),
          productService.getProducts({ sort: 'newest', limit: 4 }),
        ]);
        setFeatured(featRes.data.products);
        setCategories(catRes.data.categories.slice(0, 8));
        setNewArrivals(newRes.data.products);
      } catch { /* graceful */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) navigate(`/products?search=${encodeURIComponent(searchQ.trim())}`);
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (newsletter.trim()) { setNlSent(true); setNewsletter(''); }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <>
      <Helmet>
        <title>EcomStore — Shop Everything You Love</title>
        <meta name="description" content="EcomStore — Your one-stop shop for electronics, fashion, home & more. Free shipping on orders over $50." />
      </Helmet>

      {/* ═══ HERO ═══════════════════════════════════════════════ */}
      <section className="hero" ref={heroRef}>
        <div className="hero__blob hero__blob--1" />
        <div className="hero__blob hero__blob--2" />
        <div className="hero__blob hero__blob--3" />
        <div className="container hero__inner">
          <div className="hero__content animate-slideInLeft">
            <div className="hero__tag">
              <FireIcon />
              New Season Sale — Up to 70% Off
            </div>
            <h1 className="hero__title">
              Shop Everything<br />
              <span className="hero__title-gradient">You Love</span>
            </h1>
            <p className="hero__subtitle">
              Discover thousands of products across electronics, fashion, home &amp; more.
              Free shipping on orders over $50.
            </p>
            <form className="hero__search" onSubmit={handleSearch}>
              <MagnifyingGlassIcon className="hero__search-icon" />
              <input
                type="text"
                placeholder="Search for products, brands…"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className="hero__search-input"
                aria-label="Search products"
              />
              <button type="submit" className="hero__search-btn">Search</button>
            </form>
            <div className="hero__ctas">
              <Link to="/products" className="btn btn-primary btn-lg hero__cta-primary">
                Shop Now <ArrowRightIcon style={{ width:18, height:18 }} />
              </Link>
              <Link to="/products?featured=true" className="btn btn-lg hero__cta-ghost">
                <SparklesIcon style={{ width:18, height:18 }} /> Featured Items
              </Link>
            </div>
            <div className="hero__stats">
              <div className="hero__stat-item">
                <span className="hero__stat-num">{productCount.toLocaleString()}+</span>
                <span className="hero__stat-label">Products</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat-item">
                <span className="hero__stat-num">{customerCount.toLocaleString()}+</span>
                <span className="hero__stat-label">Happy Customers</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat-item">
                <span className="hero__stat-num">{ratingCount}%</span>
                <span className="hero__stat-label">Satisfaction</span>
              </div>
            </div>
          </div>
          <div className="hero__visual animate-slideInRight">
            <div className="hero__image-frame">
              <img
                src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=700&q=80"
                alt="Shopping"
                className="hero__image"
              />
              <div className="hero__float-card hero__float-card--1">
                <div className="hero__float-card-icon" style={{ background: '#fef3c7' }}>
                  <StarSolid style={{ width:18, height:18, color:'#f59e0b' }} />
                </div>
                <div>
                  <p className="hero__float-card-title">Top Rated</p>
                  <p className="hero__float-card-sub">4.9 / 5 stars</p>
                </div>
              </div>
              <div className="hero__float-card hero__float-card--2">
                <div className="hero__float-card-icon" style={{ background: '#d1fae5' }}>
                  <TruckIcon style={{ width:18, height:18, color:'#10b981' }} />
                </div>
                <div>
                  <p className="hero__float-card-title">Fast Delivery</p>
                  <p className="hero__float-card-sub">2-3 business days</p>
                </div>
              </div>
              <div className="hero__float-card hero__float-card--3">
                <div className="hero__float-card-icon" style={{ background: '#ede9fe' }}>
                  <TagIcon style={{ width:18, height:18, color:'#6366f1' }} />
                </div>
                <div>
                  <p className="hero__float-card-title">Best Prices</p>
                  <p className="hero__float-card-sub">Guaranteed deals</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ COUNTDOWN TIMER ════════════════════════════════════ */}
      <div className="countdown-section">
        <div className="container countdown-inner">
          <div className="countdown-label">
            <ClockIcon />
            Flash Sale Ends In:
          </div>
          <div className="countdown-units">
            {[
              { val: String(countdown.h).padStart(2,'0'), lbl: 'Hours' },
              { val: String(countdown.m).padStart(2,'0'), lbl: 'Mins'  },
              { val: String(countdown.s).padStart(2,'0'), lbl: 'Secs'  },
            ].map(({ val, lbl }, i) => (
              <React.Fragment key={lbl}>
                {i > 0 && <span className="countdown-sep">:</span>}
                <div className="countdown-unit">
                  <div className="countdown-num">{val}</div>
                  <span className="countdown-unit-label">{lbl}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
          <Link to="/products" className="btn btn-primary btn-sm">
            Grab Deals <ArrowRightIcon style={{ width:14, height:14 }} />
          </Link>
        </div>
      </div>

      {/* ═══ CATEGORIES ════════════════════════════════════════ */}
      {categories.length > 0 && (
        <section className="section categories-section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">
                  <SparklesIcon style={{ width:16, height:16 }} /> Browse by Category
                </div>
                <h2 className="section-title">Shop by Category</h2>
                <p className="section-subtitle">Find exactly what you're looking for</p>
              </div>
              <Link to="/products" className="btn btn-secondary">
                All Categories <ArrowRightIcon style={{ width:16, height:16 }} />
              </Link>
            </div>
            <div className="categories-grid">
              {categories.map((cat) => {
                const meta = CATEGORY_META[cat.name] || { Icon: SquaresPlusIcon, gradient: 'linear-gradient(135deg,#6366f1,#4f46e5)', light: '#ede9fe', text: '#4f46e5' };
                const { Icon, gradient, light, text } = meta;
                return (
                  <Link key={cat._id} to={`/products?category=${cat._id}`} className="category-card">
                    <div className="category-card__icon-wrap" style={{ background: gradient }}>
                      <div className="category-card__icon-glow" style={{ background: gradient }} />
                      <Icon className="category-card__icon-svg" />
                    </div>
                    <div className="category-card__body">
                      <h3 className="category-card__name">{cat.name}</h3>
                      {cat.productCount > 0 && (
                        <span className="category-card__count" style={{ background: light, color: text }}>
                          {cat.productCount} items
                        </span>
                      )}
                    </div>
                    <div className="category-card__arrow">
                      <ArrowRightIcon style={{ width:14, height:14 }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ═══ FEATURED PRODUCTS ══════════════════════════════════ */}
      {featured.length > 0 && (
        <section className="section featured-section">
          <div className="featured-section__bg" />
          <div className="container" style={{ position: 'relative' }}>
            <div className="section-header">
              <div>
                <div className="section-eyebrow">
                  <SparklesIcon style={{ width:16, height:16 }} /> Handpicked For You
                </div>
                <h2 className="section-title">Featured Products</h2>
                <p className="section-subtitle">Our most loved items this season</p>
              </div>
              <Link to="/products?featured=true" className="btn btn-secondary">
                See All <ArrowRightIcon style={{ width:16, height:16 }} />
              </Link>
            </div>
            <div className="products-grid">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ═══ PROMO BANNER ═══════════════════════════════════════ */}
      <section className="promo-banner">
        <div className="promo-banner__glow" />
        <div className="container promo-banner__inner">
          <div className="promo-banner__left">
            <div className="promo-banner__tag">
              <FireIcon style={{ width:13, height:13 }} /> Limited Time Offer
            </div>
            <h2 className="promo-banner__title">
              Get Free Shipping<br />on Orders Over <span className="promo-banner__highlight">$50</span>
            </h2>
            <p className="promo-banner__sub">Plus free 30-day returns. No questions asked.</p>
            <div className="promo-banner__ctas">
              <Link to="/products" className="btn btn-xl promo-banner__btn-main">
                Shop Now <ArrowRightIcon style={{ width:20, height:20 }} />
              </Link>
              <Link to="/products?featured=true" className="promo-banner__btn-ghost">
                View Featured →
              </Link>
            </div>
          </div>
          <div className="promo-banner__right">
            <div className="promo-banner__circle">
              <span className="promo-banner__circle-num">70</span>
              <span className="promo-banner__circle-pct">%</span>
              <span className="promo-banner__circle-off">OFF</span>
            </div>
            <div className="promo-banner__stats">
              <div className="promo-banner__stat"><strong>50K+</strong><span>Products</span></div>
              <div className="promo-banner__stat"><strong>Free</strong><span>Returns</span></div>
              <div className="promo-banner__stat"><strong>24/7</strong><span>Support</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ NEW ARRIVALS ════════════════════════════════════════ */}
      {newArrivals.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">
                  <FireIcon style={{ width:16, height:16 }} /> Just Dropped
                </div>
                <h2 className="section-title">New Arrivals</h2>
                <p className="section-subtitle">Fresh products added this week</p>
              </div>
              <Link to="/products?sort=newest" className="btn btn-secondary">
                View All <ArrowRightIcon style={{ width:16, height:16 }} />
              </Link>
            </div>
            <div className="products-grid">
              {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ═══ TESTIMONIALS ════════════════════════════════════════ */}
      <section className="section testimonials-section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">
                <StarSolid style={{ width:15, height:15, color:'#f59e0b' }} /> Customer Love
              </div>
              <h2 className="section-title">What Our Customers Say</h2>
              <p className="section-subtitle">Real reviews from real shoppers</p>
            </div>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="testimonial-card animate-fadeInUp">
                <div className="testimonial-card__stars">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <StarSolid key={i} style={{ width:16, height:16, color:'#f59e0b' }} />
                  ))}
                </div>
                <p className="testimonial-card__text">"{t.text}"</p>
                <div className="testimonial-card__author">
                  <img src={t.avatar} alt={t.name} className="testimonial-card__avatar" />
                  <div>
                    <p className="testimonial-card__name">{t.name}</p>
                    <p className="testimonial-card__role">{t.role}</p>
                  </div>
                  <div className="testimonial-card__verified">
                    <CheckCircleIcon style={{ width:13, height:13 }} /> Verified
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ BRANDS MARQUEE ══════════════════════════════════════ */}
      <section className="brands-section">
        <div className="container">
          <p className="brands-section__label">Trusted by Top Brands</p>
        </div>
        <div className="brands-track-wrap">
          <div className="brands-track">
            {['SoundPro','TechBrand','StyleCo','ChefMaster','FlexFit','GlowLab','GameGear','LEGO','NordicSpace','LuxLiving','DenimCo','BrewMaster','IronFlex','SalonPro','SpeedRun','FitTrack',
              'SoundPro','TechBrand','StyleCo','ChefMaster','FlexFit','GlowLab','GameGear','LEGO'].map((b, i) => (
              <span key={i} className="brands-track__item">{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ NEWSLETTER ══════════════════════════════════════════ */}
      <section className="newsletter-section">
        <div className="container newsletter-inner">
          <div className="newsletter-content">
            <div className="newsletter-content__eyebrow">
              <EnvelopeIcon style={{ width:14, height:14 }} /> Stay in the Loop
            </div>
            <h2 className="newsletter-content__title">
              Get Exclusive Deals<br />
              <span>Straight to Your Inbox</span>
            </h2>
            <p className="newsletter-content__sub">
              Join 50,000+ subscribers and be the first to know about flash sales,
              new arrivals, and member-only discounts.
            </p>
            <div className="newsletter-perks">
              {[
                { icon: GiftIcon,        text: '10% off your first order' },
                { icon: TagIcon,         text: 'Early access to flash sales' },
                { icon: SparklesIcon,    text: 'Exclusive member-only deals' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="newsletter-perk">
                  <Icon />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="newsletter-form-wrap">
            {nlSent ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
                <h3 style={{ color: '#fff', marginBottom: 8 }}>You're subscribed!</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>Check your inbox for your 10% off coupon.</p>
              </div>
            ) : (
              <>
                <h3>Subscribe & Save</h3>
                <p>Get your exclusive 10% welcome discount.</p>
                <form onSubmit={handleNewsletter}>
                  <div className="newsletter-input-row">
                    <input
                      type="email"
                      className="newsletter-input"
                      placeholder="Enter your email address"
                      value={newsletter}
                      onChange={(e) => setNewsletter(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-primary newsletter-btn">
                      Subscribe
                    </button>
                  </div>
                  <p className="newsletter-privacy">
                    🔒 No spam, ever. Unsubscribe at any time.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ═══ TRUST BADGES ════════════════════════════════════════ */}
      <section className="trust-section">
        <div className="container">
          <div className="trust-grid">
            {TRUST_ITEMS.map(({ Icon, title, desc, color }) => (
              <div key={title} className="trust-badge">
                <div className="trust-badge__icon-wrap" style={{ background: `${color}18`, border: `1.5px solid ${color}30` }}>
                  <Icon style={{ width:26, height:26, color }} />
                </div>
                <div>
                  <h4 className="trust-badge__title">{title}</h4>
                  <p className="trust-badge__desc">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
