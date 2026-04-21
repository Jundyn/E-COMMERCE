import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import './Checkout.css';

const STEPS = ['Shipping', 'Payment', 'Review'];

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [shipping, setShipping] = useState({
    fullName: user?.name || '', street: '', city: '', state: '', zipCode: '', country: 'US',
  });
  const [payment, setPayment] = useState('Credit Card');

  const items = cart.items || [];
  const shippingCost = cartTotal > 100 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shippingCost + tax;

  const handleShipping = (e) => {
    e.preventDefault();
    setStep(1);
  };

  const handlePayment = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const orderItems = items.map(i => ({
        product: i.product._id, name: i.product.name,
        image: i.product.image, price: i.product.price, quantity: i.quantity,
      }));
      const { data } = await api.post('/orders', {
        items: orderItems, shippingAddress: shipping, paymentMethod: payment,
        itemsPrice: cartTotal, shippingPrice: shippingCost, taxPrice: tax, totalPrice: total,
      }, user.token);
      await clearCart();
      navigate(`/orders/${data._id}?success=true`);
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="checkout-page page-enter">
      <div className="container">
        <div className="checkout-header">
          <h1>Checkout</h1>
          <div className="step-indicator">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`step ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                  <div className="step-circle">{i < step ? '✓' : i + 1}</div>
                  <span>{s}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'done' : ''}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="checkout-layout">
          <div className="checkout-form">
            {/* Step 0: Shipping */}
            {step === 0 && (
              <form onSubmit={handleShipping} className="form-section">
                <h2>Shipping Address</h2>
                <div className="form-group">
                  <label>Full Name</label>
                  <input value={shipping.fullName} onChange={e => setShipping({...shipping, fullName: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Street Address</label>
                  <input value={shipping.street} onChange={e => setShipping({...shipping, street: e.target.value})} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input value={shipping.city} onChange={e => setShipping({...shipping, city: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>State</label>
                    <input value={shipping.state} onChange={e => setShipping({...shipping, state: e.target.value})} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>ZIP Code</label>
                    <input value={shipping.zipCode} onChange={e => setShipping({...shipping, zipCode: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <select value={shipping.country} onChange={e => setShipping({...shipping, country: e.target.value})}>
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="GB">United Kingdom</option>
                      <option value="AU">Australia</option>
                      <option value="NG">Nigeria</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-block">Continue to Payment</button>
              </form>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <form onSubmit={handlePayment} className="form-section">
                <h2>Payment Method</h2>
                <div className="payment-options">
                  {['Credit Card', 'PayPal', 'Bank Transfer'].map(m => (
                    <label key={m} className={`payment-option ${payment === m ? 'selected' : ''}`}>
                      <input type="radio" name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)} />
                      <div className="payment-info">
                        <span className="payment-name">{m}</span>
                        <span className="payment-sub">
                          {m === 'Credit Card' ? 'Visa, Mastercard, Amex' : m === 'PayPal' ? 'Pay with your PayPal account' : 'Direct bank transfer'}
                        </span>
                      </div>
                      <div className="radio-circle" />
                    </label>
                  ))}
                </div>
                <div className="form-nav">
                  <button type="button" className="btn btn-outline" onClick={() => setStep(0)}>← Back</button>
                  <button type="submit" className="btn btn-primary">Review Order →</button>
                </div>
              </form>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div className="form-section">
                <h2>Review Order</h2>
                {error && <div className="alert alert-error">{error}</div>}
                <div className="review-section">
                  <div className="review-block">
                    <div className="review-block-header"><span>Shipping To</span><button onClick={() => setStep(0)}>Edit</button></div>
                    <p>{shipping.fullName}</p>
                    <p>{shipping.street}, {shipping.city}, {shipping.state} {shipping.zipCode}</p>
                    <p>{shipping.country}</p>
                  </div>
                  <div className="review-block">
                    <div className="review-block-header"><span>Payment</span><button onClick={() => setStep(1)}>Edit</button></div>
                    <p>{payment}</p>
                  </div>
                </div>
                <div className="order-items-review">
                  {items.map(i => i.product && (
                    <div key={i.product._id} className="order-item-row">
                      <img src={i.product.image} alt={i.product.name} />
                      <span>{i.product.name} × {i.quantity}</span>
                      <span>${(i.product.price * i.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="form-nav">
                  <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-gold" onClick={handlePlaceOrder} disabled={loading}>
                    {loading ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="checkout-summary">
            <h3>Order Summary</h3>
            <div className="summary-items">
              {items.map(i => i.product && (
                <div key={i.product._id} className="summary-item">
                  <img src={i.product.image} alt={i.product.name} />
                  <div>
                    <p>{i.product.name}</p>
                    <p>Qty: {i.quantity}</p>
                  </div>
                  <span>${(i.product.price * i.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="summary-totals">
              <div className="summary-row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span></div>
              <div className="summary-row"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
              <div className="summary-row total"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
