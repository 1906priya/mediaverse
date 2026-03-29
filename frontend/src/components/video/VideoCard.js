import React from 'react';
import { Link } from 'react-router-dom';
import { formatViews, timeAgo } from '../../utils/helpers';
import './VideoCard.css';

export default function VideoCard({ video, horizontal = false }) {
  if (!video) return null;
  const channel = video.channel || {};
  const avatarUrl = channel.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${channel.username}`;
  const thumbnail = video.thumbnail || `https://picsum.photos/seed/${video._id}/480/270`;

  return (
    <div className={`video-card ${horizontal ? 'horizontal' : ''}`}>
      <Link to={`/watch/${video._id}`} className="video-thumb-wrap">
        <img
          src={thumbnail}
          alt={video.title}
          className="video-thumb"
          loading="lazy"
          onError={e => { e.target.src = `https://picsum.photos/seed/${video._id}/480/270`; }}
        />
        {video.duration && (
          <span className="video-duration">{video.duration}</span>
        )}
        <div className="play-overlay">▶</div>
      </Link>

      <div className="video-info">
        {!horizontal && (
          <Link to={`/channel/${channel._id}`} className="channel-avatar-sm">
            <img src={avatarUrl} alt={channel.username}
              onError={e => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${channel.username}`; }} />
          </Link>
        )}
        <div className="video-meta">
          <Link to={`/watch/${video._id}`} className="video-title">
            {video.title}
          </Link>
          <Link to={`/channel/${channel._id}`} className="channel-name">
            {channel.channelName || channel.username}
          </Link>
          <p className="video-stats">
            {formatViews(video.views)} views • {timeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}
