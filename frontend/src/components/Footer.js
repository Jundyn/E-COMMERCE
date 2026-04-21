import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <h2>LUXE</h2>
            <p>Curated premium products for the discerning shopper. Quality over quantity, always.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Shop</h4>
              <Link to="/products">All Products</Link>
              <Link to="/products?category=Electronics">Electronics</Link>
              <Link to="/products?category=Clothing">Clothing</Link>
              <Link to="/products?category=Footwear">Footwear</Link>
              <Link to="/products?category=Home">Home & Living</Link>
            </div>
            <div className="footer-col">
              <h4>Account</h4>
              <Link to="/login">Sign In</Link>
              <Link to="/register">Create Account</Link>
              <Link to="/orders">My Orders</Link>
              <Link to="/profile">Profile</Link>
            </div>
            <div className="footer-col">
              <h4>Help</h4>
              <a href="#">FAQ</a>
              <a href="#">Shipping Policy</a>
              <a href="#">Returns</a>
              <a href="#">Contact Us</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} LUXE. All rights reserved.</p>
          <div className="footer-legal">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
