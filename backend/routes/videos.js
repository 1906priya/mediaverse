const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { protect, optionalAuth } = require('../middleware/auth');

function formatVideo(v) {
  return {
    _id: v.id, title: v.title, description: v.description,
    videoUrl: v.video_url, thumbnail: v.thumbnail,
    views: v.views, category: v.category, duration: v.duration,
    visibility: v.visibility, tags: v.tags || [],
    createdAt: v.created_at, updatedAt: v.updated_at,
    likeCount: parseInt(v.like_count) || 0,
    dislikeCount: parseInt(v.dislike_count) || 0,
    commentCount: parseInt(v.comment_count) || 0,
    channel: { _id: v.channel_id, username: v.username, avatar: v.avatar, channelName: v.channel_name }
  };
}

// GET /api/videos — home feed
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, category } = req.query;
    const offset = (page - 1) * limit;
    let whereClause = "v.visibility='public'";
    const params = [];
    if (category && category !== 'All') {
      params.push(category);
      whereClause += ` AND v.category=$${params.length}`;
    }
    params.push(limit, offset);

    const result = await query(
      `SELECT v.*, u.username, u.avatar, u.channel_name,
              (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='like')::int AS like_count,
              (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='dislike')::int AS dislike_count,
              (SELECT COUNT(*) FROM comments WHERE video_id=v.id)::int AS comment_count
       FROM videos v JOIN users u ON v.channel_id=u.id
       WHERE ${whereClause}
       ORDER BY v.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countRes = await query(
      `SELECT COUNT(*) FROM videos v WHERE ${whereClause}`,
      params.slice(0, params.length - 2)
    );
    const total = parseInt(countRes.rows[0].count);

    res.json({ success: true, videos: result.rows.map(formatVideo), total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/videos/trending
router.get('/trending', async (req, res) => {
  try {
    const result = await query(
      `SELECT v.*, u.username, u.avatar, u.channel_name,
              (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='like')::int AS like_count,
              (SELECT COUNT(*) FROM comments WHERE video_id=v.id)::int AS comment_count
       FROM videos v JOIN users u ON v.channel_id=u.id
       WHERE v.visibility='public'
       ORDER BY v.views DESC, v.created_at DESC LIMIT 20`
    );
    res.json({ success: true, videos: result.rows.map(formatVideo) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/videos/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const videoRes = await query(
      `SELECT v.*, u.username, u.avatar, u.channel_name, u.channel_desc,
              (SELECT COUNT(*) FROM subscriptions WHERE channel_id=v.channel_id)::int AS sub_count,
              (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='like')::int AS like_count,
              (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='dislike')::int AS dislike_count,
              (SELECT COUNT(*) FROM comments WHERE video_id=v.id)::int AS comment_count
       FROM videos v JOIN users u ON v.channel_id=u.id
       WHERE v.id=$1`, [req.params.id]
    );
    if (!videoRes.rows.length) return res.status(404).json({ success: false, message: 'Video not found' });
    const v = videoRes.rows[0];

    // Increment views
    await query('UPDATE videos SET views=views+1 WHERE id=$1', [req.params.id]);

    // Watch history
    if (req.user) {
      await query(
        `INSERT INTO watch_history (user_id, video_id) VALUES ($1,$2)
         ON CONFLICT (user_id, video_id) DO UPDATE SET watched_at=NOW()`,
        [req.user.id, req.params.id]
      );
    }

    // Get comments
    const commentsRes = await query(
      `SELECT c.*, u.username, u.avatar,
              (SELECT COUNT(*) FROM comment_likes WHERE comment_id=c.id)::int AS like_count
       FROM comments c JOIN users u ON c.author_id=u.id
       WHERE c.video_id=$1 ORDER BY c.created_at DESC`, [req.params.id]
    );

    // User reaction
    let userLiked = false, userDisliked = false, userSaved = false, userSubscribed = false;
    if (req.user) {
      const likeRes = await query('SELECT type FROM video_likes WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
      if (likeRes.rows.length) {
        userLiked = likeRes.rows[0].type === 'like';
        userDisliked = likeRes.rows[0].type === 'dislike';
      }
      const savedRes = await query('SELECT 1 FROM saved_videos WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
      userSaved = savedRes.rows.length > 0;
      const subRes = await query('SELECT 1 FROM subscriptions WHERE subscriber_id=$1 AND channel_id=$2', [req.user.id, v.channel_id]);
      userSubscribed = subRes.rows.length > 0;
    }

    // Related videos
    const relatedRes = await query(
      `SELECT v2.*, u2.username, u2.avatar, u2.channel_name
       FROM videos v2 JOIN users u2 ON v2.channel_id=u2.id
       WHERE v2.id != $1 AND v2.visibility='public'
         AND (v2.category=$2 OR v2.channel_id=$3)
       ORDER BY v2.views DESC LIMIT 10`,
      [req.params.id, v.category, v.channel_id]
    );

    const comments = commentsRes.rows.map(c => ({
      _id: c.id, text: c.text, createdAt: c.created_at,
      likes: Array(c.like_count).fill(null),
      author: { _id: c.author_id, username: c.username, avatar: c.avatar }
    }));

    const video = {
      ...formatVideo(v),
      views: v.views + 1,
      likes: Array(v.like_count).fill(null),
      dislikes: Array(v.dislike_count).fill(null),
      comments,
      userLiked, userDisliked, userSaved, userSubscribed,
      channel: {
        _id: v.channel_id, username: v.username, avatar: v.avatar,
        channelName: v.channel_name, channelDescription: v.channel_desc,
        subscribers: Array(v.sub_count).fill(null)
      }
    };

    res.json({ success: true, video, related: relatedRes.rows.map(formatVideo) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/videos — upload
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, videoUrl, thumbnail, tags, category, duration, visibility } = req.body;
    if (!title || !videoUrl) return res.status(400).json({ success: false, message: 'Title and video URL required' });

    const result = await query(
      `INSERT INTO videos (title, description, video_url, thumbnail, tags, category, duration, visibility, channel_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [title, description || '', videoUrl, thumbnail || '', tags || [], category || 'General', duration || '0:00', visibility || 'public', req.user.id]
    );

    const userRes = await query('SELECT username, avatar, channel_name FROM users WHERE id=$1', [req.user.id]);
    const v = { ...result.rows[0], ...userRes.rows[0], like_count: 0, dislike_count: 0, comment_count: 0 };
    res.status(201).json({ success: true, message: 'Video uploaded!', video: formatVideo(v) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/videos/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const check = await query('SELECT channel_id FROM videos WHERE id=$1', [req.params.id]);
    if (!check.rows.length) return res.status(404).json({ success: false, message: 'Video not found' });
    if (check.rows[0].channel_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });

    const { title, description, thumbnail, category, duration, visibility, tags } = req.body;
    const result = await query(
      `UPDATE videos SET
        title=$1, description=$2, thumbnail=$3, category=$4,
        duration=$5, visibility=$6, tags=$7, updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [title, description, thumbnail, category, duration, visibility, tags || [], req.params.id]
    );
    const userRes = await query('SELECT username, avatar, channel_name FROM users WHERE id=$1', [req.user.id]);
    res.json({ success: true, video: formatVideo({ ...result.rows[0], ...userRes.rows[0] }) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/videos/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const check = await query('SELECT channel_id FROM videos WHERE id=$1', [req.params.id]);
    if (!check.rows.length) return res.status(404).json({ success: false, message: 'Video not found' });
    if (check.rows[0].channel_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });
    await query('DELETE FROM videos WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Video deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/videos/:id/like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const existing = await query('SELECT type FROM video_likes WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
    if (existing.rows.length && existing.rows[0].type === 'like') {
      await query('DELETE FROM video_likes WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
      return res.json({ success: true, liked: false });
    }
    await query(
      `INSERT INTO video_likes (user_id, video_id, type) VALUES ($1,$2,'like')
       ON CONFLICT (user_id, video_id) DO UPDATE SET type='like'`,
      [req.user.id, req.params.id]
    );
    res.json({ success: true, liked: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/videos/:id/dislike
router.post('/:id/dislike', protect, async (req, res) => {
  try {
    const existing = await query('SELECT type FROM video_likes WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
    if (existing.rows.length && existing.rows[0].type === 'dislike') {
      await query('DELETE FROM video_likes WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
      return res.json({ success: true, disliked: false });
    }
    await query(
      `INSERT INTO video_likes (user_id, video_id, type) VALUES ($1,$2,'dislike')
       ON CONFLICT (user_id, video_id) DO UPDATE SET type='dislike'`,
      [req.user.id, req.params.id]
    );
    res.json({ success: true, disliked: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/videos/:id/save
router.post('/:id/save', protect, async (req, res) => {
  try {
    const existing = await query('SELECT 1 FROM saved_videos WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
    if (existing.rows.length) {
      await query('DELETE FROM saved_videos WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
      return res.json({ success: true, saved: false });
    }
    await query('INSERT INTO saved_videos (user_id, video_id) VALUES ($1,$2)', [req.user.id, req.params.id]);
    res.json({ success: true, saved: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
