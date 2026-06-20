import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { colors, fonts, spacing } from '../constants/theme';
import { Difficulty } from '../types';
import { GameHUD } from '../components/GameHUD';
import { GameLayout } from '../components/GameLayout';
import { CompletionScreen } from '../components/CompletionScreen';
import { useGame } from '../store/GameContext';
import { useGameLayout } from '../hooks/useGameLayout';
import { playSound, playSuccessHaptic, playErrorHaptic } from '../utils/sounds';
import { calculateXp, getComboMultiplier } from '../utils/scoring';

const SIGNAL_COLOR = '#00B894';
const WAIT_COLOR = '#2D2D4A';
const FALSE_COLOR = '#E17055';

const DIFF_SETTINGS: Record<Difficulty, { rounds: number; minDelay: number; maxDelay: number; falseRate: number }> = {
  easy: { rounds: 8, minDelay: 1500, maxDelay: 4000, falseRate: 0.1 },
  medium: { rounds: 10, minDelay: 1200, maxDelay: 3500, falseRate: 0.2 },
  hard: { rounds: 12, minDelay: 800, maxDelay: 3000, falseRate: 0.3 },
  expert: { rounds: 15, minDelay: 500, maxDelay: 2500, falseRate: 0.35 },
};

type Phase = 'waiting' | 'signal' | 'false' | 'result' | 'complete';

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

export function SpeedTapGame({ difficulty, onExit }: Props) {
  const { submitGameResult, openChest } = useGame();
  const { tapSize, instructionSize, isCompact } = useGameLayout();
  const settings = DIFF_SETTINGS[difficulty];

  const [phase, setPhase] = useState<Phase>('waiting');
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [message, setMessage] = useState('Wait for green...');
  const [chestOpened, setChestOpened] = useState(false);
  const [chestReward, setChestReward] = useState('');
  const signalTime = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scale = useSharedValue(1);

  const startRound = useCallback(() => {
    setPhase('waiting');
    setMessage('Wait for green...');
    const delay = settings.minDelay + Math.random() * (settings.maxDelay - settings.minDelay);
    const isFalse = Math.random() < settings.falseRate;

    timeoutRef.current = setTimeout(() => {
      if (isFalse) {
        setPhase('false');
        setMessage("DON'T TAP!");
        signalTime.current = Date.now();
        const falseDuration = 800 + Math.random() * 1200;
        timeoutRef.current = setTimeout(() => {
          setPhase('waiting');
          setMessage('Wait for green...');
          startRound();
        }, falseDuration);
      } else {
        setPhase('signal');
        setMessage('TAP NOW!');
        signalTime.current = Date.now();
        scale.value = withSequence(withTiming(1.05, { duration: 100 }), withTiming(1, { duration: 100 }));
        playSound('tap');

        timeoutRef.current = setTimeout(() => {
          setPhase('result');
          setMessage('Too slow!');
          setCombo(0);
          setTotalAttempts((t) => t + 1);
          playErrorHaptic();
          advanceRound();
        }, 2000);
      }
    }, delay);
  }, [settings, round]);

  const advanceRound = () => {
    if (round >= settings.rounds) {
      setPhase('complete');
    } else {
      setRound((r) => r + 1);
      setTimeout(startRound, 1500);
    }
  };

  useEffect(() => {
    startRound();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleTap = () => {
    if (phase === 'complete') return;
    setTotalAttempts((t) => t + 1);

    if (phase === 'signal') {
      const reactionMs = Date.now() - signalTime.current;
      setReactionTimes((prev) => [...prev, reactionMs]);
      setCorrectCount((c) => c + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo((m) => Math.max(m, newCombo));

      const speedBonus = Math.max(0, 500 - reactionMs);
      const points = Math.floor((200 + speedBonus) * getComboMultiplier(newCombo));
      setScore((s) => s + points);
      playSound('correct');
      playSuccessHaptic();
      setPhase('result');
      setMessage(`${reactionMs}ms!`);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      advanceRound();
    } else if (phase === 'false') {
      playErrorHaptic();
      playSound('wrong');
      setCombo(0);
      setMessage('False alarm!');
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      advanceRound();
    } else if (phase === 'waiting') {
      playErrorHaptic();
      playSound('wrong');
      setCombo(0);
      setMessage('Too early!');
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      advanceRound();
    }
  };

  const avgReaction =
    reactionTimes.length > 0
      ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
      : 0;
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;
  const xpEarned = calculateXp(score, accuracy, maxCombo, difficulty);

  useEffect(() => {
    if (phase === 'complete') {
      submitGameResult({
        gameId: 'speed-tap',
        score,
        accuracy,
        combo: maxCombo,
        timeSpent: settings.rounds * 3,
        difficulty,
      });
    }
  }, [phase]);

  const handleOpenChest = () => {
    const reward = openChest();
    setChestOpened(true);
    setChestReward(`+${reward.xp} XP${reward.achievement ? ` • ${reward.achievement.title}` : ''}`);
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bgColor =
    phase === 'signal' ? SIGNAL_COLOR : phase === 'false' ? FALSE_COLOR : WAIT_COLOR;

  const messageFontSize = isCompact ? fonts.sizes.xl : fonts.sizes.xxl;

  if (phase === 'complete') {
    return (
      <CompletionScreen
        score={score}
        xpEarned={xpEarned}
        accuracy={accuracy}
        maxCombo={maxCombo}
        onPlayAgain={() => {
          setPhase('waiting');
          setScore(0);
          setCombo(0);
          setMaxCombo(0);
          setRound(1);
          setReactionTimes([]);
          setCorrectCount(0);
          setTotalAttempts(0);
          setChestOpened(false);
          startRound();
        }}
        onExit={onExit}
        showChest={score >= 400}
        onOpenChest={handleOpenChest}
        chestOpened={chestOpened}
        chestReward={chestReward}
      />
    );
  }

  return (
    <GameLayout>
      <GameHUD score={score} combo={combo} level={round} />
      <Text style={[styles.roundText, { fontSize: instructionSize }]}>
        Round {round}/{settings.rounds}
      </Text>
      {avgReaction > 0 && <Text style={styles.avgText}>Avg: {avgReaction}ms</Text>}

      <Pressable onPress={handleTap} style={styles.tapArea}>
        <Animated.View
          style={[
            styles.tapCircle,
            { width: tapSize, height: tapSize, backgroundColor: bgColor },
            animStyle,
          ]}
        >
          <Text style={[styles.tapMessage, { fontSize: messageFontSize }]}>{message}</Text>
        </Animated.View>
      </Pressable>

      <Text style={[styles.hint, { fontSize: isCompact ? 11 : fonts.sizes.sm }]}>
        {phase === 'false' ? "⚠️ Red means DON'T tap!" : 'Tap only when the circle turns green'}
      </Text>
    </GameLayout>
  );
}

const styles = StyleSheet.create({
  roundText: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  avgText: {
    color: colors.secondary,
    fontSize: fonts.sizes.sm,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  tapArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  tapCircle: {
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: '100%',
  },
  tapMessage: {
    color: colors.text,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  hint: {
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
});
