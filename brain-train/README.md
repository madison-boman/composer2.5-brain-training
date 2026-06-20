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

```bash
cd brain-train
npm install
npm start
```

Then press `w` for web, scan the QR code with Expo Go on your phone, or run `npm run android` / `npm run ios`.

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
