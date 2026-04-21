import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import './ProductDetail.css';

function Stars({ rating, interactive, onRate }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="stars" style={{ cursor: interactive ? 'pointer' : 'default' }}>
      {[1,2,3,4,5].map(s => (
        <span key={s}
          className={`star ${s <= (hovered || Math.round(rating)) ? '' : 'empty'}`}
          onMouseEnter={() => interactive && setHovered(s)}
          onMouseLeave={() => interactive && setHovered(0)}
          onClick={() => interactive && onRate && onRate(s)}
        >★</span>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch { navigate('/products'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    await addToCart(product._id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setReviewLoading(true);
    try {
      await api.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewComment }, user.token);
      setReviewMsg('Review submitted successfully!');
      setReviewComment('');
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch (err) {
      setReviewMsg(err.message);
    } finally { setReviewLoading(false); }
  };

  if (loading) return <div className="spinner-wrap" style={{paddingTop:'120px'}}><div className="spinner"/></div>;
  if (!product) return null;

  const images = product.images?.length ? [product.image, ...product.images] : [product.image];
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : null;

  return (
    <div className="product-detail page-enter">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <a href="/products">Shop</a> <span>/</span>
          <a href={`/products?category=${product.category}`}>{product.category}</a> <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="detail-grid">
          {/* Images */}
          <div className="detail-images">
            <div className="main-image">
              <img src={images[activeImg]} alt={product.name} />
              {discount && <span className="discount-badge">-{discount}%</span>}
            </div>
            {images.length > 1 && (
              <div className="thumb-row">
                {images.map((img, i) => (
                  <button key={i} className={`thumb ${activeImg === i ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-info">
            <div className="detail-brand">{product.brand}</div>
            <h1 className="detail-name">{product.name}</h1>
            <div className="detail-rating">
              <Stars rating={product.rating} />
              <span>{product.rating.toFixed(1)} ({product.numReviews} reviews)</span>
            </div>
            <div className="detail-price">
              <span className="price">${product.price.toFixed(2)}</span>
              {product.originalPrice && <span className="original-price">${product.originalPrice.toFixed(2)}</span>}
              {discount && <span className="badge badge-gold">Save {discount}%</span>}
            </div>
            <p className="detail-desc">{product.description}</p>

            <div className="detail-meta">
              <div className="meta-row"><span>Availability:</span> <span className={product.stock > 0 ? 'in-stock' : 'out-stock'}>{product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}</span></div>
              <div className="meta-row"><span>Category:</span> <a href={`/products?category=${product.category}`}>{product.category}</a></div>
              {product.tags?.length > 0 && (
                <div className="meta-row"><span>Tags:</span> <span>{product.tags.join(', ')}</span></div>
              )}
            </div>

            {product.stock > 0 && (
              <div className="detail-actions">
                <div className="qty-selector">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <button className={`btn btn-primary add-btn ${added ? 'added' : ''}`} onClick={handleAddToCart} style={{flex:1}}>
                  {added ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="reviews-section">
          <h2>Customer Reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="no-reviews">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="reviews-list">
              {product.reviews.map(r => (
                <div key={r._id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-avatar">{r.name[0].toUpperCase()}</div>
                    <div>
                      <div className="reviewer-name">{r.name}</div>
                      <Stars rating={r.rating} />
                    </div>
                    <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="review-comment">{r.comment}</p>
                </div>
              ))}
            </div>
          )}

          {user && (
            <form className="review-form" onSubmit={handleReview}>
              <h3>Write a Review</h3>
              {reviewMsg && <div className={`alert ${reviewMsg.includes('success') ? 'alert-success' : 'alert-error'}`}>{reviewMsg}</div>}
              <div className="form-group">
                <label>Rating</label>
                <Stars rating={reviewRating} interactive onRate={setReviewRating} />
              </div>
              <div className="form-group">
                <label>Comment</label>
                <textarea rows="4" value={reviewComment} onChange={e => setReviewComment(e.target.value)} required />
              </div>
              <button className="btn btn-primary" type="submit" disabled={reviewLoading}>
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
