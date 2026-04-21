import React, { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import './Orders.css';

const STATUS_COLORS = {
  pending: '#f59e0b', processing: '#3b82f6', shipped: '#8b5cf6',
  delivered: '#10b981', cancelled: '#ef4444',
};

export function OrdersList() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/myorders', user?.token).then(r => { setOrders(r.data); setLoading(false); });
  }, []);

  if (loading) return <div className="spinner-wrap" style={{paddingTop:'120px'}}><div className="spinner"/></div>;

  return (
    <div className="orders-page page-enter">
      <div className="container">
        <h1>My Orders</h1>
        {orders.length === 0 ? (
          <div className="empty-orders">
            <p>No orders yet.</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td><code>#{o._id.slice(-8).toUpperCase()}</code></td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                    <td><strong>${o.totalPrice.toFixed(2)}</strong></td>
                    <td><span className="status-badge" style={{background: STATUS_COLORS[o.status]+'20', color: STATUS_COLORS[o.status]}}>{o.status}</span></td>
                    <td><span className={o.isPaid ? 'paid' : 'unpaid'}>{o.isPaid ? 'Paid' : 'Pending'}</span></td>
                    <td><Link to={`/orders/${o._id}`} className="view-link">View →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const success = searchParams.get('success');
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`, user?.token).then(r => { setOrder(r.data); setLoading(false); });
  }, [id]);

  if (loading) return <div className="spinner-wrap" style={{paddingTop:'120px'}}><div className="spinner"/></div>;
  if (!order) return <div className="container" style={{paddingTop:'120px'}}>Order not found.</div>;

  return (
    <div className="order-detail-page page-enter">
      <div className="container">
        {success && <div className="alert alert-success order-success">🎉 Order placed successfully! Thank you for your purchase.</div>}
        <div className="order-header">
          <div>
            <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="order-date">Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'})}</p>
          </div>
          <span className="status-badge large" style={{background: STATUS_COLORS[order.status]+'20', color: STATUS_COLORS[order.status]}}>
            {order.status}
          </span>
        </div>

        <div className="order-layout">
          <div className="order-main">
            {/* Items */}
            <div className="order-section">
              <h2>Items Ordered</h2>
              <div className="order-items">
                {order.items.map((item, i) => (
                  <div key={i} className="order-item">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <p className="item-name">{item.name}</p>
                      <p className="item-qty">Quantity: {item.quantity}</p>
                    </div>
                    <p className="item-total">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping */}
            <div className="order-section">
              <h2>Shipping Address</h2>
              <p>{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
              <p>{order.shippingAddress.country}</p>
              <p className={`delivery-status ${order.isDelivered ? 'delivered' : 'pending'}`}>
                {order.isDelivered ? `Delivered on ${new Date(order.deliveredAt).toLocaleDateString()}` : 'Not yet delivered'}
              </p>
            </div>

            {/* Payment */}
            <div className="order-section">
              <h2>Payment</h2>
              <p>Method: {order.paymentMethod}</p>
              <p className={`payment-status ${order.isPaid ? 'paid' : 'unpaid'}`}>
                {order.isPaid ? `Paid on ${new Date(order.paidAt).toLocaleDateString()}` : 'Payment pending'}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="order-summary-panel">
            <h2>Order Summary</h2>
            <div className="summary-rows">
              <div className="summary-row"><span>Items</span><span>${order.itemsPrice.toFixed(2)}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice.toFixed(2)}`}</span></div>
              <div className="summary-row"><span>Tax</span><span>${order.taxPrice.toFixed(2)}</span></div>
              <div className="summary-row total"><span>Total</span><span>${order.totalPrice.toFixed(2)}</span></div>
            </div>
          </div>
        </div>

        <Link to="/orders" className="back-link">← Back to Orders</Link>
      </div>
    </div>
  );
}
