/**
 * pages/customer/WishlistPage.js — Wishlist
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useWishlist } from '../../context/WishlistContext';
import { useCart }     from '../../context/CartContext';
import ProductCard     from '../../components/product/ProductCard';
import Spinner         from '../../components/common/Spinner';

const WishlistPage = () => {
  const { items, loading, clearWishlist } = useWishlist();

  if (loading) return <Spinner fullScreen />;

  return (
    <>
      <Helmet><title>Wishlist — EcomStore</title></Helmet>

      <div className="page-header">
        <div className="container">
          <h1>My Wishlist</h1>
          <p>{items.length} {items.length === 1 ? 'item' : 'items'}</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '48px' }}>
        {items.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: '64px' }}>♡</p>
            <h3>Your wishlist is empty</h3>
            <p>Save items you love and find them here later.</p>
            <Link to="/products" className="btn btn-primary" style={{ marginTop: '16px' }}>
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
              <button className="btn btn-secondary btn-sm" onClick={clearWishlist}>Clear All</button>
            </div>
            <div className="products-grid">
              {items.map((product) => (
                <ProductCard key={product._id || product} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default WishlistPage;
