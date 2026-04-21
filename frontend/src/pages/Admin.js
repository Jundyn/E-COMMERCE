import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../hooks/useApi';
import './Admin.css';

const TABS = ['Dashboard', 'Products', 'Orders', 'Users'];

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    loadAll();
  }, [user]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, p, o, u] = await Promise.all([
        api.get('/users/stats', user.token),
        api.get('/products?limit=100', user.token),
        api.get('/orders', user.token),
        api.get('/users', user.token),
      ]);
      setStats(s.data); setProducts(p.data.products); setOrders(o.data); setUsers(u.data);
    } finally { setLoading(false); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`, user.token);
    setProducts(p => p.filter(x => x._id !== id));
    setMsg('Product deleted.');
  };

  const updateOrderStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status }, user.token);
    setOrders(o => o.map(x => x._id === id ? { ...x, status } : x));
    setMsg('Order status updated.');
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await api.delete(`/users/${id}`, user.token);
    setUsers(u => u.filter(x => x._id !== id));
    setMsg('User deleted.');
  };

  if (loading) return <div className="spinner-wrap" style={{paddingTop:'120px'}}><div className="spinner"/></div>;

  const statCards = [
    { label: 'Total Revenue', value: `$${stats?.revenue?.toLocaleString('en-US', {minimumFractionDigits:2})}`, icon: '💰' },
    { label: 'Total Orders', value: stats?.orders, icon: '📦' },
    { label: 'Total Products', value: stats?.products, icon: '🛍️' },
    { label: 'Total Users', value: stats?.users, icon: '👥' },
  ];

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Panel</h1>
          <div className="admin-tabs">
            {TABS.map((t, i) => (
              <button key={t} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}>{t}</button>
            ))}
          </div>
        </div>

        {msg && <div className="alert alert-success" style={{marginBottom:24}}>{msg}</div>}

        {/* Dashboard */}
        {tab === 0 && (
          <div className="admin-dashboard">
            <div className="stat-cards">
              {statCards.map(s => (
                <div key={s.label} className="stat-card">
                  <span className="stat-icon">{s.icon}</span>
                  <div>
                    <p className="stat-value">{s.value}</p>
                    <p className="stat-label">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="recent-orders">
              <h2>Recent Orders</h2>
              <table className="admin-table">
                <thead><tr><th>ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {orders.slice(0, 5).map(o => (
                    <tr key={o._id}>
                      <td><code>#{o._id.slice(-6).toUpperCase()}</code></td>
                      <td>{o.user?.name || 'N/A'}</td>
                      <td>${o.totalPrice.toFixed(2)}</td>
                      <td><span className={`status-pill ${o.status}`}>{o.status}</span></td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Products */}
        {tab === 1 && (
          <div>
            <div className="tab-header">
              <h2>Products ({products.length})</h2>
            </div>
            <table className="admin-table">
              <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id}>
                    <td><img src={p.image} alt={p.name} className="table-img" /></td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>${p.price.toFixed(2)}</td>
                    <td><span className={p.stock < 5 ? 'low-stock' : ''}>{p.stock}</span></td>
                    <td>★ {p.rating.toFixed(1)}</td>
                    <td>
                      <button className="action-btn delete" onClick={() => deleteProduct(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Orders */}
        {tab === 2 && (
          <div>
            <h2>All Orders ({orders.length})</h2>
            <table className="admin-table">
              <thead><tr><th>ID</th><th>Customer</th><th>Total</th><th>Paid</th><th>Status</th><th>Date</th><th>Update Status</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td><code>#{o._id.slice(-6).toUpperCase()}</code></td>
                    <td>{o.user?.name || 'N/A'}</td>
                    <td>${o.totalPrice.toFixed(2)}</td>
                    <td>{o.isPaid ? '✅' : '❌'}</td>
                    <td><span className={`status-pill ${o.status}`}>{o.status}</span></td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>
                      <select value={o.status} onChange={e => updateOrderStatus(o._id, e.target.value)} className="status-select">
                        {['pending','processing','shipped','delivered','cancelled'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Users */}
        {tab === 3 && (
          <div>
            <h2>All Users ({users.length})</h2>
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.isAdmin ? <span className="badge badge-gold">Admin</span> : 'User'}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      {!u.isAdmin && <button className="action-btn delete" onClick={() => deleteUser(u._id)}>Delete</button>}
                    </td>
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
