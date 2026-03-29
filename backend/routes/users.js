const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { protect, optionalAuth } = require('../middleware/auth');

// GET /api/users/:id — channel profile + videos
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const userRes = await query(
      `SELECT u.id, u.username, u.email, u.channel_name, u.channel_desc, u.avatar, u.is_verified, u.created_at,
              (SELECT COUNT(*) FROM subscriptions WHERE channel_id=u.id)::int AS subscriber_count
       FROM users u WHERE u.id=$1`, [req.params.id]
    );
    if (!userRes.rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    const user = userRes.rows[0];

    const videosRes = await query(
      `SELECT v.*, u.username, u.avatar, u.channel_name,
              (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='like')::int AS like_count
       FROM videos v JOIN users u ON v.channel_id=u.id
       WHERE v.channel_id=$1 AND v.visibility='public'
       ORDER BY v.created_at DESC`, [req.params.id]
    );

    const videos = videosRes.rows.map(formatVideo);
    res.json({
      success: true,
      user: {
        _id: user.id, username: user.username, email: user.email,
        channelName: user.channel_name, channelDescription: user.channel_desc,
        avatar: user.avatar, isVerified: user.is_verified, createdAt: user.created_at,
        subscribers: Array(user.subscriber_count).fill(null) // keep frontend compat
      },
      videos
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/:id/subscribe
router.post('/:id/subscribe', protect, async (req, res) => {
  try {
    if (req.params.id === req.user.id)
      return res.status(400).json({ success: false, message: 'Cannot subscribe to yourself' });

    const channelRes = await query('SELECT id FROM users WHERE id=$1', [req.params.id]);
    if (!channelRes.rows.length) return res.status(404).json({ success: false, message: 'Channel not found' });

    const existing = await query(
      'SELECT 1 FROM subscriptions WHERE subscriber_id=$1 AND channel_id=$2',
      [req.user.id, req.params.id]
    );

    if (existing.rows.length) {
      await query('DELETE FROM subscriptions WHERE subscriber_id=$1 AND channel_id=$2', [req.user.id, req.params.id]);
      return res.json({ success: true, subscribed: false, message: 'Unsubscribed' });
    } else {
      await query('INSERT INTO subscriptions (subscriber_id, channel_id) VALUES ($1,$2)', [req.user.id, req.params.id]);
      return res.json({ success: true, subscribed: true, message: 'Subscribed' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/:id/subscriptions — feed from subscribed channels
router.get('/:id/subscriptions', protect, async (req, res) => {
  try {
    const result = await query(
      `SELECT v.*, u.username, u.avatar, u.channel_name
       FROM videos v
       JOIN users u ON v.channel_id = u.id
       WHERE v.channel_id IN (SELECT channel_id FROM subscriptions WHERE subscriber_id=$1)
         AND v.visibility='public'
       ORDER BY v.created_at DESC LIMIT 30`, [req.user.id]
    );
    res.json({ success: true, videos: result.rows.map(formatVideo) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

function formatVideo(v) {
  return {
    _id: v.id, title: v.title, description: v.description,
    videoUrl: v.video_url, thumbnail: v.thumbnail,
    views: v.views, category: v.category, duration: v.duration,
    visibility: v.visibility, tags: v.tags, createdAt: v.created_at,
    channel: { _id: v.channel_id, username: v.username, avatar: v.avatar, channelName: v.channel_name }
  };
}

module.exports = router;
