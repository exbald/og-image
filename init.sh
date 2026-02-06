#!/bin/bash

# OG Image Generator - Development Environment Setup
# This script sets up and runs the development environment

set -e

echo "=========================================="
echo "  OG Image Generator - Setup & Start"
echo "=========================================="

# Check Node.js version
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed. Please install Node.js 20+."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "ERROR: Node.js 20+ is required. Current version: $(node -v)"
    exit 1
fi
echo "Node.js version: $(node -v)"

# Check for Google AI API key
if [ -z "$GOOGLE_AI_API_KEY" ]; then
    echo ""
    echo "WARNING: GOOGLE_AI_API_KEY environment variable is not set."
    echo "Image generation will fail without a valid API key."
    echo "Set it with: export GOOGLE_AI_API_KEY=your-api-key"
    echo ""
fi

# Install backend dependencies
echo ""
echo "Installing backend dependencies..."
cd "$(dirname "$0")/server"
if [ -f "package.json" ]; then
    npm install
else
    echo "Backend package.json not found. Skipping backend setup."
fi
cd ..

# Install frontend dependencies
echo ""
echo "Installing frontend dependencies..."
cd "$(dirname "$0")/client"
if [ -f "package.json" ]; then
    npm install
else
    echo "Frontend package.json not found. Skipping frontend setup."
fi
cd ..

# Start the development servers
echo ""
echo "=========================================="
echo "  Starting Development Servers"
echo "=========================================="
echo ""
echo "Backend:  http://localhost:3001"
echo "Frontend: http://localhost:5173"
echo ""

# Start both servers (backend in background, frontend in foreground)
if [ -f "server/package.json" ]; then
    echo "Starting backend server..."
    cd server && npm run dev &
    BACKEND_PID=$!
    cd ..
fi

if [ -f "client/package.json" ]; then
    echo "Starting frontend server..."
    cd client && npm run dev
else
    echo "Waiting for servers..."
    wait
fi

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
