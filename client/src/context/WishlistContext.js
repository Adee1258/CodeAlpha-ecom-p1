/**
 * context/WishlistContext.js — Local Wishlist (No Backend)
 * Stored in localStorage always
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('wishlist');
      if (saved) setItems(JSON.parse(saved));
    } catch { setItems([]); }
  }, []);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(items));
  }, [items]);

  const toggleWishlist = useCallback((product) => {
    const isWishlisted = items.some(i => (typeof i === 'object' ? i._id : i) === product._id);
    if (isWishlisted) {
      setItems(prev => prev.filter(i => (typeof i === 'object' ? i._id : i) !== product._id));
      toast.success('Removed from wishlist');
    } else {
      setItems(prev => [...prev, product]);
      toast.success('Added to wishlist ❤️');
    }
  }, [items]);

  const isInWishlist = useCallback(
    (productId) => items.some(i => (typeof i === 'object' ? i._id : i) === productId),
    [items]
  );

  const clearWishlist = useCallback(() => setItems([]), []);

  return (
    <WishlistContext.Provider value={{ items, loading: false, toggleWishlist, isInWishlist, clearWishlist, count: items.length }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};

export default WishlistContext;
