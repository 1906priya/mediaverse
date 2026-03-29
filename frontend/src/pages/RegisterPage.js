import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', channelName: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.username, form.email, form.password, form.channelName);
      toast.success('Account created! Welcome to MediaVerse 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">▶</div>
          <span>MediaVerse</span>
        </div>

        <h1 className="auth-title">Join MediaVerse</h1>
        <p className="auth-subtitle">Create your account and start sharing</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label>Username *</label>
              <input name="username" placeholder="cooluser123" value={form.username} onChange={change} required />
            </div>
            <div className="form-group">
              <label>Channel Name</label>
              <input name="channelName" placeholder="My Awesome Channel" value={form.channelName} onChange={change} />
            </div>
          </div>
          <div className="form-group">
            <label>Email Address *</label>
            <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={change} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input type="password" name="password" placeholder="Min. 6 characters" value={form.password} onChange={change} required />
            </div>
            <div className="form-group">
              <label>Confirm Password *</label>
              <input type="password" name="confirmPassword" placeholder="Repeat password" value={form.confirmPassword} onChange={change} required />
            </div>
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <span className="btn-loader" /> : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
