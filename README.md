# 🎬 MediaVerse — YouTube Clone (MERN Stack + PostgreSQL)

Full-featured YouTube-like video platform built with **React + Node.js + Express + PostgreSQL**.

---

## ✨ Features
- 🔐 JWT Auth — Register, Login, Logout, Delete Account
- 🎬 Video Upload (YouTube embeds or direct MP4 URLs)
- 👍 Like / Dislike videos
- 💬 Comments (post & delete)
- 📺 Subscribe / Unsubscribe to channels
- 🔍 Full-text Search (videos & channels)
- 🔥 Trending feed
- 📚 Library (history, saved, liked)
- 🌓 Light & Dark theme
- 👤 Edit profile, channel page
- 🗑️ Delete account (with confirmation)

---

## 🛠 Tech Stack
- **Frontend:** React 18, React Router v6, Axios, React Hot Toast
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (via `pg` driver — no ORM)
- **Auth:** JWT + bcryptjs

---

## 🚀 Setup

### 1. Install PostgreSQL
Download from https://www.postgresql.org/download/
During install, set password for the `postgres` user (default: `postgres`)

### 2. Create the database
Open **pgAdmin** or **psql** and run:
```sql
CREATE DATABASE mediaverse;
```

### 3. Configure .env
Edit `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mediaverse
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=mediaverse_super_secret_jwt_key_2024
```

### 4. Install & run backend
```bash
cd backend
npm install
npm run seed    # creates tables + demo data
npm run dev     # starts server on port 5000
```

### 5. Install & run frontend
```bash
cd frontend
npm install
npm start       # opens http://localhost:3000
```

---

## 🗄️ Database Schema (PostgreSQL)

```
users           — id, username, email, password, channel_name, avatar...
videos          — id, title, video_url, thumbnail, channel_id, views...
subscriptions   — subscriber_id, channel_id
video_likes     — user_id, video_id, type (like|dislike)
saved_videos    — user_id, video_id
watch_history   — user_id, video_id, watched_at
comments        — id, text, author_id, video_id
comment_likes   — user_id, comment_id
```

---

## 🔑 Demo Accounts
| Email | Password |
|---|---|
| demo@mediaverse.com | demo123456 |
| tech@mediaverse.com | demo123456 |

