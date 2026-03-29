import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const navItems = [
  { to: '/', icon: '🏠', label: 'Home', exact: true },
  { to: '/trending', icon: '🔥', label: 'Trending' },
  { to: '/subscriptions', icon: '📺', label: 'Subscriptions', auth: true },
];

const libraryItems = [
  { to: '/library', icon: '📚', label: 'Library', auth: true },
  { to: '/profile', icon: '👤', label: 'Your Channel', auth: true },
  { to: '/upload', icon: '⬆️', label: 'Upload Video', auth: true },
];

const categories = [
  { icon: '🎮', label: 'Gaming' },
  { icon: '🎵', label: 'Music' },
  { icon: '📖', label: 'Education' },
  { icon: '🏅', label: 'Sports' },
  { icon: '💻', label: 'Technology' },
  { icon: '✈️', label: 'Travel' },
  { icon: '🍳', label: 'Cooking' },
  { icon: '📰', label: 'News' },
];

export default function Sidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        {navItems.map(item => (
          (!item.auth || user) && (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </NavLink>
          )
        ))}
      </div>

      <div className="sidebar-divider" />

      <div className="sidebar-section">
        <p className="sidebar-section-title">{user ? 'You' : 'Explore'}</p>
        {libraryItems.map(item =>
          (!item.auth || user) && (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </NavLink>
          )
        )}
        {!user && (
          <div className="sidebar-signin">
            <p>Sign in to access your library and subscriptions</p>
            <button onClick={() => navigate('/login')} className="sidebar-signin-btn">
              Sign In
            </button>
          </div>
        )}
      </div>

      <div className="sidebar-divider" />

      <div className="sidebar-section">
        <p className="sidebar-section-title">Categories</p>
        {categories.map(cat => (
          <button
            key={cat.label}
            className="sidebar-item"
            onClick={() => navigate(`/search?q=${cat.label}&category=${cat.label}`)}
          >
            <span className="sidebar-icon">{cat.icon}</span>
            <span className="sidebar-label">{cat.label}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-footer">
        <p>© 2026 MediaVerse</p>
        <p>Made by Priya</p>
      </div>
    </aside>
  );
}
