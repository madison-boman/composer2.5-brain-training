#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "🧠 Brain Train — environment setup"
echo "=================================="

# Node version check
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "❌ Node.js 18+ is required (found $(node -v))"
  echo "   Install from https://nodejs.org or use nvm:"
  echo "   nvm install 20 && nvm use 20"
  exit 1
fi
echo "✓ Node $(node -v)"
echo "✓ npm  $(npm -v)"

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install

# Verify TypeScript
echo ""
echo "Verifying TypeScript..."
npx tsc --noEmit
echo "✓ TypeScript OK"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Run the app:"
echo "  npm start          # Expo dev server (scan QR with Expo Go)"
echo "  npm run web        # Open in browser"
echo "  npm run android    # Android emulator (requires Android Studio)"
echo "  npm run ios        # iOS simulator (macOS + Xcode only)"
echo ""
echo "On your phone: install Expo Go, then scan the QR code from the terminal."
