/**
 * context/CartContext.js — Shopping Cart Context
 * Persists cart in localStorage, handles add/update/remove/clear
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

// ─── Reducer ──────────────────────────────────────────────────────────────────
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return { ...state, items: action.payload };

    case 'ADD_ITEM': {
      const { product, quantity = 1, variant = '' } = action.payload;
      const key      = `${product._id}-${variant}`;
      const existing = state.items.find((i) => `${i.product._id}-${i.variant}` === key);

      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            `${i.product._id}-${i.variant}` === key
              ? { ...i, quantity: i.quantity + quantity }
              : i
          ),
        };
      }
      return { ...state, items: [...state.items, { product, quantity, variant }] };
    }

    case 'UPDATE_QUANTITY': {
      const { productId, variant, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(
            (i) => !(i.product._id === productId && i.variant === variant)
          ),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.product._id === productId && i.variant === variant
            ? { ...i, quantity }
            : i
        ),
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(
          (i) => !(i.product._id === action.payload.productId && i.variant === action.payload.variant)
        ),
      };

    case 'CLEAR_CART':
      return { ...state, items: [] };

    default:
      return state;
  }
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cart');
      if (saved) {
        dispatch({ type: 'SET_CART', payload: JSON.parse(saved) });
      }
    } catch { /* ignore parse errors */ }
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state.items));
  }, [state.items]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const addToCart = useCallback((product, quantity = 1, variant = '') => {
    dispatch({ type: 'ADD_ITEM', payload: { product, quantity, variant } });
    toast.success(`"${product.name}" added to cart`);
  }, []);

  const updateQuantity = useCallback((productId, variant, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, variant, quantity } });
  }, []);

  const removeFromCart = useCallback((productId, variant = '') => {
    dispatch({ type: 'REMOVE_ITEM', payload: { productId, variant } });
    toast.success('Item removed from cart');
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const isInCart = useCallback(
    (productId, variant = '') =>
      state.items.some((i) => i.product._id === productId && i.variant === variant),
    [state.items]
  );

  // ── Computed totals ───────────────────────────────────────────────────────
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);

  const itemsPrice = state.items.reduce((sum, i) => {
    const price =
      i.product.discountPrice > 0 && i.product.discountPrice < i.product.price
        ? i.product.discountPrice
        : i.product.price;
    return sum + price * i.quantity;
  }, 0);

  const shippingPrice = itemsPrice >= 50 ? 0 : 9.99;
  const taxPrice      = Math.round(itemsPrice * 0.08 * 100) / 100;
  const totalPrice    = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100;

  const value = {
    items:        state.items,
    itemCount,
    itemsPrice:   Math.round(itemsPrice * 100) / 100,
    shippingPrice,
    taxPrice,
    totalPrice,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isInCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

export default CartContext;
