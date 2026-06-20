import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { colors, fonts, spacing } from '../constants/theme';
import { Difficulty } from '../types';
import { GameHUD } from '../components/GameHUD';
import { GameLayout } from '../components/GameLayout';
import { CompletionScreen } from '../components/CompletionScreen';
import { useGame } from '../store/GameContext';
import { useGameLayout } from '../hooks/useGameLayout';
import { playSound, playSuccessHaptic } from '../utils/sounds';
import { calculateXp } from '../utils/scoring';

const DIFF_SETTINGS: Record<Difficulty, { count: number; timeLimit: number }> = {
  easy: { count: 4, timeLimit: 45 },
  medium: { count: 6, timeLimit: 35 },
  hard: { count: 8, timeLimit: 30 },
  expert: { count: 10, timeLimit: 25 },
};

interface NumberItem {
  id: string;
  value: number;
  slotIndex: number;
}

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

function DraggableNumber({
  item,
  chipSize,
  onDrop,
  slotLayouts,
}: {
  item: NumberItem;
  chipSize: number;
  onDrop: (id: string, slotIndex: number) => void;
  slotLayouts: Record<number, { x: number; y: number; width: number; height: number }>;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = startX.value + e.translationX;
      translateY.value = startY.value + e.translationY;
    })
    .onEnd((e) => {
      const absX = e.absoluteX;
      const absY = e.absoluteY;
      let dropped = false;
      for (const [slotStr, layout] of Object.entries(slotLayouts)) {
        const slot = Number(slotStr);
        if (
          absX >= layout.x &&
          absX <= layout.x + layout.width &&
          absY >= layout.y &&
          absY <= layout.y + layout.height
        ) {
          runOnJS(onDrop)(item.id, slot);
          dropped = true;
          break;
        }
      }
      if (!dropped) {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }));

  const fontSize = chipSize < 46 ? fonts.sizes.md : fonts.sizes.lg;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.numberChip, { width: chipSize, height: chipSize }, animStyle]}>
        <Text style={[styles.numberText, { fontSize }]}>{item.value}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

