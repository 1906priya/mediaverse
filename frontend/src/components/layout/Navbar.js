import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const dropRef = useRef();

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="hamburger" onClick={() => setMenuOpen(m => !m)}>
          <span/><span/><span/>
        </button>
        <Link to="/" className="logo">
          <div className="logo-icon">▶</div>
          <span className="logo-text">Media<span>Verse</span></span>
        </Link>
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search videos, channels..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button type="submit" className="search-btn" aria-label="Search">
          🔍
        </button>
      </form>

      <div className="navbar-right">
        <button className="theme-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            <Link to="/upload" className="upload-btn">
              <span>+</span> Upload
            </Link>
            <div className="user-menu" ref={dropRef}>
              <button className="avatar-btn" onClick={() => setDropdownOpen(d => !d)}>
                <img src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt={user.username} />
              </button>
              {dropdownOpen && (
                <div className="dropdown">
                  <div className="dropdown-header">
                    <img src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt="" />
                    <div>
                      <p className="dropdown-name">{user.channelName || user.username}</p>
                      <p className="dropdown-email">{user.email}</p>
                    </div>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>👤 Your Channel</Link>
                  <Link to="/library" className="dropdown-item" onClick={() => setDropdownOpen(false)}>📚 Library</Link>
                  <Link to="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>⚙️ Settings</Link>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item logout" onClick={() => { logout(); setDropdownOpen(false); }}>
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="auth-btns">
            <Link to="/login" className="btn-login">Sign In</Link>
            <Link to="/register" className="btn-register">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
