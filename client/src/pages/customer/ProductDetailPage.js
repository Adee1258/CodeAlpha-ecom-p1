/**
 * pages/customer/ProductDetailPage.js — Premium product detail with dummy data
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  HeartIcon, ShoppingCartIcon, CheckIcon,
  StarIcon, TruckIcon, ArrowPathIcon, ShieldCheckIcon,
  MinusIcon, PlusIcon, ChevronRightIcon, ShareIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid, StarIcon as StarSolid } from '@heroicons/react/24/solid';
import productService from '../../services/productService';
import reviewService  from '../../services/reviewService';
import { useCart }     from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth }     from '../../context/AuthContext';
import ProductCard     from '../../components/product/ProductCard';
import Spinner         from '../../components/common/Spinner';
import toast           from 'react-hot-toast';
import './ProductDetailPage.css';

const PERKS = [
  { Icon: TruckIcon,       text: 'Free shipping on orders over $50'  },
  { Icon: ArrowPathIcon,   text: 'Free 30-day returns'               },
  { Icon: ShieldCheckIcon, text: 'Secure SSL encrypted checkout'     },
];

const ProductDetailPage = () => {
  const { id }                           = useParams();
  const { addToCart, isInCart }          = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuth }                       = useAuth();

  const [product,     setProduct]     = useState(null);
  const [related,     setRelated]     = useState([]);
  const [reviews,     setReviews]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity,    setQuantity]    = useState(1);
  const [activeTab,   setActiveTab]   = useState('description');
  const [addedAnim,   setAddedAnim]   = useState(false);

  /* Review form */
  const [myRating,   setMyRating]   = useState(0);
  const [myComment,  setMyComment]  = useState('');
  const [myTitle,    setMyTitle]    = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [zoomed,     setZoomed]     = useState(false);
  const [zoomPos,    setZoomPos]    = useState({ x: 50, y: 50 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const load = async () => {
      setLoading(true);
      try {
        const { data }    = await productService.getProduct(id);
        const revRes      = await reviewService.getByProduct(data.product?._id || id);
        setProduct(data.product);
        setRelated(data.related || []);
        setReviews(revRes.data.reviews || []);
        setActiveImage(0);
        setQuantity(1);
      } catch { setProduct(null); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  if (loading) return <Spinner fullScreen />;

  if (!product) return (
    <div className="empty-state" style={{ padding: '100px 24px' }}>
      <div style={{ fontSize: 72, marginBottom: 16 }}>😕</div>
      <h3>Product not found</h3>
      <p>This product may have been removed or the link is incorrect.</p>
      <Link to="/products" className="btn btn-primary" style={{ marginTop: 24 }}>
        Back to Products
      </Link>
    </div>
  );

  const sellingPrice = product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice : product.price;
  const discount = product.discountPrice > 0 && product.discountPrice < product.price
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;
  const inCart     = isInCart(product._id);
  const wishlisted = isInWishlist(product._id);
  const avgRating  = product.ratings?.average || 0;
  const ratingCount = product.ratings?.count || 0;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedAnim(true);
    setTimeout(() => setAddedAnim(false), 2000);
    toast.success(`${product.name} added to cart!`);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!myRating)       { toast.error('Please select a rating'); return; }
    if (!myComment.trim()){ toast.error('Please write a comment'); return; }
    setSubmitting(true);
    const { data } = await reviewService.create(product._id, { rating: myRating, title: myTitle, comment: myComment });
    setReviews(prev => [data.review, ...prev]);
    setMyRating(0); setMyComment(''); setMyTitle('');
    toast.success('Review submitted!');
    setSubmitting(false);
  };

  const renderStars = (count, interactive = false, onSet = null) =>
    Array.from({ length: 5 }).map((_, i) =>
      interactive ? (
        <button key={i} type="button" onClick={() => onSet(i + 1)}
          className={`pd-star-btn ${i < count ? 'filled' : ''}`} aria-label={`Rate ${i+1} stars`}>
          {i < count
            ? <StarSolid style={{ width: 28, height: 28, color: '#f59e0b' }} />
            : <StarIcon  style={{ width: 28, height: 28, color: '#e2e8f0' }} />}
        </button>
      ) : (
        <span key={i}>
          {i < Math.round(count)
            ? <StarSolid style={{ width: 16, height: 16, color: '#f59e0b' }} />
            : <StarIcon  style={{ width: 16, height: 16, color: '#e2e8f0' }} />}
        </span>
      )
    );

  return (
    <>
      <Helmet>
        <title>{product.name + ' — EcomStore'}</title>
        <meta name="description" content={product.shortDescription || product.description?.slice(0, 160)} />
      </Helmet>

      <div className="container pd-container">

        {/* Breadcrumb */}
        <nav className="pd-breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRightIcon style={{ width: 14, height: 14 }} />
          <Link to="/products">Products</Link>
          {product.category && (
            <>
              <ChevronRightIcon style={{ width: 14, height: 14 }} />
              <Link to={`/products?category=${product.category._id}`}>{product.category.name}</Link>
            </>
          )}
          <ChevronRightIcon style={{ width: 14, height: 14 }} />
          <span>{product.name}</span>
        </nav>

        {/* ── Main Layout ─────────────────────────────── */}
        <div className="pd-layout">

          {/* Gallery */}
          <div className="pd-gallery">
            <div
              className={`pd-gallery__main ${zoomed ? 'pd-gallery__main--zoomed' : ''}`}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomPos({ x, y });
              }}
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => setZoomed(false)}
            >
              <img
                src={product.images?.[activeImage]?.url || `https://picsum.photos/seed/${product._id}/600/600`}
                alt={product.name}
                className="pd-gallery__img"
                onError={(e) => { e.target.src = `https://picsum.photos/seed/${product._id}/600/600`; }}
                style={zoomed ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: 'scale(2)',
                  cursor: 'crosshair',
                } : {}}
              />
              {discount > 0 && (
                <span className="pd-gallery__discount">-{discount}%</span>
              )}
              <button
                className={`pd-gallery__wishlist ${wishlisted ? 'active' : ''}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Wishlist"
              >
                {wishlisted
                  ? <HeartSolid style={{ width: 22, height: 22, color: '#ef4444' }} />
                  : <HeartIcon  style={{ width: 22, height: 22 }} />
                }
              </button>
            </div>

            {product.images?.length > 1 && (
              <div className="pd-gallery__thumbs">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    className={`pd-gallery__thumb ${activeImage === i ? 'active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={img.url} alt={`View ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="pd-info">
            {product.brand && (
              <p className="pd-info__brand">
                <TagIcon style={{ width: 14, height: 14 }} /> {product.brand}
              </p>
            )}

            <h1 className="pd-info__name">{product.name}</h1>

            {/* Rating row */}
            {avgRating > 0 && (
              <div className="pd-info__rating">
                <div className="pd-info__stars">{renderStars(avgRating)}</div>
                <span className="pd-info__rating-num">{avgRating.toFixed(1)}</span>
                <span className="pd-info__rating-count">({ratingCount.toLocaleString()} reviews)</span>
                <button className="pd-info__rating-link" onClick={() => setActiveTab('reviews')}>
                  Read reviews
                </button>
              </div>
            )}

            {/* Pricing */}
            <div className="pd-info__pricing">
              <span className="pd-info__price">${sellingPrice.toFixed(2)}</span>
              {discount > 0 && (
                <>
                  <span className="pd-info__original">${product.price.toFixed(2)}</span>
                  <span className="pd-info__save-badge">Save {discount}%</span>
                </>
              )}
            </div>

            {product.shortDescription && (
              <p className="pd-info__short-desc">{product.shortDescription}</p>
            )}

            {/* Stock */}
            <div className="pd-info__stock">
              {product.stock > 10 ? (
                <span className="pd-stock pd-stock--in">
                  <CheckIcon style={{ width: 14, height: 14 }} /> In Stock
                </span>
              ) : product.stock > 0 ? (
                <span className="pd-stock pd-stock--low">
                  ⚡ Only {product.stock} left — order soon!
                </span>
              ) : (
                <span className="pd-stock pd-stock--out">Out of Stock</span>
              )}
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="pd-info__qty">
                <label className="pd-info__qty-label">Quantity</label>
                <div className="pd-qty-control">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1}>
                    <MinusIcon style={{ width: 16, height: 16 }} />
                  </button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} disabled={quantity >= product.stock}>
                    <PlusIcon style={{ width: 16, height: 16 }} />
                  </button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="pd-info__actions">
              <button
                className={`btn btn-primary btn-lg pd-add-btn ${addedAnim ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                {product.stock === 0 ? 'Out of Stock'
                  : addedAnim ? (
                    <><CheckIcon style={{ width: 20, height: 20 }} /> Added to Cart!</>
                  ) : inCart ? (
                    <><CheckIcon style={{ width: 20, height: 20 }} /> In Cart</>
                  ) : (
                    <><ShoppingCartIcon style={{ width: 20, height: 20 }} /> Add to Cart</>
                  )
                }
              </button>
              <button
                className={`pd-wishlist-btn ${wishlisted ? 'active' : ''}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Wishlist"
              >
                {wishlisted
                  ? <HeartSolid style={{ width: 22, height: 22, color: '#ef4444' }} />
                  : <HeartIcon  style={{ width: 22, height: 22 }} />
                }
              </button>
              <button className="pd-share-btn" aria-label="Share">
                <ShareIcon style={{ width: 20, height: 20 }} />
              </button>
            </div>

            {/* Perks */}
            <div className="pd-perks">
              {PERKS.map(({ Icon, text }) => (
                <div key={text} className="pd-perk">
                  <Icon style={{ width: 16, height: 16, color: 'var(--color-primary)' }} />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            {/* Meta */}
            <div className="pd-meta">
              {product.sku && <p><span>SKU</span>{product.sku}</p>}
              {product.category && <p><span>Category</span>
                <Link to={`/products?category=${product.category._id}`}>{product.category.name}</Link>
              </p>}
              {product.tags?.length > 0 && (
                <p>
                  <span>Tags</span>
                  <span className="pd-tags">
                    {product.tags.map(t => (
                      <Link key={t} to={`/products?search=${t}`} className="pd-tag">{t}</Link>
                    ))}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Tabs ─────────────────────────────────────── */}
        <div className="pd-tabs">
          <div className="pd-tabs__nav">
            {['description', 'reviews'].map(tab => (
              <button
                key={tab}
                className={`pd-tabs__btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'description' ? 'Description' : `Reviews (${reviews.length})`}
              </button>
            ))}
          </div>

          <div className="pd-tabs__content">
            {activeTab === 'description' && (
              <div className="pd-description">
                <p>{product.description}</p>
                {product.tags?.length > 0 && (
                  <div className="pd-description__features">
                    {product.tags.map((t, i) => (
                      <div key={i} className="pd-description__feature">
                        <CheckIcon style={{ width: 16, height: 16, color: 'var(--color-success)' }} />
                        <span>{t.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="pd-reviews">
                {/* Rating summary */}
                {reviews.length > 0 && (
                  <div className="pd-rating-summary">
                    <div className="pd-rating-summary__big">
                      <span className="pd-rating-summary__num">{avgRating.toFixed(1)}</span>
                      <div className="pd-rating-summary__stars">{renderStars(avgRating)}</div>
                      <span className="pd-rating-summary__count">{ratingCount.toLocaleString()} reviews</span>
                    </div>
                    {/* Rating breakdown bars */}
                    <div className="pd-rating-breakdown">
                      {[5,4,3,2,1].map(star => {
                        const cnt = reviews.filter(r => Math.round(r.rating) === star).length;
                        const pct = reviews.length ? Math.round((cnt/reviews.length)*100) : 0;
                        return (
                          <div key={star} className="pd-rating-breakdown__row">
                            <span className="pd-rating-breakdown__label">{star} ★</span>
                            <div className="pd-rating-breakdown__bar">
                              <div className="pd-rating-breakdown__fill" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="pd-rating-breakdown__pct">{pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Write review */}
                {isAuth && (
                  <form className="pd-review-form" onSubmit={handleSubmitReview}>
                    <h3>Write a Review</h3>
                    <div className="form-group">
                      <label className="form-label">Your Rating *</label>
                      <div className="pd-star-picker">{renderStars(myRating, true, setMyRating)}</div>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="rv-title">Review Title</label>
                      <input id="rv-title" type="text" className="form-control"
                        placeholder="Summarise your experience…"
                        value={myTitle} onChange={e => setMyTitle(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="rv-comment">Your Review *</label>
                      <textarea id="rv-comment" className="form-control" rows={4}
                        placeholder="What did you love (or not)? Would you recommend it?"
                        value={myComment} onChange={e => setMyComment(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Submitting…' : 'Submit Review'}
                    </button>
                  </form>
                )}

                {/* Review list */}
                {reviews.length === 0 ? (
                  <div className="empty-state" style={{ padding: '48px 0' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
                    <h3>No reviews yet</h3>
                    <p>Be the first to review this product!</p>
                  </div>
                ) : (
                  <div className="pd-review-list">
                    {reviews.map(rev => (
                      <div key={rev._id} className="pd-review-item">
                        <div className="pd-review-item__header">
                          <img
                            src={rev.user?.avatar?.url ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.user?.name || 'U')}&background=6366f1&color=fff&bold=true`}
                            alt={rev.user?.name}
                            className="pd-review-item__avatar"
                          />
                          <div className="pd-review-item__meta">
                            <p className="pd-review-item__name">{rev.user?.name}</p>
                            <div className="pd-review-item__stars">{renderStars(rev.rating)}</div>
                          </div>
                          {rev.isVerifiedPurchase && (
                            <span className="badge badge-success" style={{ marginLeft: 'auto' }}>
                              <CheckIcon style={{ width: 11, height: 11 }} /> Verified
                            </span>
                          )}
                        </div>
                        {rev.title && <p className="pd-review-item__title">{rev.title}</p>}
                        <p className="pd-review-item__comment">{rev.comment}</p>
                        <p className="pd-review-item__date">
                          {new Date(rev.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="pd-related">
            <div className="section-header" style={{ marginBottom: 24 }}>
              <h2 className="section-title">You May Also Like</h2>
              <Link to={`/products?category=${product.category?._id}`} className="btn btn-secondary btn-sm">
                View All
              </Link>
            </div>
            <div className="products-grid">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      {/* ── Sticky Add-to-Cart Bar (mobile) ───────────────── */}
      {product.stock > 0 && (
        <div className="sticky-atc">
          <div>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 2 }}>{product.name}</p>
            <p className="sticky-atc__price">${sellingPrice.toFixed(2)}</p>
          </div>
          <button
            className={`btn btn-primary btn-lg sticky-atc__btn ${addedAnim ? 'added' : ''}`}
            onClick={handleAddToCart}
          >
            {addedAnim
              ? <><CheckIcon style={{ width:18, height:18 }} /> Added!</>
              : <><ShoppingCartIcon style={{ width:18, height:18 }} /> Add to Cart</>
            }
          </button>
        </div>
      )}
    </>
  );
};

export default ProductDetailPage;
