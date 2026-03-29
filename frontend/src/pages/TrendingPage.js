import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import VideoCard from '../components/video/VideoCard';
import './TrendingPage.css';

export default function TrendingPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/videos/trending').then(({ data }) => {
      setVideos(data.videos);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-content trending-page">
      <div className="trending-header fade-in">
        <div className="trending-icon">🔥</div>
        <div>
          <h1>Trending</h1>
          <p>What the world is watching right now</p>
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : (
        <div className="trending-list fade-in">
          {videos.map((v, i) => (
            <div key={v._id} className="trending-item">
              <span className="trending-rank">#{i + 1}</span>
              <VideoCard video={v} horizontal />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
