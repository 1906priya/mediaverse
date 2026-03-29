import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import VideoCard from '../components/video/VideoCard';
import { formatViews, timeAgo, formatSubscribers } from '../utils/helpers';
import toast from 'react-hot-toast';
import './WatchPage.css';

export default function WatchPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [showDesc, setShowDesc] = useState(false);
  const [subCount, setSubCount] = useState(0);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    fetchVideo();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchVideo = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/videos/${id}`);
      setVideo(data.video);
      setRelated(data.related || []);
      setComments(data.video.comments || []);
      setLikeCount(data.video.likes?.length || 0);
      setSubCount(data.video.channel?.subscribers?.length || 0);

      if (user) {
        setLiked(data.video.likes?.includes(user._id));
        setDisliked(data.video.dislikes?.includes(user._id));
        const me = await API.get('/auth/me');
        setSaved(me.data.user.savedVideos?.some(v => v._id === id || v === id));
        setSubscribed(me.data.user.subscribedTo?.some(c =>
          c._id === data.video.channel?._id || c === data.video.channel?._id
        ));
      }
    } catch (err) {
      toast.error('Video not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) return toast.error('Sign in to like videos');
    try {
      const { data } = await API.post(`/videos/${id}/like`);
      setLiked(data.liked);
      if (data.liked) { setLikeCount(c => c + 1); setDisliked(false); }
      else setLikeCount(c => c - 1);
    } catch { toast.error('Failed to like'); }
  };

  const handleDislike = async () => {
    if (!user) return toast.error('Sign in to dislike videos');
    try {
      const { data } = await API.post(`/videos/${id}/dislike`);
      setDisliked(data.disliked);
      if (data.disliked && liked) { setLiked(false); setLikeCount(c => c - 1); }
    } catch { toast.error('Failed'); }
  };

  const handleSave = async () => {
    if (!user) return toast.error('Sign in to save videos');
    try {
      const { data } = await API.post(`/videos/${id}/save`);
      setSaved(data.saved);
      toast.success(data.saved ? 'Saved to library' : 'Removed from library');
    } catch { toast.error('Failed'); }
  };

  const handleSubscribe = async () => {
    if (!user) return toast.error('Sign in to subscribe');
    try {
      const { data } = await API.post(`/users/${video.channel._id}/subscribe`);
      setSubscribed(data.subscribed);
      setSubCount(c => data.subscribed ? c + 1 : c - 1);
      toast.success(data.subscribed ? `Subscribed to ${video.channel.channelName}` : 'Unsubscribed');
    } catch { toast.error('Failed'); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Sign in to comment');
    if (!comment.trim()) return;
    try {
      const { data } = await API.post(`/comments/${id}`, { text: comment });
      setComments(prev => [data.comment, ...prev]);
      setComment('');
      toast.success('Comment posted');
    } catch { toast.error('Failed to post comment'); }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await API.delete(`/comments/${commentId}`);
      setComments(prev => prev.filter(c => c._id !== commentId));
      toast.success('Comment deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (loading) return (
    <main className="page-content watch-page">
      <div className="watch-layout">
        <div className="watch-main">
          <div className="skeleton player-skel" />
          <div className="skeleton title-skel" style={{ height: 28, marginTop: 16, borderRadius: 8 }} />
        </div>
      </div>
    </main>
  );

  if (!video) return null;
  const ch = video.channel || {};

  // Detect if it's a YouTube embed URL
  const isYouTubeEmbed = video.videoUrl?.includes('youtube.com/embed') || video.videoUrl?.includes('youtu.be');

  return (
    <main className="page-content watch-page">
      <div className="watch-layout">
        {/* Main video area */}
        <div className="watch-main">
          <div className="player-wrap">
            {isYouTubeEmbed ? (
              <iframe
                src={`${video.videoUrl}?autoplay=1&rel=0`}
                title={video.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="video-iframe"
              />
            ) : (
              <video src={video.videoUrl} controls autoPlay className="video-native" />
            )}
          </div>

          {/* Video info */}
          <div className="video-details fade-in">
            <div className="video-category-badge">
              <span className="badge badge-accent">{video.category}</span>
            </div>
            <h1 className="watch-title">{video.title}</h1>

            <div className="video-actions-bar">
              <div className="video-stats-info">
                <span>{formatViews(video.views)} views</span>
                <span className="dot">•</span>
                <span>{timeAgo(video.createdAt)}</span>
              </div>
              <div className="action-buttons">
                <button onClick={handleLike} className={`action-btn ${liked ? 'active-like' : ''}`}>
                  👍 <span>{likeCount}</span>
                </button>
                <button onClick={handleDislike} className={`action-btn ${disliked ? 'active-dislike' : ''}`}>
                  👎
                </button>
                <button onClick={handleShare} className="action-btn">
                  🔗 Share
                </button>
                <button onClick={handleSave} className={`action-btn ${saved ? 'active-save' : ''}`}>
                  {saved ? '🔖 Saved' : '🔖 Save'}
                </button>
              </div>
            </div>

            <div className="divider" />

            {/* Channel info */}
            <div className="channel-section">
              <Link to={`/channel/${ch._id}`} className="channel-info-wrap">
                <img
                  src={ch.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${ch.username}`}
                  alt={ch.channelName}
                  className="channel-avatar"
                  onError={e => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${ch.username}`; }}
                />
                <div>
                  <p className="channel-title">{ch.channelName || ch.username}</p>
                  <p className="channel-subs">{formatSubscribers(subCount)} subscribers</p>
                </div>
              </Link>
              {user?._id !== ch._id && (
                <button
                  onClick={handleSubscribe}
                  className={`subscribe-btn ${subscribed ? 'subscribed' : ''}`}
                >
                  {subscribed ? '✓ Subscribed' : 'Subscribe'}
                </button>
              )}
            </div>

            {/* Description */}
            <div className="description-box">
              <p className={`description-text ${showDesc ? 'expanded' : ''}`}>
                {video.description || 'No description provided.'}
              </p>
              {video.description?.length > 200 && (
                <button className="show-more-btn" onClick={() => setShowDesc(d => !d)}>
                  {showDesc ? 'Show less' : 'Show more'}
                </button>
              )}
              {video.tags?.length > 0 && (
                <div className="tags-wrap">
                  {video.tags.map(t => (
                    <span key={t} className="tag">#{t}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="divider" />

            {/* Comments */}
            <div className="comments-section">
              <h3 className="comments-title">{comments.length} Comments</h3>

              {user && (
                <form onSubmit={handleComment} className="comment-form">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                    alt="" className="comment-avatar"
                  />
                  <div className="comment-input-wrap">
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      className="comment-input"
                    />
                    {comment && (
                      <div className="comment-actions">
                        <button type="button" onClick={() => setComment('')} className="cancel-btn">Cancel</button>
                        <button type="submit" className="post-btn">Comment</button>
                      </div>
                    )}
                  </div>
                </form>
              )}

              <div className="comments-list">
                {comments.map(c => (
                  <div key={c._id} className="comment-item fade-in">
                    <img
                      src={c.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.author?.username}`}
                      alt="" className="comment-avatar"
                    />
                    <div className="comment-body">
                      <div className="comment-header">
                        <span className="comment-author">{c.author?.username}</span>
                        <span className="comment-time">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="comment-text">{c.text}</p>
                      <div className="comment-footer">
                        <button className="comment-like-btn">👍 {c.likes?.length || 0}</button>
                        {user?._id === c.author?._id && (
                          <button className="comment-delete-btn" onClick={() => handleDeleteComment(c._id)}>🗑️ Delete</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related videos */}
        <aside className="related-sidebar">
          <h3 className="related-title">Related Videos</h3>
          <div className="related-list">
            {related.map(v => <VideoCard key={v._id} video={v} horizontal />)}
          </div>
        </aside>
      </div>
    </main>
  );
}
