/**
 * components/product/ProductCard.js — Extreme Edition
 * New: 3D tilt on hover, animated rating bar, compare badge, hot badge
 */
import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartIcon, ShoppingCartIcon, EyeIcon,
  CheckIcon, StarIcon, TagIcon, FireIcon,
} from '@heroicons/react/24/outline';
import {
  HeartIcon  as HeartSolid,
  StarIcon   as StarSolid,
  CheckIcon  as CheckSolid,
} from '@heroicons/react/24/solid';
import { useCart }     from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart, isInCart }          = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [imgLoaded,  setImgLoaded]  = useState(false);
  const [addedAnim,  setAddedAnim]  = useState(false);
  const [tilt,       setTilt]       = useState({ x: 0, y: 0 });
  const cardRef                     = useRef(null);

  if (!product) return null;

  const { _id, name, slug, images, price, discountPrice, ratings, stock, isFeatured, brand, soldCount } = product;

  const image = images?.[0]?.url
    ? images[0].url
    : `https://picsum.photos/seed/${_id}/400/400`;
  const sellingPrice = discountPrice > 0 && discountPrice < price ? discountPrice : price;
  const discount     = discountPrice > 0 && discountPrice < price ? Math.round(((price-discountPrice)/price)*100) : 0;
  const inCart       = isInCart(_id);
  const wishlisted   = isInWishlist(_id);
  const inStock      = stock > 0;
  const avgRating    = ratings?.average || 0;
  const ratingCount  = ratings?.count   || 0;
  const isHot        = (soldCount || 0) > 100 || ratingCount > 500;

  /* ── 3D tilt handlers ─────────────────────────────────── */
  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = (e.clientX - left) / width  - 0.5;
    const y = (e.clientY - top)  / height - 0.5;
    setTilt({ x: y * 8, y: -x * 8 });
  };
  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!inStock || inCart) return;
    addToCart(product);
    setAddedAnim(true);
    setTimeout(() => setAddedAnim(false), 1800);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product);
  };

  const renderStars = () =>
    Array.from({ length: 5 }).map((_, i) =>
      i < Math.round(avgRating)
        ? <StarSolid key={i} className="pc-star pc-star--filled" />
        : <StarIcon  key={i} className="pc-star pc-star--empty"  />
    );

  return (
    <article
      ref={cardRef}
      className={`product-card ${!inStock ? 'product-card--out-of-stock' : ''}`}
      style={{
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: tilt.x === 0 && tilt.y === 0 ? 'transform 0.55s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s' : 'transform 0.1s linear',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* ── Image ──────────────────────────────────────────── */}
      <Link to={`/products/${slug || _id}`} className="product-card__image-wrap">
        {!imgLoaded && <div className="product-card__skeleton" />}
        <img
          src={image} alt={name}
          className={`product-card__image ${imgLoaded ? 'loaded' : ''}`}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={(e) => {
            e.target.src = `https://picsum.photos/seed/${_id}/400/400`;
            setImgLoaded(true);
          }}
        />

        {/* Hover overlay */}
        <div className="product-card__overlay">
          <button
            className="product-card__quick-btn"
            aria-label="Quick view"
            onClick={(e) => {
              e.preventDefault();
              window.location.href = `/products/${slug || _id}`;
            }}
          >
            <EyeIcon />
            <span>Quick View</span>
          </button>
        </div>

        {/* Badges */}
        <div className="product-card__badges">
          {discount > 0 && (
            <span className="product-card__badge product-card__badge--sale">
              <TagIcon /> -{discount}%
            </span>
          )}
          {isHot && !discount && (
            <span className="product-card__badge product-card__badge--hot">
              <FireIcon /> Hot
            </span>
          )}
          {isFeatured && (
            <span className="product-card__badge product-card__badge--featured">
              <StarSolid /> Featured
            </span>
          )}
          {!inStock && (
            <span className="product-card__badge product-card__badge--out">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          className={`product-card__wishlist ${wishlisted ? 'active' : ''}`}
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
        >
          {wishlisted
            ? <HeartSolid className="product-card__wishlist-icon product-card__wishlist-icon--active" />
            : <HeartIcon  className="product-card__wishlist-icon" />
          }
        </button>
      </Link>

      {/* ── Body ───────────────────────────────────────────── */}
      <div className="product-card__body">
        {brand && <p className="product-card__brand">{brand}</p>}

        <Link to={`/products/${slug || _id}`} className="product-card__name">
          {name}
        </Link>

        {/* Stars + rating bar */}
        {avgRating > 0 && (
          <div className="product-card__rating">
            <div className="product-card__stars">{renderStars()}</div>
            <span className="product-card__rating-count">({ratingCount})</span>
            {/* Micro rating bar */}
            <div className="product-card__rating-bar">
              <div
                className="product-card__rating-bar-fill"
                style={{ width: `${(avgRating / 5) * 100}%` }}
              />
            </div>
            <span className="product-card__rating-num">{avgRating.toFixed(1)}</span>
          </div>
        )}

        {/* Pricing */}
        <div className="product-card__pricing">
          <span className="product-card__price">${sellingPrice.toFixed(2)}</span>
          {discount > 0 && (
            <>
              <span className="product-card__original">${price.toFixed(2)}</span>
              <span className="product-card__save">Save ${(price-sellingPrice).toFixed(2)}</span>
            </>
          )}
        </div>

        {/* Stock indicator */}
        {inStock && stock <= 10 && (
          <p className="product-card__low-stock">
            ⚡ Only {stock} left!
          </p>
        )}

        {/* Add to cart */}
        <button
          className={`product-card__cta ${inCart ? 'in-cart' : ''} ${addedAnim ? 'added' : ''} ${!inStock ? 'out-of-stock' : ''}`}
          onClick={handleAddToCart}
          disabled={!inStock}
          aria-label={inCart ? 'Already in cart' : `Add ${name} to cart`}
        >
          {!inStock ? (
            <span className="product-card__cta-inner">Sold Out</span>
          ) : inCart ? (
            <span className="product-card__cta-inner">
              <CheckSolid className="product-card__cta-icon" /> In Cart
            </span>
          ) : addedAnim ? (
            <span className="product-card__cta-inner">
              <CheckIcon className="product-card__cta-icon" /> Added!
            </span>
          ) : (
            <span className="product-card__cta-inner">
              <ShoppingCartIcon className="product-card__cta-icon" /> Add to Cart
            </span>
          )}
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
