import { Trophy, GameId } from '../types';

const trophyDefs: { gameId: GameId; name: string; icon: string; tier: Trophy['tier'] }[] = [
  { gameId: 'light-sequence', name: 'Pattern Pro', icon: '🔴', tier: 'bronze' },
  { gameId: 'light-sequence', name: 'Sequence Sage', icon: '🔴', tier: 'silver' },
  { gameId: 'light-sequence', name: 'Light Legend', icon: '🔴', tier: 'gold' },
  { gameId: 'shadow-matcher', name: 'Shape Spotter', icon: '🧩', tier: 'bronze' },
  { gameId: 'shadow-matcher', name: 'Shadow Solver', icon: '🧩', tier: 'silver' },
  { gameId: 'shadow-matcher', name: 'Matcher Master', icon: '🧩', tier: 'gold' },
  { gameId: 'peek-a-boo', name: 'Grid Glancer', icon: '⭐', tier: 'bronze' },
  { gameId: 'peek-a-boo', name: 'Flash Finder', icon: '⭐', tier: 'silver' },
  { gameId: 'peek-a-boo', name: 'Peek Pro', icon: '⭐', tier: 'gold' },
  { gameId: 'number-sort', name: 'Sorter Starter', icon: '🔢', tier: 'bronze' },
  { gameId: 'number-sort', name: 'Number Ninja', icon: '🔢', tier: 'silver' },
  { gameId: 'number-sort', name: 'Sort Supreme', icon: '🔢', tier: 'gold' },
  { gameId: 'speed-tap', name: 'Quick Fingers', icon: '⚡', tier: 'bronze' },
  { gameId: 'speed-tap', name: 'Speed Demon', icon: '⚡', tier: 'silver' },
  { gameId: 'speed-tap', name: 'Lightning Lord', icon: '⚡', tier: 'gold' },
];

export const TROPHIES: Trophy[] = trophyDefs.map((t, i) => ({
  id: `trophy-${i}`,
  name: t.name,
  icon: t.icon,
  gameId: t.gameId,
  tier: t.tier,
  earned: false,
}));

export const TROPHY_THRESHOLDS = {
  bronze: 500,
  silver: 1500,
  gold: 3000,
  platinum: 5000,
};
