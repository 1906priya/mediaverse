import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import VideoCard from '../components/video/VideoCard';
import { categories } from '../utils/helpers';
import './HomePage.css';

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setVideos([]);
    setPage(1);
    setHasMore(true);
    fetchVideos(1, category);
  }, [category]);

  const fetchVideos = async (p = 1, cat = category) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 20 };
      if (cat !== 'All') params.category = cat;
      const { data } = await API.get('/videos', { params });
      setVideos(prev => p === 1 ? data.videos : [...prev, ...data.videos]);
      setHasMore(p < data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchVideos(next);
  };

  return (
    <main className="page-content home-page">
      {/* Category chips */}
      <div className="category-chips">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`chip ${category === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && videos.length === 0 ? (
        <div className="videos-grid">
          {Array(12).fill(0).map((_, i) => (
            <div key={i} className="video-card-skeleton">
              <div className="skeleton thumb-skel" />
              <div className="skel-info">
                <div className="skeleton avatar-skel" />
                <div className="skel-text">
                  <div className="skeleton line-skel" />
                  <div className="skeleton line-skel short" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📭</div>
          <h3>No videos found</h3>
          <p>Try a different category or check back later</p>
        </div>
      ) : (
        <>
          <div className="videos-grid">
            {videos.map(v => <VideoCard key={v._id} video={v} />)}
          </div>
          {hasMore && (
            <div className="load-more-wrap">
              <button onClick={loadMore} className="load-more-btn" disabled={loading}>
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
