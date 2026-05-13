#!/bin/bash

echo "========================================"
echo "  Starting Capstone Project Servers"
echo "========================================"
echo ""

echo "[1/3] Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo "✓ Node.js is installed"
echo ""

echo "[2/3] Starting Backend Server..."
cd backend
npm start &
BACKEND_PID=$!
cd ..
sleep 2
echo "✓ Backend server started (PID: $BACKEND_PID)"
echo ""

echo "[3/3] Starting Frontend Server..."
npm run dev &
FRONTEND_PID=$!
sleep 2
echo "✓ Frontend server started (PID: $FRONTEND_PID)"
echo ""

echo "========================================"
echo "  ✓ Both servers are running!"
echo "========================================"
echo ""
echo "Backend:  http://localhost:5000"
echo "Frontend: http://localhost:5173"
echo "API:      http://localhost:5000/api"
echo "Health:   http://localhost:5000/health"
echo ""
echo "Backend PID:  $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID


