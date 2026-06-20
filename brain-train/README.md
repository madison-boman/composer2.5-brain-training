# Brain Train 🧠

A polished brain training mobile app built with **React Native Expo**, inspired by Lumosity and Elevate. Train your memory, focus, reaction speed, logic, and problem-solving skills through five fully playable mini-games — all with local mock data, no backend required.

## Features

### 5 Mini Games
- **Light Sequence** — Simon Says-style pattern memory with colored blocks
- **Shadow Matcher** — Drag colored shapes onto matching shadow silhouettes
- **Peek-a-Boo Grid** — Memorize flashing icons on a 3×3 grid
- **Number Sort** — Drag numbers into ascending order against the clock
- **Speed Tap** — Reaction speed test with false-start penalties

### Progression System
- XP, levels, and collectible brain rank titles
- Achievements, trophies, and animated reward chests
- Daily challenges and streak tracking
- Difficulty scaling (Easy → Expert) with unlock progression
- Combo multipliers, scoring, timers, and completion screens

### App Screens
- **Home** — Daily challenges, streaks, XP progress, recommended games
- **Games** — Browse and launch all mini-games
- **Progress** — Skill analytics with charts (memory, focus, reaction, logic, problem-solving)
- **Achievements** — Badges, trophies, drag-to-reorder showcase
- **Profile** — Avatar, stats, brain ranks, daily reward chest

## Getting Started

### 1. Prerequisites

- **Node.js 18+** ([nodejs.org](https://nodejs.org) or `nvm install 20`)
- **npm** (comes with Node)
- **Expo Go** on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)) — for mobile testing

Optional:
- **Android Studio** — for `npm run android`
- **Xcode** (macOS only) — for `npm run ios`

### 2. One-time setup

```bash
cd brain-train
npm run setup
```

This installs dependencies and verifies TypeScript compiles.

### 3. Run the app

```bash
npm start          # Dev server + QR code for Expo Go
npm run web        # Open in browser (easiest for quick testing)
npm run android    # Android emulator
npm run ios        # iOS simulator (macOS only)
```

When `npm start` is running, scan the QR code with **Expo Go** on your phone (same Wi‑Fi network).

## Tech Stack

- Expo SDK 56 + React Native
- Expo Router (file-based navigation)
- React Native Reanimated (animations)
- React Native Gesture Handler (drag & drop)
- AsyncStorage (local persistence)
- Expo Linear Gradient, Haptics, SVG charts

## Project Structure

```
app/                  # Expo Router screens
  (tabs)/             # Tab navigation (Home, Games, Progress, etc.)
  game/[id].tsx       # Game launcher & router
src/
  components/         # Shared UI (Confetti, Chest, HUD, Charts)
  games/              # 5 mini-game implementations
  store/              # GameContext + AsyncStorage persistence
  constants/          # Theme, games, achievements, trophies
  utils/              # Scoring, sounds (haptic placeholders)
```
