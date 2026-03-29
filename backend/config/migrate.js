const { pool } = require('./db');
require('dotenv').config();

const createTables = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // USERS table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username      VARCHAR(30) UNIQUE NOT NULL,
        email         VARCHAR(255) UNIQUE NOT NULL,
        password      VARCHAR(255) NOT NULL,
        channel_name  VARCHAR(100),
        channel_desc  TEXT DEFAULT '',
        avatar        TEXT DEFAULT '',
        is_verified   BOOLEAN DEFAULT FALSE,
        created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // VIDEOS table
    await client.query(`
      CREATE TABLE IF NOT EXISTS videos (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title       VARCHAR(100) NOT NULL,
        description TEXT DEFAULT '',
        video_url   TEXT NOT NULL,
        thumbnail   TEXT DEFAULT '',
        channel_id  UUID REFERENCES users(id) ON DELETE CASCADE,
        views       INTEGER DEFAULT 0,
        category    VARCHAR(50) DEFAULT 'General',
        duration    VARCHAR(20) DEFAULT '0:00',
        visibility  VARCHAR(20) DEFAULT 'public',
        tags        TEXT[] DEFAULT '{}',
        is_demo     BOOLEAN DEFAULT FALSE,
        created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // SUBSCRIPTIONS table (many-to-many users)
    await client.query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        subscriber_id UUID REFERENCES users(id) ON DELETE CASCADE,
        channel_id    UUID REFERENCES users(id) ON DELETE CASCADE,
        created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        PRIMARY KEY (subscriber_id, channel_id)
      );
    `);

    // VIDEO LIKES table
    await client.query(`
      CREATE TABLE IF NOT EXISTS video_likes (
        user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
        video_id   UUID REFERENCES videos(id) ON DELETE CASCADE,
        type       VARCHAR(10) NOT NULL CHECK (type IN ('like','dislike')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        PRIMARY KEY (user_id, video_id)
      );
    `);

    // SAVED VIDEOS table
    await client.query(`
      CREATE TABLE IF NOT EXISTS saved_videos (
        user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
        video_id   UUID REFERENCES videos(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        PRIMARY KEY (user_id, video_id)
      );
    `);

    // WATCH HISTORY table
    await client.query(`
      CREATE TABLE IF NOT EXISTS watch_history (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
        video_id   UUID REFERENCES videos(id) ON DELETE CASCADE,
        watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE (user_id, video_id)
      );
    `);

    // COMMENTS table
    await client.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        text       TEXT NOT NULL,
        author_id  UUID REFERENCES users(id) ON DELETE CASCADE,
        video_id   UUID REFERENCES videos(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // COMMENT LIKES table
    await client.query(`
      CREATE TABLE IF NOT EXISTS comment_likes (
        user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
        comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        PRIMARY KEY (user_id, comment_id)
      );
    `);

    // INDEXES for performance
    await client.query(`CREATE INDEX IF NOT EXISTS idx_videos_channel    ON videos(channel_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_videos_visibility ON videos(visibility);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_videos_category   ON videos(category);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_videos_views      ON videos(views DESC);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_comments_video    ON comments(video_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_subs_channel      ON subscriptions(channel_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_watch_user        ON watch_history(user_id);`);

    // Full text search index on videos
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_videos_search
      ON videos USING GIN (to_tsvector('english', title || ' ' || COALESCE(description,'')));
    `);

    await client.query('COMMIT');
    console.log('✅ All tables created successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err.message);
    throw err;
  } finally {
    client.release();
  }
};

// Run if called directly
if (require.main === module) {
  createTables()
    .then(() => { console.log('Migration complete'); process.exit(0); })
    .catch(err => { console.error(err); process.exit(1); });
}

module.exports = { createTables };
