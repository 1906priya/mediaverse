import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/video/VideoCard';
import { formatSubscribers, timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ChannelPage.css';

export default function ChannelPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [subCount, setSubCount] = useState(0);
  const [tab, setTab] = useState('videos');

  useEffect(() => { fetchChannel(); }, [id]);

  const fetchChannel = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/users/${id}`);
      setChannel(data.user);
      setVideos(data.videos);
      setSubCount(data.user.subscribers?.length || 0);
      if (user) {
        setSubscribed(data.user.subscribers?.includes(user._id));
      }
    } catch { toast.error('Channel not found'); }
    finally { setLoading(false); }
  };

  const handleSubscribe = async () => {
    if (!user) return toast.error('Sign in to subscribe');
    try {
      const { data } = await API.post(`/users/${id}/subscribe`);
      setSubscribed(data.subscribed);
      setSubCount(c => data.subscribed ? c + 1 : c - 1);
      toast.success(data.message);
    } catch { toast.error('Failed'); }
  };

  if (loading) return <main className="page-content"><div className="spinner" /></main>;
  if (!channel) return null;

  const isOwner = user?._id === id;
  const avatarUrl = channel.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${channel.username}`;

  return (
    <main className="page-content channel-page">
      {/* Channel Banner */}
      <div className="channel-banner">
        <div className="channel-banner-bg" style={{
          background: `linear-gradient(135deg, var(--accent) 0%, var(--pink) 100%)`
        }} />
        <div className="channel-banner-overlay" />
      </div>

      {/* Channel Info */}
      <div className="channel-info-section fade-in">
        <img src={avatarUrl} alt={channel.username} className="channel-big-avatar"
          onError={e => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${channel.username}`; }} />
        <div className="channel-info-text">
          <div className="channel-name-row">
            <h1>{channel.channelName || channel.username}</h1>
            {channel.isVerified && <span className="verified-badge">✓</span>}
          </div>
          <p className="channel-handle">@{channel.username}</p>
          <p className="channel-stats-row">
            <span>{formatSubscribers(subCount)} subscribers</span>
            <span>•</span>
            <span>{videos.length} videos</span>
            <span>•</span>
            <span>Joined {timeAgo(channel.createdAt)}</span>
          </p>
          {channel.channelDescription && (
            <p className="channel-desc">{channel.channelDescription}</p>
          )}
        </div>
        <div className="channel-actions">
          {!isOwner && (
            <button onClick={handleSubscribe} className={`subscribe-btn ${subscribed ? 'subscribed' : ''}`}>
              {subscribed ? '✓ Subscribed' : 'Subscribe'}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="channel-tabs">
        {['videos', 'about'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`tab-btn ${tab === t ? 'active' : ''}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="divider" />

      {tab === 'videos' ? (
        videos.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📹</div>
            <h3>No videos yet</h3>
            <p>{isOwner ? 'Upload your first video!' : 'This channel has no public videos'}</p>
          </div>
        ) : (
          <div className="videos-grid fade-in">
            {videos.map(v => <VideoCard key={v._id} video={v} />)}
          </div>
        )
      ) : (
        <div className="about-section fade-in">
          <div className="about-card">
            <h3>About {channel.channelName || channel.username}</h3>
            <p>{channel.channelDescription || 'No description provided.'}</p>
          </div>
          <div className="about-stats">
            <div className="stat-item">
              <span className="stat-value">{formatSubscribers(subCount)}</span>
              <span className="stat-label">Subscribers</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{videos.length}</span>
              <span className="stat-label">Videos</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{videos.reduce((a, v) => a + (v.views || 0), 0).toLocaleString()}</span>
              <span className="stat-label">Total Views</span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
