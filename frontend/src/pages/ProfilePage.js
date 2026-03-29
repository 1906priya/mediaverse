import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/video/VideoCard';
import { formatSubscribers } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, updateProfile, deleteAccount, logout } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('videos');
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [form, setForm] = useState({
    channelName: user?.channelName || '',
    channelDescription: user?.channelDescription || '',
    avatar: user?.avatar || ''
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { fetchMyVideos(); }, []);
  useEffect(() => {
    setForm({
      channelName: user?.channelName || '',
      channelDescription: user?.channelDescription || '',
      avatar: user?.avatar || ''
    });
  }, [user]);

  const fetchMyVideos = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/users/${user._id}`);
      setVideos(data.videos);
    } catch { toast.error('Failed to load videos'); }
    finally { setLoading(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (deleteConfirm !== 'DELETE') return toast.error('Please type DELETE to confirm');
    setDeleting(true);
    try {
      await deleteAccount();
      toast.success('Account deleted. Goodbye 👋');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
      setDeleting(false);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (!window.confirm('Delete this video?')) return;
    try {
      await API.delete(`/videos/${videoId}`);
      setVideos(prev => prev.filter(v => v._id !== videoId));
      toast.success('Video deleted');
    } catch { toast.error('Failed to delete video'); }
  };

  return (
    <main className="page-content profile-page">
      <div className="profile-header fade-in">
        <div className="profile-avatar-wrap">
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`}
            alt={user?.username}
            className="profile-avatar"
            onError={e => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`; }}
          />
        </div>
        <div className="profile-info">
          <h1>{user?.channelName || user?.username}</h1>
          <p className="profile-handle">@{user?.username}</p>
          <p className="profile-email">{user?.email}</p>
          <div className="profile-stats">
            <span><strong>{formatSubscribers(user?.subscribers?.length)}</strong> subscribers</span>
            <span><strong>{videos.length}</strong> videos</span>
          </div>
        </div>
        <div className="profile-actions">
          <button onClick={() => setEditing(true)} className="edit-profile-btn">✏️ Edit Profile</button>
          <Link to="/upload" className="upload-btn-profile">⬆️ Upload</Link>
          <button onClick={() => setShowDeleteModal(true)} className="danger-btn">🗑️ Delete Account</button>
        </div>
      </div>

      {/* Edit profile modal */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Edit Profile</h2>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Channel Name</label>
                <input value={form.channelName} onChange={e => setForm(f => ({ ...f, channelName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} value={form.channelDescription}
                  onChange={e => setForm(f => ({ ...f, channelDescription: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Avatar URL</label>
                <input value={form.avatar} onChange={e => setForm(f => ({ ...f, avatar: e.target.value }))}
                  placeholder="https://example.com/avatar.jpg" />
                {form.avatar && <img src={form.avatar} alt="preview" className="avatar-preview"
                  onError={e => { e.target.style.display = 'none'; }} />}
              </div>
              <div className="modal-btns">
                <button type="button" onClick={() => setEditing(false)} className="cancel-btn-modal">Cancel</button>
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete account modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-card danger-modal" onClick={e => e.stopPropagation()}>
            <div className="danger-icon">⚠️</div>
            <h2>Delete Account</h2>
            <p>This will permanently delete your account, all your videos, and comments. <strong>This cannot be undone.</strong></p>
            <div className="form-group" style={{ marginTop: 20 }}>
              <label>Type <strong>DELETE</strong> to confirm</label>
              <input
                value={deleteConfirm}
                onChange={e => setDeleteConfirm(e.target.value)}
                placeholder="Type DELETE here"
                style={{ borderColor: deleteConfirm === 'DELETE' ? 'var(--red)' : undefined }}
              />
            </div>
            <div className="modal-btns">
              <button onClick={() => setShowDeleteModal(false)} className="cancel-btn-modal">Cancel</button>
              <button
                onClick={handleDelete}
                className="delete-confirm-btn"
                disabled={deleteConfirm !== 'DELETE' || deleting}
              >
                {deleting ? 'Deleting...' : '🗑️ Delete My Account'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="profile-tabs">
        {['videos', 'liked', 'saved'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`tab-btn ${tab === t ? 'active' : ''}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      <div className="divider" />

      {loading ? <div className="spinner" /> : (
        <>
          {tab === 'videos' && (
            videos.length === 0 ? (
              <div className="empty-state">
                <div className="icon">📹</div>
                <h3>No videos uploaded</h3>
                <p>Start sharing your content with the world!</p>
              </div>
            ) : (
              <div className="profile-videos-grid fade-in">
                {videos.map(v => (
                  <div key={v._id} className="my-video-wrap">
                    <VideoCard video={v} />
                    <div className="my-video-actions">
                      <Link to={`/watch/${v._id}`} className="my-video-btn">▶ Watch</Link>
                      <button onClick={() => handleDeleteVideo(v._id)} className="my-video-delete-btn">🗑️ Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
          {tab === 'liked' && (
            <div className="empty-state">
              <div className="icon">👍</div>
              <h3>Liked Videos</h3>
              <p>Videos you've liked will appear here</p>
            </div>
          )}
          {tab === 'saved' && (
            <div className="empty-state">
              <div className="icon">🔖</div>
              <h3>Saved Videos</h3>
              <p>Videos you've saved will appear here</p>
            </div>
          )}
        </>
      )}
    </main>
  );
}
