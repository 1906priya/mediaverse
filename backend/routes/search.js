const express = require('express');
const router = express.Router();
const { query } = require('../config/db');

// GET /api/search?q=query
router.get('/', async (req, res) => {
  try {
    const { q, type = 'all', limit = 20 } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Search query required' });
    const search = `%${q}%`;
    let results = { videos: [], channels: [] };

    if (type === 'all' || type === 'video') {
      const vRes = await query(
        `SELECT v.*, u.username, u.avatar, u.channel_name,
                (SELECT COUNT(*) FROM video_likes WHERE video_id=v.id AND type='like')::int AS like_count
         FROM videos v JOIN users u ON v.channel_id=u.id
         WHERE v.visibility='public'
           AND (v.title ILIKE $1 OR v.description ILIKE $1 OR $2 = ANY(v.tags))
         ORDER BY v.views DESC LIMIT $3`,
        [search, q, limit]
      );
      results.videos = vRes.rows.map(v => ({
        _id: v.id, title: v.title, description: v.description,
        videoUrl: v.video_url, thumbnail: v.thumbnail,
        views: v.views, category: v.category, duration: v.duration,
        tags: v.tags, createdAt: v.created_at,
        channel: { _id: v.channel_id, username: v.username, avatar: v.avatar, channelName: v.channel_name }
      }));
    }

    if (type === 'all' || type === 'channel') {
      const cRes = await query(
        `SELECT u.id, u.username, u.channel_name, u.avatar,
                (SELECT COUNT(*) FROM subscriptions WHERE channel_id=u.id)::int AS subscriber_count
         FROM users u
         WHERE u.username ILIKE $1 OR u.channel_name ILIKE $1
         LIMIT 5`, [search]
      );
      results.channels = cRes.rows.map(c => ({
        _id: c.id, username: c.username, channelName: c.channel_name,
        avatar: c.avatar, subscribers: Array(c.subscriber_count).fill(null)
      }));
    }

    res.json({ success: true, results, query: q });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
