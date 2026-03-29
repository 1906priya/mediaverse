const bcrypt = require('bcryptjs');
const { pool, query } = require('./config/db');
const { createTables } = require('./config/migrate');
require('dotenv').config();

const demoVideos = [
  { title: "Big Buck Bunny - Full Animation", description: "Big Buck Bunny tells the story of a giant rabbit with a heart bigger than himself.", videoUrl: "https://www.youtube.com/embed/YE7VzlLtp-4", thumbnail: "https://img.youtube.com/vi/YE7VzlLtp-4/maxresdefault.jpg", category: "Entertainment", duration: "9:56", tags: ["animation","bunny","short film"], views: 15420 },
  { title: "Elephants Dream - Open Movie", description: "The story of two strange characters exploring a capricious and seemingly infinite machine.", videoUrl: "https://www.youtube.com/embed/TLkA0RELQ1g", thumbnail: "https://img.youtube.com/vi/TLkA0RELQ1g/maxresdefault.jpg", category: "Entertainment", duration: "10:54", tags: ["animation","open movie","blender"], views: 8230 },
  { title: "Tears of Steel - Sci-Fi Short Film", description: "In an apocalyptic future, warriors and scientists take refuge in Amsterdam to stop an army of robots.", videoUrl: "https://www.youtube.com/embed/R6MlUcmOul8", thumbnail: "https://img.youtube.com/vi/R6MlUcmOul8/maxresdefault.jpg", category: "Entertainment", duration: "12:14", tags: ["sci-fi","blender","vfx"], views: 22100 },
  { title: "Sintel - Award Winning Animation", description: "A lonely young woman helps and befriends a dragon, whom she calls Scales.", videoUrl: "https://www.youtube.com/embed/eRsGyueVLvQ", thumbnail: "https://img.youtube.com/vi/eRsGyueVLvQ/maxresdefault.jpg", category: "Entertainment", duration: "14:48", tags: ["animation","dragon","fantasy"], views: 31500 },
  { title: "Cosmos Laundromat - The Movie", description: "On a desolate island, a forlorn sheep named Franck meets his fate.", videoUrl: "https://www.youtube.com/embed/Y-rmzh0PI3c", thumbnail: "https://img.youtube.com/vi/Y-rmzh0PI3c/maxresdefault.jpg", category: "Entertainment", duration: "12:10", tags: ["animation","comedy"], views: 9870 },
  { title: "JavaScript Full Course 2024 - Zero to Hero", description: "Learn JavaScript from scratch. Covers variables, functions, DOM, promises, async/await.", videoUrl: "https://www.youtube.com/embed/PkZNo7MFNFg", thumbnail: "https://img.youtube.com/vi/PkZNo7MFNFg/maxresdefault.jpg", category: "Education", duration: "3:26:42", tags: ["javascript","programming","coding"], views: 87600 },
  { title: "React JS Crash Course - Build Real Projects", description: "Get up to speed with React JS. Build real-world projects with React hooks.", videoUrl: "https://www.youtube.com/embed/w7ejDZ8SWv8", thumbnail: "https://img.youtube.com/vi/w7ejDZ8SWv8/maxresdefault.jpg", category: "Technology", duration: "1:48:34", tags: ["react","javascript","frontend"], views: 55200 },
  { title: "Node.js & Express - Complete Tutorial", description: "Build a REST API with Node.js and Express. Routing, middleware, auth and more.", videoUrl: "https://www.youtube.com/embed/Oe421EPjeBE", thumbnail: "https://img.youtube.com/vi/Oe421EPjeBE/maxresdefault.jpg", category: "Technology", duration: "2:21:53", tags: ["nodejs","express","backend"], views: 43100 },
  { title: "Lofi Hip Hop Radio - Beats to Relax & Study", description: "Chill lofi beats to relax and study to.", videoUrl: "https://www.youtube.com/embed/jfKfPfyJRdk", thumbnail: "https://img.youtube.com/vi/jfKfPfyJRdk/maxresdefault.jpg", category: "Music", duration: "LIVE", tags: ["lofi","chill","music","study"], views: 234000 },
  { title: "Universe Size Comparison 3D", description: "A 3D visualization comparing sizes from quantum particles to the observable universe.", videoUrl: "https://www.youtube.com/embed/GoW8Tf7hTGA", thumbnail: "https://img.youtube.com/vi/GoW8Tf7hTGA/maxresdefault.jpg", category: "Education", duration: "6:48", tags: ["universe","space","science"], views: 112000 },
  { title: "PostgreSQL Full Tutorial for Beginners", description: "Learn PostgreSQL from scratch. Tables, queries, joins, indexes and more.", videoUrl: "https://www.youtube.com/embed/-56x56UppqQ", thumbnail: "https://img.youtube.com/vi/-56x56UppqQ/maxresdefault.jpg", category: "Technology", duration: "1:02:40", tags: ["postgresql","database","sql"], views: 28400 },
  { title: "Web Design Trends 2024", description: "Discover the most stunning web design trends for 2024.", videoUrl: "https://www.youtube.com/embed/XDHCQkTKBso", thumbnail: "https://img.youtube.com/vi/XDHCQkTKBso/maxresdefault.jpg", category: "Technology", duration: "14:22", tags: ["design","web","trends"], views: 19300 }
];

async function seed() {
  try {
    await pool.query('SELECT NOW()');
    console.log('✅ Connected to PostgreSQL');

    // Run migrations first
    await createTables();

    // Clear existing data
    await query('DELETE FROM comment_likes');
    await query('DELETE FROM comments');
    await query('DELETE FROM saved_videos');
    await query('DELETE FROM watch_history');
    await query('DELETE FROM video_likes');
    await query('DELETE FROM subscriptions');
    await query('DELETE FROM videos');
    await query('DELETE FROM users');
    console.log('🧹 Cleared existing data');

    // Create users
    const hash1 = await bcrypt.hash('demo123456', 12);
    const hash2 = await bcrypt.hash('demo123456', 12);

    const user1Res = await query(
      `INSERT INTO users (username, email, password, channel_name, channel_desc, avatar, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      ['mediaverse_official', 'demo@mediaverse.com', hash1,
       'MediaVerse Official', 'Welcome to the official MediaVerse demo channel!',
       'https://api.dicebear.com/7.x/avataaars/svg?seed=mediaverse', true]
    );
    const user2Res = await query(
      `INSERT INTO users (username, email, password, channel_name, channel_desc, avatar)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      ['tech_creator', 'tech@mediaverse.com', hash2,
       'Tech Creator Hub', 'Your go-to channel for tech tutorials and web dev.',
       'https://api.dicebear.com/7.x/avataaars/svg?seed=techcreator']
    );

    const userId1 = user1Res.rows[0].id;
    const userId2 = user2Res.rows[0].id;

    // Create videos
    for (let i = 0; i < demoVideos.length; i++) {
      const v = demoVideos[i];
      const channelId = i % 3 === 0 ? userId2 : userId1;
      await query(
        `INSERT INTO videos (title, description, video_url, thumbnail, category, duration, tags, views, channel_id, is_demo, visibility)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'public')`,
        [v.title, v.description, v.videoUrl, v.thumbnail, v.category, v.duration, v.tags, v.views, channelId, true]
      );
    }

    // Add a subscription between users
    await query('INSERT INTO subscriptions (subscriber_id, channel_id) VALUES ($1,$2)', [userId2, userId1]);

    console.log('\n✅ Seed complete!');
    console.log('📧 Demo accounts:');
    console.log('   Email: demo@mediaverse.com  | Password: demo123456');
    console.log('   Email: tech@mediaverse.com  | Password: demo123456');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
