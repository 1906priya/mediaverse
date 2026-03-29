const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      'SELECT id, username, email, channel_name, channel_desc, avatar, is_verified FROM users WHERE id = $1',
      [decoded.id]
    );
    if (!result.rows.length) return res.status(401).json({ success: false, message: 'User not found' });
    req.user = result.rows[0];
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const result = await query('SELECT id, username, email, channel_name, avatar FROM users WHERE id = $1', [decoded.id]);
      req.user = result.rows[0] || null;
    } catch { req.user = null; }
  }
  next();
};

module.exports = { protect, optionalAuth };
