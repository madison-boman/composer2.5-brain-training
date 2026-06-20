import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors, fonts, spacing } from '../constants/theme';
import { Difficulty } from '../types';
import { GameHUD } from '../components/GameHUD';
import { GameLayout } from '../components/GameLayout';
import { CompletionScreen } from '../components/CompletionScreen';
import { useGame } from '../store/GameContext';
import { useGameLayout } from '../hooks/useGameLayout';
import { playSound, playSuccessHaptic, playErrorHaptic } from '../utils/sounds';
import { calculateXp, getComboMultiplier } from '../utils/scoring';

const ICONS = ['⭐', '🌙', '🔮', '💎', '🎯', '🧲', '🔥', '💡', '🎵'];

const DIFF_SETTINGS: Record<Difficulty, { iconCount: number; flashMs: number; rounds: number }> = {
  easy: { iconCount: 3, flashMs: 2000, rounds: 3 },
  medium: { iconCount: 4, flashMs: 1800, rounds: 4 },
  hard: { iconCount: 5, flashMs: 1500, rounds: 5 },
  expert: { iconCount: 6, flashMs: 1200, rounds: 6 },
};

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

export function PeekABooGame({ difficulty, onExit }: Props) {
  const { submitGameResult, openChest } = useGame();
  const { cellSize, gridGap, iconSize, instructionSize } = useGameLayout();
  const settings = DIFF_SETTINGS[difficulty];
  const gridSize = 9;

  const [phase, setPhase] = useState<'flash' | 'recall' | 'complete'>('flash');
  const [targetCells, setTargetCells] = useState<{ index: number; icon: string }[]>([]);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [found, setFound] = useState<Set<number>>(new Set());
  const [shaking, setShaking] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [chestOpened, setChestOpened] = useState(false);
  const [chestReward, setChestReward] = useState('');

  const initRound = () => {
    const count = settings.iconCount + Math.floor((round - 1) / 2);
    const indices = Array.from({ length: gridSize }, (_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
    const cells = indices.map((index) => ({
      index,
      icon: ICONS[Math.floor(Math.random() * ICONS.length)],
    }));
    setTargetCells(cells);
    setRevealed(new Set(indices));
    setFound(new Set());
    setPhase('flash');

    setTimeout(() => {
      setRevealed(new Set());
      setPhase('recall');
    }, settings.flashMs);
  };

  useEffect(() => {
    initRound();
  }, []);

  const handleCellPress = (index: number) => {
    if (phase !== 'recall' || found.has(index)) return;

    setTotalAttempts((t) => t + 1);
    const target = targetCells.find((c) => c.index === index);

    if (target) {
      playSound('correct');
      setCorrectCount((c) => c + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo((m) => Math.max(m, newCombo));
      const points = Math.floor(75 * getComboMultiplier(newCombo));
      setScore((s) => s + points);
      const newFound = new Set(found);
      newFound.add(index);
      setFound(newFound);

      if (newFound.size === targetCells.length) {
        playSuccessHaptic();
        if (round >= settings.rounds) {
          setPhase('complete');
        } else {
          setRound((r) => r + 1);
          setTimeout(initRound, 1000);
        }
      }
    } else {
      playErrorHaptic();
      playSound('wrong');
      setCombo(0);
      setShaking(index);
      setTimeout(() => setShaking(null), 500);
    }
  };

  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
  const xpEarned = calculateXp(score, accuracy, maxCombo, difficulty);

  useEffect(() => {
    if (phase === 'complete') {
      submitGameResult({
        gameId: 'peek-a-boo',
        score,
        accuracy,
        combo: maxCombo,
        timeSpent: round * 5,
        difficulty,
      });
    }
  }, [phase]);

  const handleOpenChest = () => {
    const reward = openChest();
    setChestOpened(true);
    setChestReward(`+${reward.xp} XP${reward.achievement ? ` • ${reward.achievement.title}` : ''}`);
  };

  if (phase === 'complete') {
    return (
      <CompletionScreen
        score={score}
        xpEarned={xpEarned}
        accuracy={accuracy}
        maxCombo={maxCombo}
        onPlayAgain={() => {
          setPhase('flash');
          setScore(0);
          setCombo(0);
          setMaxCombo(0);
          setRound(1);
          setCorrectCount(0);
          setTotalAttempts(0);
          setChestOpened(false);
          initRound();
        }}
        onExit={onExit}
        showChest={score >= 200}
        onOpenChest={handleOpenChest}
        chestOpened={chestOpened}
        chestReward={chestReward}
      />
    );
  }

  const gridWidth = cellSize * 3 + gridGap * 2;

  return (
    <GameLayout centerContent>
      <GameHUD score={score} combo={combo} level={round} />
      <Text style={[styles.instruction, { fontSize: instructionSize }]}>
        {phase === 'flash' ? '👀 Memorize the icons!' : `Find ${targetCells.length - found.size} hidden icons`}
      </Text>

      <View style={[styles.grid, { width: gridWidth, gap: gridGap }]}>
        {Array.from({ length: gridSize }, (_, i) => {
          const isFlashing = revealed.has(i);
          const isFound = found.has(i);
          const target = targetCells.find((c) => c.index === i);
          const isShaking = shaking === i;

          return (
            <Pressable key={i} onPress={() => handleCellPress(i)} hitSlop={4}>
              <Animated.View
                style={[
                  styles.cell,
                  { width: cellSize, height: cellSize },
                  isFlashing && styles.cellFlash,
                  isFound && styles.cellFound,
                  isShaking && styles.cellShake,
                ]}
              >
                {(isFlashing || isFound) && target && (
                  <Text style={[styles.icon, { fontSize: iconSize }]}>{target.icon}</Text>
                )}
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
    </GameLayout>
  );
}

const styles = StyleSheet.create({
  instruction: {
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
    fontWeight: '600',
    paddingHorizontal: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
  },
  cell: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.surfaceLight,
  },
  cellFlash: {
    backgroundColor: colors.card,
    borderColor: colors.primary,
  },
  cellFound: {
    backgroundColor: colors.success + '33',
    borderColor: colors.success,
  },
  cellShake: {
    backgroundColor: colors.error + '44',
    borderColor: colors.error,
  },
  icon: {},
});
