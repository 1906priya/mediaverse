#!/bin/bash
# MediaVerse - Quick Start Script

echo "🎬 Starting MediaVerse..."
echo ""

# Start backend
echo "🚀 Starting backend on port 5000..."
cd backend
npm install --silent
node server.js &
BACKEND_PID=$!

sleep 2

# Start frontend
echo "⚛️  Starting frontend on port 3000..."
cd ../frontend
npm install --silent
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ MediaVerse is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all services"

wait
