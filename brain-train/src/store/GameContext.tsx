import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserState,
  GameResult,
  Achievement,
  SkillCategory,
  Difficulty,
  GameId,
} from '../types';
import { ACHIEVEMENTS } from '../constants/achievements';
import { TROPHIES } from '../constants/trophies';
import {
  calculateXp,
  calculateSkillDelta,
  getTodayString,
  generateDailyChallenges,
  generatePerformanceHistory,
} from '../utils/scoring';
import { getLevelFromXp } from '../constants/theme';
import { getGameById } from '../constants/games';
import { TROPHY_THRESHOLDS } from '../constants/trophies';

const STORAGE_KEY = '@brain_train_state';

function createInitialState(): UserState {
  return {
    profile: {
      name: 'Brain Trainer',
      avatar: '🧠',
      joinedAt: Date.now(),
    },
    totalXp: 250,
    streak: 3,
    longestStreak: 5,
    lastPlayedDate: getTodayString(),
    gamesPlayed: 12,
    totalScore: 4500,
    achievements: ACHIEVEMENTS.map((a) => ({ ...a })),
    trophies: TROPHIES.map((t) => ({ ...t })),
    dailyChallenges: generateDailyChallenges(),
    gameHistory: [],
    performanceHistory: generatePerformanceHistory(),
    skillScores: {
      memory: 52,
      focus: 48,
      reaction: 45,
      logic: 50,
      problemSolving: 47,
    },
    unlockedDifficulties: {
      'light-sequence': ['easy', 'medium'],
      'shadow-matcher': ['easy', 'medium'],
      'peek-a-boo': ['easy'],
      'number-sort': ['easy'],
      'speed-tap': ['easy'],
    },
    chestsOpened: 2,
    achievementOrder: ACHIEVEMENTS.map((a) => a.id),
  };
}

