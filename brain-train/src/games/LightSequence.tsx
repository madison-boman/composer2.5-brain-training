import React, { useState, useCallback, useRef, useEffect } from 'react';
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

const BLOCKS = [
  { id: 0, color: '#E17055', label: 'Red' },
  { id: 1, color: '#0984E3', label: 'Blue' },
  { id: 2, color: '#FDCB6E', label: 'Yellow' },
  { id: 3, color: '#00B894', label: 'Green' },
];

const DIFF_SETTINGS: Record<Difficulty, { startLength: number; flashMs: number; gapMs: number }> = {
  easy: { startLength: 3, flashMs: 600, gapMs: 200 },
  medium: { startLength: 4, flashMs: 500, gapMs: 150 },
  hard: { startLength: 5, flashMs: 400, gapMs: 120 },
  expert: { startLength: 6, flashMs: 300, gapMs: 100 },
};

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

function ColorBlock({
  block,
  isActive,
  disabled,
  size,
  onPress,
}: {
  block: (typeof BLOCKS)[0];
  isActive: boolean;
  disabled: boolean;
  size: number;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      scale.value = withSequence(withTiming(1.12, { duration: 150 }), withTiming(1, { duration: 150 }));
    }
  }, [isActive]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={8}>
      <Animated.View
        style={[
          styles.block,
          {
            width: size,
            height: size,
            backgroundColor: block.color,
          },
          isActive && styles.blockActive,
          animStyle,
        ]}
      />
    </Pressable>
  );
}

export function LightSequenceGame({ difficulty, onExit }: Props) {
  const { submitGameResult, openChest } = useGame();
  const { blockSize, gridGap, instructionSize, isCompact } = useGameLayout();
  const settings = DIFF_SETTINGS[difficulty];

  const [phase, setPhase] = useState<'ready' | 'showing' | 'input' | 'complete'>('ready');
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [activeBlock, setActiveBlock] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [round, setRound] = useState(1);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [chestOpened, setChestOpened] = useState(false);
  const [chestReward, setChestReward] = useState('');
  const timeoutRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimeouts = () => {
    timeoutRefs.current.forEach(clearTimeout);
    timeoutRefs.current = [];
  };

  const generateSequence = useCallback((length: number) => {
    return Array.from({ length }, () => Math.floor(Math.random() * 4));
  }, []);

  const flashSequence = useCallback(
    (seq: number[]) => {
      setPhase('showing');
      setActiveBlock(null);
      let i = 0;

      const flashNext = () => {
        if (i >= seq.length) {
          setActiveBlock(null);
          setPhase('input');
          return;
        }
        setActiveBlock(seq[i]);
        playSound('tap');
        const t1 = setTimeout(() => {
          setActiveBlock(null);
          const t2 = setTimeout(() => {
            i++;
            flashNext();
          }, settings.gapMs);
          timeoutRefs.current.push(t2);
        }, settings.flashMs);
        timeoutRefs.current.push(t1);
      };
      flashNext();
    },
    [settings]
  );

  const startRound = useCallback(() => {
    clearTimeouts();
    const length = settings.startLength + round - 1;
    const seq = generateSequence(length);
    setSequence(seq);
    setUserInput([]);
    const t = setTimeout(() => flashSequence(seq), 800);
    timeoutRefs.current.push(t);
  }, [round, settings, generateSequence, flashSequence]);

  useEffect(() => {
    if (phase === 'ready') startRound();
    return clearTimeouts;
  }, []);

  const handleBlockPress = (index: number) => {
    if (phase !== 'input') return;

    const newInput = [...userInput, index];
    setUserInput(newInput);
    setTotalAttempts((t) => t + 1);
    setActiveBlock(index);
    setTimeout(() => setActiveBlock(null), 200);

    const currentIndex = newInput.length - 1;
    if (sequence[currentIndex] !== index) {
      playErrorHaptic();
      playSound('wrong');
      setCombo(0);
      setPhase('complete');
      return;
    }

    playSound('correct');
    setCorrectCount((c) => c + 1);
    const newCombo = combo + 1;
    setCombo(newCombo);
    setMaxCombo((m) => Math.max(m, newCombo));
    if (newCombo >= 5) playSound('combo');

    const points = Math.floor(50 * getComboMultiplier(newCombo));
    setScore((s) => s + points);

    if (newInput.length === sequence.length) {
      playSuccessHaptic();
      if (round >= 5) {
        setPhase('complete');
      } else {
        setRound((r) => r + 1);
        const t = setTimeout(() => startRound(), 1000);
        timeoutRefs.current.push(t);
      }
    }
  };

  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
  const xpEarned = calculateXp(score, accuracy, maxCombo, difficulty);

  useEffect(() => {
    if (phase === 'complete') {
      submitGameResult({
        gameId: 'light-sequence',
        score,
        accuracy,
        combo: maxCombo,
        timeSpent: round * 10,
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
          setPhase('ready');
          setScore(0);
          setCombo(0);
          setMaxCombo(0);
          setRound(1);
          setCorrectCount(0);
          setTotalAttempts(0);
          setChestOpened(false);
          startRound();
        }}
        onExit={onExit}
        showChest={score >= 300}
        onOpenChest={handleOpenChest}
        chestOpened={chestOpened}
        chestReward={chestReward}
      />
    );
  }

  return (
    <GameLayout centerContent>
      <GameHUD score={score} combo={combo} level={round} />
      <Text style={[styles.instruction, { fontSize: instructionSize }]}>
        {phase === 'showing' ? '👀 Watch the pattern...' : phase === 'input' ? '👆 Repeat the pattern!' : 'Get ready...'}
      </Text>
      <View style={[styles.grid, { gap: gridGap }]}>
        <View style={[styles.row, { gap: gridGap }]}>
          <ColorBlock block={BLOCKS[0]} size={blockSize} isActive={activeBlock === 0} disabled={phase !== 'input'} onPress={() => handleBlockPress(0)} />
          <ColorBlock block={BLOCKS[1]} size={blockSize} isActive={activeBlock === 1} disabled={phase !== 'input'} onPress={() => handleBlockPress(1)} />
        </View>
        <View style={[styles.row, { gap: gridGap }]}>
          <ColorBlock block={BLOCKS[2]} size={blockSize} isActive={activeBlock === 2} disabled={phase !== 'input'} onPress={() => handleBlockPress(2)} />
          <ColorBlock block={BLOCKS[3]} size={blockSize} isActive={activeBlock === 3} disabled={phase !== 'input'} onPress={() => handleBlockPress(3)} />
        </View>
      </View>
      <View style={[styles.progress, isCompact && styles.progressCompact]}>
        {sequence.map((_, i) => (
          <View key={i} style={[styles.dot, i < userInput.length && styles.dotFilled]} />
        ))}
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
    alignItems: 'center',
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  block: {
    borderRadius: 16,
    opacity: 0.7,
  },
  blockActive: {
    opacity: 1,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  progressCompact: {
    marginTop: spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceLight,
  },
  dotFilled: {
    backgroundColor: colors.primary,
  },
});
