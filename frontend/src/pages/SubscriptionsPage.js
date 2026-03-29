import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/video/VideoCard';

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/users/${user._id}/subscriptions`)
      .then(({ data }) => setVideos(data.videos))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-content" style={{ animation: 'fadeIn 0.4s ease' }}>
      <h1 className="section-title">📺 <span>Subscriptions</span></h1>
      {loading ? <div className="spinner" /> :
        videos.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📺</div>
            <h3>No subscriptions yet</h3>
            <p>Subscribe to channels to see their latest videos here</p>
          </div>
        ) : (
          <div className="videos-grid fade-in">
            {videos.map(v => <VideoCard key={v._id} video={v} />)}
          </div>
        )
      }
    </main>
  );
}
