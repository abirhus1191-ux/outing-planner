#!/bin/bash
set -e

echo "🚀 Resetting Node project inside WSL..."

# 1. Confirm you're in backend folder
if [ ! -f "package.json" ]; then
  echo "❌ No package.json found here. cd into outing-planner/backend first."
  exit 1
fi

# 2. Remove Windows-contaminated node_modules & lockfile
echo "🗑️ Cleaning old node_modules and lock files..."
sudo rm -rf node_modules
sudo rm -f package-lock.json
sudo rm -f npm-debug.log
sudo rm -f yarn.lock
sudo rm -f pnpm-lock.yaml

# 3. Fix permissions
echo "🔑 Fixing ownership..."
sudo chown -R $USER:$USER .

# 4. Make sure Linux Node & npm are being used
echo "✅ Node path check:"
which node
which npm
node -v
npm -v

# 5. Install build tools for sqlite3
echo "🔧 Installing build essentials..."
sudo apt update -y
sudo apt install -y build-essential python3 g++ make pkg-config libsqlite3-dev

# 6. Reinstall dependencies fresh
echo "📦 Installing dependencies..."
npm install --build-from-source

# 7. Force sqlite3 rebuild in case prebuild fails
echo "🔨 Rebuilding sqlite3..."
npm install sqlite3@5.1.6 --build-from-source

echo "🎉 Reset complete. Try: node server.js"