export function NumberSortGame({ difficulty, onExit }: Props) {
  const { submitGameResult, openChest } = useGame();
  const { chipSize, gridGap, instructionSize, contentWidth } = useGameLayout();
  const settings = DIFF_SETTINGS[difficulty];

  const [numbers, setNumbers] = useState<NumberItem[]>([]);
  const [slots, setSlots] = useState<Record<number, number>>({});
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(settings.timeLimit);
  const [phase, setPhase] = useState<'playing' | 'complete'>('playing');
  const [moves, setMoves] = useState(0);
  const [chestOpened, setChestOpened] = useState(false);
  const [chestReward, setChestReward] = useState('');
  const slotLayouts = React.useRef<Record<number, { x: number; y: number; width: number; height: number }>>({});

  const slotsPerRow = settings.count <= 5 ? settings.count : 5;

  const initGame = useCallback(() => {
    const values = Array.from({ length: settings.count }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    setNumbers(
      values.map((v, i) => ({
        id: `num-${i}`,
        value: v,
        slotIndex: -1,
      }))
    );
    setSlots({});
    setTimer(settings.timeLimit);
    setMoves(0);
  }, [settings]);

  React.useEffect(() => {
    initGame();
  }, []);

  React.useEffect(() => {
    if (phase !== 'playing') return;
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          setPhase('complete');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const checkWin = (newSlots: Record<number, number>) => {
    const allPlaced = Object.keys(newSlots).length === settings.count;
    if (!allPlaced) return false;
    for (let i = 0; i < settings.count; i++) {
      if (newSlots[i] !== i + 1) return false;
    }
    return true;
  };

  const handleDrop = (id: string, slotIndex: number) => {
    const item = numbers.find((n) => n.id === id);
    if (!item) return;

    setMoves((m) => m + 1);
    playSound('tap');

    const existingSlot = Object.entries(slots).find(([, v]) => v === item.value)?.[0];
    const newSlots = { ...slots };
    if (existingSlot !== undefined) delete newSlots[Number(existingSlot)];
    if (newSlots[slotIndex] !== undefined) delete newSlots[slotIndex];
    newSlots[slotIndex] = item.value;
    setSlots(newSlots);

    if (item.value === slotIndex + 1) {
      playSound('correct');
      const timeBonus = Math.floor(timer * 10);
      setScore((s) => s + 100 + timeBonus);
    }

    if (checkWin(newSlots)) {
      playSuccessHaptic();
      const perfectBonus = moves < settings.count * 2 ? 500 : 200;
      setScore((s) => s + perfectBonus);
      setPhase('complete');
    }
  };

  const accuracy = moves > 0 ? Math.min(100, Math.round((settings.count / moves) * 100)) : 100;
  const xpEarned = calculateXp(score, accuracy, 0, difficulty);

  React.useEffect(() => {
    if (phase === 'complete') {
      submitGameResult({
        gameId: 'number-sort',
        score,
        accuracy,
        combo: 0,
        timeSpent: settings.timeLimit - timer,
        difficulty,
      });
    }
  }, [phase]);

  const handleOpenChest = () => {
    const reward = openChest();
    setChestOpened(true);
    setChestReward(`+${reward.xp} XP${reward.achievement ? ` • ${reward.achievement.title}` : ''}`);
  };

  const unplacedNumbers = numbers.filter((n) => !Object.values(slots).includes(n.value));
  const slotFontSize = chipSize < 46 ? fonts.sizes.md : fonts.sizes.xl;

  if (phase === 'complete') {
    return (
      <CompletionScreen
        score={score}
        xpEarned={xpEarned}
        accuracy={accuracy}
        maxCombo={0}
        onPlayAgain={() => {
          setPhase('playing');
          setScore(0);
          setChestOpened(false);
          initGame();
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
    <GameLayout scrollable>
      <GameHUD score={score} combo={0} timer={timer} />
      <Text style={[styles.instruction, { fontSize: instructionSize }]}>
        Drag numbers into ascending order (1 → {settings.count})
      </Text>

      <View style={[styles.slotsSection, { width: contentWidth }]}>
        <Text style={styles.sectionLabel}>Slots</Text>
        <View style={[styles.slotsRow, { gap: gridGap }]}>
          {Array.from({ length: settings.count }, (_, i) => (
            <View
              key={i}
              style={[
                styles.slot,
                {
                  width: chipSize,
                  height: chipSize + 8,
                  marginBottom: i < settings.count - slotsPerRow ? gridGap : 0,
                },
              ]}
              onLayout={(e) => {
                e.target.measureInWindow((x, y, w, h) => {
                  slotLayouts.current[i] = { x, y, width: w, height: h };
                });
              }}
            >
              <Text style={styles.slotLabel}>{i + 1}</Text>
              {slots[i] !== undefined && (
                <Text style={[styles.slotNumber, { fontSize: slotFontSize }]}>{slots[i]}</Text>
              )}
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.pool, { width: contentWidth }]}>
        <Text style={styles.sectionLabel}>Numbers — drag to slots</Text>
        <View style={[styles.poolRow, { gap: gridGap }]}>
          {unplacedNumbers.map((item) => (
            <DraggableNumber
              key={item.id}
              item={item}
              chipSize={chipSize}
              onDrop={handleDrop}
              slotLayouts={slotLayouts.current}
            />
          ))}
        </View>
      </View>
    </GameLayout>
  );
}

const styles = StyleSheet.create({
  instruction: {
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  slotsSection: {
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.sm,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  slotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  slot: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.surfaceLight,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotLabel: {
    position: 'absolute',
    top: 2,
    fontSize: 10,
    color: colors.textMuted,
  },
  slotNumber: {
    fontWeight: '700',
    color: colors.secondary,
  },
  pool: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  poolRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  numberChip: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    color: colors.text,
    fontWeight: '800',
  },
});
