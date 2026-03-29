import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import './SettingsPage.css';

export default function SettingsPage() {
  const { user, logout, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [changingPass, setChangingPass] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) return toast.error('Passwords do not match');
    if (passwords.newPass.length < 6) return toast.error('Password must be at least 6 characters');
    setChangingPass(true);
    try {
      await API.put('/auth/update-profile', { password: passwords.newPass });
      toast.success('Password updated!');
      setPasswords({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally { setChangingPass(false); }
  };

  const handleDelete = async () => {
    if (deleteInput !== 'DELETE') return toast.error('Type DELETE to confirm');
    setDeleting(true);
    try {
      await deleteAccount();
      toast.success('Account deleted');
      navigate('/');
    } catch (err) {
      toast.error('Failed to delete account');
      setDeleting(false);
    }
  };

  return (
    <main className="page-content settings-page">
      <h1 className="section-title">⚙️ <span>Settings</span></h1>

      <div className="settings-grid">
        {/* Appearance */}
        <div className="settings-card fade-in">
          <h2>🎨 Appearance</h2>
          <div className="setting-row">
            <div>
              <p className="setting-label">Theme</p>
              <p className="setting-desc">Switch between light and dark mode</p>
            </div>
            <button onClick={toggleTheme} className="theme-toggle-btn">
              {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>
        </div>

        {/* Account Info */}
        <div className="settings-card fade-in">
          <h2>👤 Account</h2>
          <div className="account-info-row">
            <img src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`} alt="" className="settings-avatar" />
            <div>
              <p className="setting-label">{user?.channelName || user?.username}</p>
              <p className="setting-desc">{user?.email}</p>
            </div>
          </div>
          <div className="setting-actions">
            <button onClick={() => navigate('/profile')} className="settings-btn">✏️ Edit Profile</button>
            <button onClick={handleLogout} className="settings-btn logout-settings-btn">🚪 Sign Out</button>
          </div>
        </div>

        {/* Notifications placeholder */}
        <div className="settings-card fade-in">
          <h2>🔔 Notifications</h2>
          {[
            ['New subscriber', 'Someone subscribes to your channel'],
            ['Video comments', 'Someone comments on your video'],
            ['Video likes', 'Someone likes your video'],
          ].map(([label, desc]) => (
            <div key={label} className="setting-row">
              <div>
                <p className="setting-label">{label}</p>
                <p className="setting-desc">{desc}</p>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="toggle-slider" />
              </label>
            </div>
          ))}
        </div>

        {/* Privacy */}
        <div className="settings-card fade-in">
          <h2>🔒 Privacy & Security</h2>
          <div className="setting-row">
            <div>
              <p className="setting-label">Profile visibility</p>
              <p className="setting-desc">Your channel is visible to everyone</p>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="setting-row">
            <div>
              <p className="setting-label">Show watch history</p>
              <p className="setting-desc">Allow tracking your watch history</p>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-card danger-card fade-in">
          <h2>⚠️ Danger Zone</h2>
          <div className="setting-row">
            <div>
              <p className="setting-label" style={{ color: 'var(--red)' }}>Delete Account</p>
              <p className="setting-desc">Permanently delete your account, videos, and all data</p>
            </div>
            <button onClick={() => setShowDeleteModal(true)} className="delete-account-btn">
              🗑️ Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Delete modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-card danger-modal" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 48, textAlign: 'center', marginBottom: 12 }}>⚠️</div>
            <h2 style={{ textAlign: 'center', color: 'var(--red)', fontFamily: 'Sora', marginBottom: 12 }}>Delete Account</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              This will permanently delete your account and all data. <strong>This cannot be undone.</strong>
            </p>
            <div className="form-group">
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                Type <strong>DELETE</strong> to confirm
              </label>
              <input
                value={deleteInput}
                onChange={e => setDeleteInput(e.target.value)}
                placeholder="DELETE"
                style={{
                  width: '100%', background: 'var(--bg-tertiary)', border: '1.5px solid var(--border)',
                  borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, padding: '10px 14px', outline: 'none'
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setShowDeleteModal(false)}
                style={{ padding: '10px 20px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleteInput !== 'DELETE' || deleting}
                style={{
                  padding: '10px 24px', background: 'var(--red)', color: 'white', border: 'none',
                  borderRadius: 8, fontWeight: 700, cursor: 'pointer', opacity: deleteInput !== 'DELETE' ? 0.5 : 1
                }}>
                {deleting ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
