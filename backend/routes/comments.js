const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { protect } = require('../middleware/auth');

// POST /api/comments/:videoId
router.post('/:videoId', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });
    const videoCheck = await query('SELECT id FROM videos WHERE id=$1', [req.params.videoId]);
    if (!videoCheck.rows.length) return res.status(404).json({ success: false, message: 'Video not found' });

    const result = await query(
      'INSERT INTO comments (text, author_id, video_id) VALUES ($1,$2,$3) RETURNING *',
      [text, req.user.id, req.params.videoId]
    );
    const comment = result.rows[0];
    res.status(201).json({
      success: true,
      comment: {
        _id: comment.id, text: comment.text, createdAt: comment.created_at,
        likes: [],
        author: { _id: req.user.id, username: req.user.username, avatar: req.user.avatar }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/comments/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const check = await query('SELECT author_id FROM comments WHERE id=$1', [req.params.id]);
    if (!check.rows.length) return res.status(404).json({ success: false, message: 'Comment not found' });
    if (check.rows[0].author_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });
    await query('DELETE FROM comments WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/comments/:id/like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const existing = await query('SELECT 1 FROM comment_likes WHERE user_id=$1 AND comment_id=$2', [req.user.id, req.params.id]);
    if (existing.rows.length) {
      await query('DELETE FROM comment_likes WHERE user_id=$1 AND comment_id=$2', [req.user.id, req.params.id]);
      return res.json({ success: true, liked: false });
    }
    await query('INSERT INTO comment_likes (user_id, comment_id) VALUES ($1,$2)', [req.user.id, req.params.id]);
    res.json({ success: true, liked: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
