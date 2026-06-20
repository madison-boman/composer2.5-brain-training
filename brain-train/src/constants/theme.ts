export const colors = {
  primary: '#6C5CE7',
  primaryDark: '#5A4BD1',
  secondary: '#00CEC9',
  accent: '#FD79A8',
  warning: '#FDCB6E',
  success: '#00B894',
  error: '#E17055',
  background: '#0F0F1A',
  surface: '#1A1A2E',
  surfaceLight: '#252542',
  card: '#2D2D4A',
  text: '#FFFFFF',
  textSecondary: '#A0A0C0',
  textMuted: '#6B6B8D',
  gradientStart: '#6C5CE7',
  gradientEnd: '#00CEC9',
  gold: '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
  platinum: '#E5E4E2',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const fonts = {
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 36,
  },
};

export const brainRanks = [
  { level: 1, title: 'Neural Novice', minXp: 0, color: '#A0A0C0' },
  { level: 5, title: 'Synapse Sprinter', minXp: 500, color: '#6B6B8D' },
  { level: 10, title: 'Cortex Challenger', minXp: 1500, color: '#00CEC9' },
  { level: 15, title: 'Mind Maverick', minXp: 3500, color: '#6C5CE7' },
  { level: 20, title: 'Brain Baron', minXp: 6000, color: '#FD79A8' },
  { level: 30, title: 'Genius Guardian', minXp: 12000, color: '#FFD700' },
  { level: 50, title: 'Neural Legend', minXp: 25000, color: '#FF6B6B' },
];

export function getBrainRank(xp: number) {
  let rank = brainRanks[0];
  for (const r of brainRanks) {
    if (xp >= r.minXp) rank = r;
  }
  return rank;
}

export function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1));
}

export function getLevelFromXp(totalXp: number): { level: number; currentXp: number; xpToNext: number } {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }
  return { level, currentXp: remaining, xpToNext: xpForLevel(level) };
}
