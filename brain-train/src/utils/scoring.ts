import { GameId, Difficulty } from '../types';
import { DIFFICULTY_CONFIG } from '../constants/games';

export function calculateXp(
  score: number,
  accuracy: number,
  combo: number,
  difficulty: Difficulty
): number {
  const base = Math.floor(score / 10);
  const accuracyBonus = Math.floor(accuracy * 0.5);
  const comboBonus = combo * 5;
  const diffMultiplier = DIFFICULTY_CONFIG[difficulty].multiplier;
  return Math.floor((base + accuracyBonus + comboBonus) * diffMultiplier);
}

export function calculateSkillDelta(
  accuracy: number,
  score: number,
  difficulty: Difficulty
): number {
  const diffMultiplier = DIFFICULTY_CONFIG[difficulty].multiplier;
  return Math.min(5, Math.floor((accuracy / 20 + score / 500) * diffMultiplier));
}

export function getComboMultiplier(combo: number): number {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function generateDailyChallenges(): import('../types').DailyChallenge[] {
  const tomorrow = new Date();
  tomorrow.setHours(23, 59, 59, 999);
  return [
    {
      id: 'daily-1',
      gameId: 'light-sequence' as GameId,
      title: 'Pattern Practice',
      description: 'Score 300+ in Light Sequence',
      targetScore: 300,
      xpReward: 100,
      completed: false,
      expiresAt: tomorrow.getTime(),
    },
    {
      id: 'daily-2',
      gameId: 'peek-a-boo' as GameId,
      title: 'Memory Flash',
      description: 'Score 200+ in Peek-a-Boo Grid',
      targetScore: 200,
      xpReward: 100,
      completed: false,
      expiresAt: tomorrow.getTime(),
    },
    {
      id: 'daily-3',
      gameId: 'speed-tap' as GameId,
      title: 'Quick Reflexes',
      description: 'Score 400+ in Speed Tap',
      targetScore: 400,
      xpReward: 150,
      completed: false,
      expiresAt: tomorrow.getTime(),
    },
  ];
}

export function generatePerformanceHistory(): import('../types').PerformanceEntry[] {
  const history: import('../types').PerformanceEntry[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const base = 40 + Math.floor(Math.random() * 20);
    history.push({
      date: dateStr,
      scores: {
        memory: Math.min(100, base + Math.floor(Math.random() * 15)),
        focus: Math.min(100, base - 5 + Math.floor(Math.random() * 20)),
        reaction: Math.min(100, base - 10 + Math.floor(Math.random() * 25)),
        logic: Math.min(100, base + Math.floor(Math.random() * 10)),
        problemSolving: Math.min(100, base - 3 + Math.floor(Math.random() * 18)),
      },
    });
  }
  return history;
}
