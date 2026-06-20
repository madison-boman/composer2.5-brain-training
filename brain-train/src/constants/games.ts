import { GameDefinition } from '../types';

export const GAMES: GameDefinition[] = [
  {
    id: 'light-sequence',
    name: 'Light Sequence',
    description: 'Watch the pattern, then repeat it. A classic memory challenge.',
    icon: '🔴',
    color: '#E17055',
    gradient: ['#E17055', '#D63031'],
    skill: 'memory',
    unlockLevel: 1,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
  },
  {
    id: 'shadow-matcher',
    name: 'Shadow Matcher',
    description: 'Drag colored shapes onto their matching shadows.',
    icon: '🧩',
    color: '#6C5CE7',
    gradient: ['#6C5CE7', '#A29BFE'],
    skill: 'problemSolving',
    unlockLevel: 1,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
  },
  {
    id: 'peek-a-boo',
    name: 'Peek-a-Boo Grid',
    description: 'Memorize flashing icons before they vanish.',
    icon: '⭐',
    color: '#FDCB6E',
    gradient: ['#FDCB6E', '#F39C12'],
    skill: 'focus',
    unlockLevel: 2,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
  },
  {
    id: 'number-sort',
    name: 'Number Sort',
    description: 'Drag numbers into ascending order as fast as you can.',
    icon: '🔢',
    color: '#00CEC9',
    gradient: ['#00CEC9', '#00B894'],
    skill: 'logic',
    unlockLevel: 3,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
  },
  {
    id: 'speed-tap',
    name: 'Speed Tap',
    description: 'Test your reaction speed — tap when the signal appears!',
    icon: '⚡',
    color: '#FD79A8',
    gradient: ['#FD79A8', '#E84393'],
    skill: 'reaction',
    unlockLevel: 4,
    difficulties: ['easy', 'medium', 'hard', 'expert'],
  },
];

export function getGameById(id: string): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id);
}

export const DIFFICULTY_CONFIG = {
  easy: { multiplier: 1, label: 'Easy', color: '#00B894' },
  medium: { multiplier: 1.5, label: 'Medium', color: '#FDCB6E' },
  hard: { multiplier: 2, label: 'Hard', color: '#E17055' },
  expert: { multiplier: 3, label: 'Expert', color: '#D63031' },
};
