export type SkillCategory = 'memory' | 'focus' | 'reaction' | 'logic' | 'problemSolving';

export type GameId =
  | 'light-sequence'
  | 'shadow-matcher'
  | 'peek-a-boo'
  | 'number-sort'
  | 'speed-tap';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface GameDefinition {
  id: GameId;
  name: string;
  description: string;
  icon: string;
  color: string;
  gradient: [string, string];
  skill: SkillCategory;
  unlockLevel: number;
  difficulties: Difficulty[];
}

export interface GameResult {
  gameId: GameId;
  score: number;
  xpEarned: number;
  accuracy: number;
  combo: number;
  timeSpent: number;
  difficulty: Difficulty;
  timestamp: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'score' | 'games' | 'skill' | 'special';
  requirement: number;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Trophy {
  id: string;
  name: string;
  icon: string;
  gameId: GameId;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  earned: boolean;
  earnedAt?: number;
}

export interface DailyChallenge {
  id: string;
  gameId: GameId;
  title: string;
  description: string;
  targetScore: number;
  xpReward: number;
  completed: boolean;
  expiresAt: number;
}

export interface SkillScores {
  memory: number;
  focus: number;
  reaction: number;
  logic: number;
  problemSolving: number;
}

export interface PerformanceEntry {
  date: string;
  scores: SkillScores;
}

export interface UserProfile {
  name: string;
  avatar: string;
  joinedAt: number;
}

export interface UserState {
  profile: UserProfile;
  totalXp: number;
  streak: number;
  longestStreak: number;
  lastPlayedDate: string | null;
  gamesPlayed: number;
  totalScore: number;
  achievements: Achievement[];
  trophies: Trophy[];
  dailyChallenges: DailyChallenge[];
  gameHistory: GameResult[];
  performanceHistory: PerformanceEntry[];
  skillScores: SkillScores;
  unlockedDifficulties: Record<GameId, Difficulty[]>;
  chestsOpened: number;
  achievementOrder: string[];
}

export interface GameSessionState {
  score: number;
  combo: number;
  maxCombo: number;
  timer: number;
  difficulty: Difficulty;
  isPlaying: boolean;
  isComplete: boolean;
  accuracy: number;
  correctCount: number;
  totalAttempts: number;
}
