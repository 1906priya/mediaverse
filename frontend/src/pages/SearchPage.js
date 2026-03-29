import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../utils/api';
import VideoCard from '../components/video/VideoCard';
import { formatSubscribers } from '../utils/helpers';
import './SearchPage.css';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState({ videos: [], channels: [] });
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (q) fetchResults();
  }, [q]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/search?q=${encodeURIComponent(q)}`);
      setResults(data.results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalResults = results.videos.length + results.channels.length;

  return (
    <main className="page-content search-page">
      <div className="search-header">
        <h2>Results for <span>"{q}"</span></h2>
        {!loading && <p>{totalResults} results found</p>}
      </div>

      <div className="search-filters">
        {['all', 'videos', 'channels'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`chip ${filter === f ? 'active' : ''}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : totalResults === 0 ? (
        <div className="empty-state">
          <div className="icon">🔍</div>
          <h3>No results found</h3>
          <p>Try different keywords or check spelling</p>
        </div>
      ) : (
        <div className="search-results">
          {(filter === 'all' || filter === 'channels') && results.channels.length > 0 && (
            <section className="channels-section">
              <h3 className="section-title">Channels</h3>
              <div className="channels-grid">
                {results.channels.map(ch => (
                  <Link key={ch._id} to={`/channel/${ch._id}`} className="channel-card">
                    <img src={ch.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${ch.username}`} alt={ch.username} />
                    <div>
                      <p className="ch-name">{ch.channelName || ch.username}</p>
                      <p className="ch-subs">{formatSubscribers(ch.subscribers?.length)} subscribers</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {(filter === 'all' || filter === 'videos') && results.videos.length > 0 && (
            <section>
              <h3 className="section-title">Videos</h3>
              <div className="videos-grid">
                {results.videos.map(v => <VideoCard key={v._id} video={v} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
