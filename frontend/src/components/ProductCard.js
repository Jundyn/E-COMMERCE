import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './ProductCard.css';

function Stars({ rating }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} className={`star ${s <= Math.round(rating) ? '' : 'empty'}`}>★</span>
      ))}
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    await addToCart(product._id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`} className="card-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {discount && <span className="discount-badge">-{discount}%</span>}
        {product.featured && <span className="featured-badge">Featured</span>}
        {product.stock === 0 && <div className="out-of-stock-overlay">Out of Stock</div>}
        <div className="card-hover-overlay">
          <button
            className={`quick-add-btn ${added ? 'added' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock === 0 || loading}
          >
            {added ? '✓ Added' : 'Quick Add'}
          </button>
        </div>
      </Link>
      <div className="card-info">
        <div className="card-meta">
          <span className="card-brand">{product.brand}</span>
          {product.numReviews > 0 && (
            <div className="card-rating">
              <Stars rating={product.rating} />
              <span className="review-count">({product.numReviews})</span>
            </div>
          )}
        </div>
        <Link to={`/products/${product._id}`}>
          <h3 className="card-name">{product.name}</h3>
        </Link>
        <div className="card-price">
          <span className="price">${product.price.toFixed(2)}</span>
          {product.originalPrice && (
            <span className="original-price">${product.originalPrice.toFixed(2)}</span>
          )}
        </div>
      </div>
    </div>
  );
}
