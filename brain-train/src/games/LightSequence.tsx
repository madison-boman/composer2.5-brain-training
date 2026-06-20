import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { colors, fonts, spacing } from '../constants/theme';
import { Difficulty } from '../types';
import { GameHUD } from '../components/GameHUD';
import { CompletionScreen } from '../components/CompletionScreen';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { useGame } from '../store/GameContext';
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
  onPress,
}: {
  block: (typeof BLOCKS)[0];
  isActive: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      scale.value = withSequence(withTiming(1.15, { duration: 150 }), withTiming(1, { duration: 150 }));
    }
  }, [isActive]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <Animated.View
        style={[
          styles.block,
          { backgroundColor: block.color },
          isActive && styles.blockActive,
          animStyle,
        ]}
      />
    </Pressable>
  );
}

export function LightSequenceGame({ difficulty, onExit }: Props) {
  const { submitGameResult, openChest, state } = useGame();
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

  const generateSequence = useCallback(
    (length: number) => {
      return Array.from({ length }, () => Math.floor(Math.random() * 4));
    },
    []
  );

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

  const handleComplete = () => {
    submitGameResult({
      gameId: 'light-sequence',
      score,
      accuracy,
      combo: maxCombo,
      timeSpent: round * 10,
      difficulty,
    });
  };

  useEffect(() => {
    if (phase === 'complete') handleComplete();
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
    <View style={styles.container}>
      <GameHUD score={score} combo={combo} level={round} />
      <Text style={styles.instruction}>
        {phase === 'showing' ? '👀 Watch the pattern...' : phase === 'input' ? '👆 Repeat the pattern!' : 'Get ready...'}
      </Text>
      <View style={styles.grid}>
        <View style={styles.row}>
          <ColorBlock block={BLOCKS[0]} isActive={activeBlock === 0} disabled={phase !== 'input'} onPress={() => handleBlockPress(0)} />
          <ColorBlock block={BLOCKS[1]} isActive={activeBlock === 1} disabled={phase !== 'input'} onPress={() => handleBlockPress(1)} />
        </View>
        <View style={styles.row}>
          <ColorBlock block={BLOCKS[2]} isActive={activeBlock === 2} disabled={phase !== 'input'} onPress={() => handleBlockPress(2)} />
          <ColorBlock block={BLOCKS[3]} isActive={activeBlock === 3} disabled={phase !== 'input'} onPress={() => handleBlockPress(3)} />
        </View>
      </View>
      <View style={styles.progress}>
        {sequence.map((_, i) => (
          <View key={i} style={[styles.dot, i < userInput.length && styles.dotFilled]} />
        ))}
      </View>
    </View>
  );
}

const blockSize = (Dimensions.get('window').width - 80) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.background,
  },
  instruction: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    textAlign: 'center',
    marginBottom: spacing.lg,
    fontWeight: '600',
  },
  grid: {
    alignItems: 'center',
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  block: {
    width: blockSize,
    height: blockSize,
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
    gap: 8,
    marginTop: spacing.xl,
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
