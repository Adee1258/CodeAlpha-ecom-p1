/**
 * components/cart/CartItem.js — Single cart line item
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import './CartItem.css';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity, variant } = item;

  const price = product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;

  const image = product.images?.[0]?.url || 'https://via.placeholder.com/80x80?text=?';

  return (
    <div className="cart-item">
      <Link to={`/products/${product.slug || product._id}`} className="cart-item__image-wrap">
        <img src={image} alt={product.name} className="cart-item__image" loading="lazy" />
      </Link>

      <div className="cart-item__info">
        <Link to={`/products/${product.slug || product._id}`} className="cart-item__name">
          {product.name}
        </Link>
        {variant && <p className="cart-item__variant">{variant}</p>}
        <p className="cart-item__unit-price">${price.toFixed(2)} each</p>
      </div>

      <div className="cart-item__qty">
        <button
          className="cart-item__qty-btn"
          onClick={() => updateQuantity(product._id, variant, quantity - 1)}
          aria-label="Decrease quantity"
        >−</button>
        <span className="cart-item__qty-value" aria-label={`Quantity: ${quantity}`}>{quantity}</span>
        <button
          className="cart-item__qty-btn"
          onClick={() => updateQuantity(product._id, variant, quantity + 1)}
          disabled={quantity >= product.stock}
          aria-label="Increase quantity"
        >+</button>
      </div>

      <div className="cart-item__subtotal">
        ${(price * quantity).toFixed(2)}
      </div>

      <button
        className="cart-item__remove"
        onClick={() => removeFromCart(product._id, variant)}
        aria-label={`Remove ${product.name} from cart`}
      >
        ✕
      </button>
    </div>
  );
};

export default CartItem;
