import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

export default function Cart() {
  const { cart, cartTotal, updateItem, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const items = cart.items || [];
  const shipping = cartTotal > 100 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="cart-page page-enter">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-icon">🛍️</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page page-enter">
      <div className="container">
        <div className="cart-header">
          <h1>Shopping Cart</h1>
          <button className="clear-btn" onClick={clearCart}>Clear Cart</button>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {items.map(item => {
              const product = item.product;
              if (!product) return null;
              return (
                <div key={product._id} className="cart-item">
                  <img src={product.image} alt={product.name} className="item-image" />
                  <div className="item-details">
                    <Link to={`/products/${product._id}`} className="item-name">{product.name}</Link>
                    <p className="item-brand">{product.brand}</p>
                    <p className="item-price">${product.price.toFixed(2)}</p>
                  </div>
                  <div className="item-qty">
                    <button onClick={() => updateItem(product._id, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateItem(product._id, item.quantity + 1)} disabled={item.quantity >= product.stock}>+</button>
                  </div>
                  <div className="item-subtotal">${(product.price * item.quantity).toFixed(2)}</div>
                  <button className="remove-btn" onClick={() => removeItem(product._id)} aria-label="Remove">✕</button>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-rows">
              <div className="summary-row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? <span className="free">FREE</span> : `$${shipping.toFixed(2)}`}</span></div>
              <div className="summary-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="summary-row total"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
            {cartTotal < 100 && (
              <p className="free-shipping-note">Add ${(100 - cartTotal).toFixed(2)} more for free shipping!</p>
            )}
            <button
              className="btn btn-primary btn-block checkout-btn"
              onClick={() => user ? navigate('/checkout') : navigate('/login?redirect=checkout')}
            >
              Proceed to Checkout
            </button>
            <Link to="/products" className="continue-link">← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
