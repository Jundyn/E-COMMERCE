import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import './Profile.css';

export default function Profile() {
  const { user, login } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password && password !== confirm) { setError('Passwords do not match'); return; }
    setLoading(true); setMsg(''); setError('');
    try {
      const body = { name, email, ...(password ? { password } : {}) };
      const { data } = await api.put('/auth/profile', body, user?.token);
      login(data);
      setMsg('Profile updated successfully!');
      setPassword(''); setConfirm('');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="profile-page page-enter">
      <div className="container">
        <div className="profile-layout">
          <div className="profile-sidebar">
            <div className="avatar-circle">{user?.name?.[0]?.toUpperCase()}</div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
            {user?.isAdmin && <span className="admin-badge">Admin</span>}
          </div>
          <div className="profile-form">
            <h1>My Profile</h1>
            {msg && <div className="alert alert-success">{msg}</div>}
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <h3>Personal Information</h3>
              <div className="form-group">
                <label>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <h3>Change Password</h3>
              <div className="form-group">
                <label>New Password <span>(leave blank to keep current)</span></label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength="6" />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
