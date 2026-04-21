import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../hooks/useApi';
import './Home.css';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, catRes] = await Promise.all([
          api.get('/products/featured'),
          api.get('/products/categories'),
        ]);
        setFeatured(featRes.data);
        setCategories(catRes.data);
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const categoryIcons = {
    Electronics: '⚡', Clothing: '👕', Footwear: '👟',
    Kitchen: '🍳', Home: '🏡', Computers: '💻',
  };

  return (
    <div className="home page-enter">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">New Collection 2025</p>
          <h1 className="hero-title">
            Elevate Your<br /><em>Everyday</em>
          </h1>
          <p className="hero-sub">Curated premium products crafted for those who demand excellence.</p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary">Explore Collection</Link>
            <Link to="/products?category=Electronics" className="btn btn-outline">Electronics →</Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-img-wrap">
            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900" alt="Hero" />
          </div>
          <div className="hero-float-card">
            <p>✦ Free shipping on orders over $100</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Shop by Category</h2>
            <Link to="/products" className="see-all">View All →</Link>
          </div>
          <div className="category-grid">
            {categories.map(cat => (
              <Link key={cat} to={`/products?category=${encodeURIComponent(cat)}`} className="category-card">
                <span className="cat-icon">{categoryIcons[cat] || '🛍️'}</span>
                <span className="cat-name">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <Link to="/products" className="see-all">View All →</Link>
          </div>
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Value props banner */}
      <section className="value-props">
        <div className="container">
          <div className="props-grid">
            {[
              { icon: '🚚', title: 'Free Shipping', text: 'On orders over $100' },
              { icon: '↩️', title: 'Easy Returns', text: '30-day return policy' },
              { icon: '🔒', title: 'Secure Payment', text: 'SSL encrypted checkout' },
              { icon: '⭐', title: 'Quality Guarantee', text: 'Only premium brands' },
            ].map(p => (
              <div key={p.title} className="prop-item">
                <span className="prop-icon">{p.icon}</span>
                <div>
                  <h4>{p.title}</h4>
                  <p>{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
