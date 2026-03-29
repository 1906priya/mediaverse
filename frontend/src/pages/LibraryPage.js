import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/video/VideoCard';

export default function LibraryPage() {
  const { user } = useAuth();
  const [data, setData] = useState({ watchHistory: [], savedVideos: [], likedVideos: [] });
  const [tab, setTab] = useState('history');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/auth/me').then(({ data: d }) => {
      setData({
        watchHistory: d.user.watchHistory || [],
        savedVideos: d.user.savedVideos || [],
        likedVideos: d.user.likedVideos || []
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const tabs = [
    { key: 'history', label: '🕐 History', items: data.watchHistory },
    { key: 'saved', label: '🔖 Saved', items: data.savedVideos },
    { key: 'liked', label: '👍 Liked', items: data.likedVideos },
  ];

  const current = tabs.find(t => t.key === tab);

  return (
    <main className="page-content" style={{ animation: 'fadeIn 0.4s ease' }}>
      <h1 className="section-title">📚 <span>Library</span></h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`chip ${tab === t.key ? 'active' : ''}`}
            style={{ padding: '8px 18px', borderRadius: 100 }}>
            {t.label}
          </button>
        ))}
      </div>
      {loading ? <div className="spinner" /> :
        current.items.length === 0 ? (
          <div className="empty-state">
            <div className="icon">{tab === 'history' ? '🕐' : tab === 'saved' ? '🔖' : '👍'}</div>
            <h3>Nothing here yet</h3>
            <p>Your {tab} videos will appear here</p>
          </div>
        ) : (
          <div className="videos-grid fade-in">
            {current.items.map((item, i) => {
              const v = item.video || item;
              return v && v._id ? <VideoCard key={v._id || i} video={v} /> : null;
            })}
          </div>
        )
      }
    </main>
  );
}
