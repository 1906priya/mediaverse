const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { protect } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const userPublic = (u) => ({
  _id: u.id, username: u.username, email: u.email,
  avatar: u.avatar, channelName: u.channel_name,
  channelDescription: u.channel_desc, isVerified: u.is_verified
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, channelName } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });

    const exists = await query('SELECT id FROM users WHERE email=$1 OR username=$2', [email, username]);
    if (exists.rows.length) {
      const clash = exists.rows[0];
      return res.status(400).json({ success: false, message: 'Email or username already taken' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
    const result = await query(
      `INSERT INTO users (username, email, password, channel_name, avatar)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, username, email, channel_name, avatar, channel_desc, is_verified`,
      [username, email, hashed, channelName || username, avatar]
    );
    const user = result.rows[0];
    res.status(201).json({ success: true, message: 'Account created!', token: generateToken(user.id), user: userPublic(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Please provide email and password' });

    const result = await query('SELECT * FROM users WHERE email=$1', [email]);
    if (!result.rows.length) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const user = result.rows[0];

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    res.json({ success: true, message: 'Login successful', token: generateToken(user.id), user: userPublic(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const u = req.user;
    // Get subscribedTo list
    const subs = await query(
      `SELECT u.id AS _id, u.username, u.avatar, u.channel_name AS "channelName"
       FROM subscriptions s JOIN users u ON s.channel_id = u.id
       WHERE s.subscriber_id = $1`, [u.id]
    );
    // Get subscriber count
    const subCount = await query('SELECT COUNT(*) FROM subscriptions WHERE channel_id=$1', [u.id]);
    // Liked videos
    const liked = await query(
      `SELECT v.id AS _id, v.title, v.thumbnail FROM video_likes vl
       JOIN videos v ON vl.video_id = v.id WHERE vl.user_id=$1 AND vl.type='like'`, [u.id]
    );
    // Saved videos
    const saved = await query(
      `SELECT v.id AS _id, v.title, v.thumbnail FROM saved_videos sv
       JOIN videos v ON sv.video_id = v.id WHERE sv.user_id=$1`, [u.id]
    );
    res.json({
      success: true,
      user: {
        ...userPublic(u),
        subscriberCount: parseInt(subCount.rows[0].count),
        subscribedTo: subs.rows,
        likedVideos: liked.rows,
        savedVideos: saved.rows
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/auth/update-profile
router.put('/update-profile', protect, async (req, res) => {
  try {
    const { channelName, channelDescription, avatar } = req.body;
    const result = await query(
      `UPDATE users SET
        channel_name = COALESCE($1, channel_name),
        channel_desc = COALESCE($2, channel_desc),
        avatar       = COALESCE($3, avatar),
        updated_at   = NOW()
       WHERE id=$4
       RETURNING id, username, email, channel_name, channel_desc, avatar, is_verified`,
      [channelName || null, channelDescription !== undefined ? channelDescription : null, avatar || null, req.user.id]
    );
    res.json({ success: true, message: 'Profile updated', user: userPublic(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/auth/delete-account
router.delete('/delete-account', protect, async (req, res) => {
  try {
    // CASCADE on foreign keys handles videos, comments, subscriptions, likes etc.
    await query('DELETE FROM users WHERE id=$1', [req.user.id]);
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