interface GameContextType {
  state: UserState;
  isLoading: boolean;
  submitGameResult: (result: Omit<GameResult, 'timestamp' | 'xpEarned'>) => void;
  openChest: () => { xp: number; achievement?: Achievement };
  reorderAchievements: (order: string[]) => void;
  updateProfile: (name: string, avatar: string) => void;
  unlockDifficulty: (gameId: GameId, difficulty: Difficulty) => void;
  getLevel: () => ReturnType<typeof getLevelFromXp>;
  refreshDailyChallenges: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(createInitialState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as UserState;
          const merged: UserState = {
            ...createInitialState(),
            ...parsed,
            achievements: ACHIEVEMENTS.map((a) => {
              const savedA = parsed.achievements?.find((s) => s.id === a.id);
              return savedA ? { ...a, ...savedA } : { ...a };
            }),
            trophies: TROPHIES.map((t) => {
              const savedT = parsed.trophies?.find((s) => s.id === t.id);
              return savedT ? { ...t, ...savedT } : { ...t };
            }),
          };
          setState(merged);
        }
      } catch {
        // use defaults
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }
  }, [state, isLoading]);

  const checkAchievements = useCallback((prev: UserState, result: GameResult): UserState => {
    let updated = { ...prev };
    const unlock = (id: string) => {
      updated.achievements = updated.achievements.map((a) =>
        a.id === id && !a.unlocked ? { ...a, unlocked: true, unlockedAt: Date.now() } : a
      );
    };

    if (updated.gamesPlayed >= 1) unlock('first-game');
    if (updated.gamesPlayed >= 10) unlock('games-10');
    if (updated.gamesPlayed >= 50) unlock('games-50');
    if (updated.gamesPlayed >= 100) unlock('games-100');
    if (updated.streak >= 3) unlock('streak-3');
    if (updated.streak >= 7) unlock('streak-7');
    if (updated.streak >= 30) unlock('streak-30');
    if (result.combo >= 5) unlock('combo-5');
    if (result.combo >= 10) unlock('combo-10');
    if (result.combo >= 20) unlock('combo-20');
    if (result.score >= 1000) unlock('score-1000');
    if (result.score >= 5000) unlock('score-5000');
    if (updated.skillScores.memory >= 80) unlock('memory-master');
    if (updated.skillScores.focus >= 80) unlock('focus-champion');
    if (updated.chestsOpened >= 5) unlock('chest-5');

    const playedGames = new Set(updated.gameHistory.map((g) => g.gameId));
    playedGames.add(result.gameId);
    if (playedGames.size >= 5) unlock('all-games');

    return updated;
  }, []);

  const checkTrophies = useCallback((prev: UserState, result: GameResult): UserState => {
    const gameTrophies = prev.trophies.filter((t) => t.gameId === result.gameId && !t.earned);
    let updated = { ...prev };
    for (const trophy of gameTrophies) {
      const threshold = TROPHY_THRESHOLDS[trophy.tier];
      if (result.score >= threshold) {
        updated.trophies = updated.trophies.map((t) =>
          t.id === trophy.id ? { ...t, earned: true, earnedAt: Date.now() } : t
        );
      }
    }
    return updated;
  }, []);

  const updateStreak = useCallback((prev: UserState): UserState => {
    const today = getTodayString();
    if (prev.lastPlayedDate === today) return prev;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = 1;
    if (prev.lastPlayedDate === yesterdayStr) {
      newStreak = prev.streak + 1;
    }

    return {
      ...prev,
      streak: newStreak,
      longestStreak: Math.max(prev.longestStreak, newStreak),
      lastPlayedDate: today,
    };
  }, []);

  const submitGameResult = useCallback(
    (result: Omit<GameResult, 'timestamp' | 'xpEarned'>) => {
      const xpEarned = calculateXp(result.score, result.accuracy, result.combo, result.difficulty);
      const fullResult: GameResult = { ...result, xpEarned, timestamp: Date.now() };
      const game = getGameById(result.gameId);
      const skill = game?.skill ?? 'memory';
      const skillDelta = calculateSkillDelta(result.accuracy, result.score, result.difficulty);

      setState((prev) => {
        let updated = updateStreak(prev);
        updated = {
          ...updated,
          totalXp: updated.totalXp + xpEarned,
          gamesPlayed: updated.gamesPlayed + 1,
          totalScore: updated.totalScore + result.score,
          gameHistory: [fullResult, ...updated.gameHistory].slice(0, 100),
          skillScores: {
            ...updated.skillScores,
            [skill]: Math.min(100, updated.skillScores[skill as SkillCategory] + skillDelta),
          },
          dailyChallenges: updated.dailyChallenges.map((c) =>
            c.gameId === result.gameId && result.score >= c.targetScore && !c.completed
              ? { ...c, completed: true }
              : c
          ),
        };

        const today = getTodayString();
        const existingEntry = updated.performanceHistory.find((p) => p.date === today);
        if (existingEntry) {
          updated.performanceHistory = updated.performanceHistory.map((p) =>
            p.date === today
              ? {
                  ...p,
                  scores: {
                    ...p.scores,
                    [skill]: Math.min(100, p.scores[skill as SkillCategory] + skillDelta),
                  },
                }
              : p
          );
        } else {
          updated.performanceHistory = [
            ...updated.performanceHistory.slice(-29),
            {
              date: today,
              scores: {
                ...updated.skillScores,
                [skill]: Math.min(100, updated.skillScores[skill as SkillCategory]),
              },
            },
          ];
        }

        updated = checkAchievements(updated, fullResult);
        updated = checkTrophies(updated, fullResult);

        const achievementXp = updated.achievements
          .filter((a) => a.unlocked && !prev.achievements.find((pa) => pa.id === a.id)?.unlocked)
          .reduce((sum, a) => sum + a.xpReward, 0);
        updated.totalXp += achievementXp;

        return updated;
      });
    },
    [checkAchievements, checkTrophies, updateStreak]
  );

  const openChest = useCallback(() => {
    const xp = 50 + Math.floor(Math.random() * 150);
    let newAchievement: Achievement | undefined;
    setState((prev) => {
      const locked = prev.achievements.filter((a) => !a.unlocked);
      if (locked.length > 0 && Math.random() > 0.7) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        newAchievement = { ...pick, unlocked: true, unlockedAt: Date.now() };
      }
      return {
        ...prev,
        totalXp: prev.totalXp + xp + (newAchievement?.xpReward ?? 0),
        chestsOpened: prev.chestsOpened + 1,
        achievements: newAchievement
          ? prev.achievements.map((a) => (a.id === newAchievement!.id ? newAchievement! : a))
          : prev.achievements,
      };
    });
    return { xp, achievement: newAchievement };
  }, []);

  const reorderAchievements = useCallback((order: string[]) => {
    setState((prev) => ({ ...prev, achievementOrder: order }));
  }, []);

  const updateProfile = useCallback((name: string, avatar: string) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, name, avatar } }));
  }, []);

  const unlockDifficulty = useCallback((gameId: GameId, difficulty: Difficulty) => {
    setState((prev) => {
      const current = prev.unlockedDifficulties[gameId] ?? ['easy'];
      if (current.includes(difficulty)) return prev;
      return {
        ...prev,
        unlockedDifficulties: {
          ...prev.unlockedDifficulties,
          [gameId]: [...current, difficulty],
        },
      };
    });
  }, []);

  const getLevel = useCallback(() => getLevelFromXp(state.totalXp), [state.totalXp]);

  const refreshDailyChallenges = useCallback(() => {
    setState((prev) => ({ ...prev, dailyChallenges: generateDailyChallenges() }));
  }, []);

  return (
    <GameContext.Provider
      value={{
        state,
        isLoading,
        submitGameResult,
        openChest,
        reorderAchievements,
        updateProfile,
        unlockDifficulty,
        getLevel,
        refreshDailyChallenges,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
