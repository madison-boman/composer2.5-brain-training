import React, { useState, useCallback, useRef } from 'react';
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
import { playSound, playSuccessHaptic, playErrorHaptic } from '../utils/sounds';
import { calculateXp, getComboMultiplier } from '../utils/scoring';

const SHAPES = ['●', '▲', '★', '■', '◆', '⬟'];
const SHAPE_COLORS = ['#E17055', '#6C5CE7', '#FDCB6E', '#00CEC9', '#FD79A8', '#00B894'];

const DIFF_SETTINGS: Record<Difficulty, { shapeCount: number; timeLimit: number }> = {
  easy: { shapeCount: 3, timeLimit: 60 },
  medium: { shapeCount: 4, timeLimit: 45 },
  hard: { shapeCount: 5, timeLimit: 35 },
  expert: { shapeCount: 6, timeLimit: 25 },
};

interface ShapeItem {
  id: string;
  shapeIndex: number;
  matched: boolean;
}

interface Props {
  difficulty: Difficulty;
  onExit: () => void;
}

function DraggableShape({
  item,
  slotHeight,
  shapeFontSize,
  onDrop,
  dropZones,
}: {
  item: ShapeItem;
  slotHeight: number;
  shapeFontSize: number;
  onDrop: (id: string, zoneIndex: number) => void;
  dropZones: { x: number; y: number; width: number; height: number; index: number }[];
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const zIndex = useSharedValue(1);

  const gesture = Gesture.Pan()
    .onStart(() => {
      zIndex.value = 100;
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = startX.value + e.translationX;
      translateY.value = startY.value + e.translationY;
    })
    .onEnd((e) => {
      zIndex.value = 1;
      const absX = e.absoluteX;
      const absY = e.absoluteY;
      let matched = false;
      for (const zone of dropZones) {
        if (
          absX >= zone.x &&
          absX <= zone.x + zone.width &&
          absY >= zone.y &&
          absY <= zone.y + zone.height
        ) {
          runOnJS(onDrop)(item.id, zone.index);
          matched = true;
          break;
        }
      }
      if (!matched) {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    zIndex: zIndex.value,
  }));

  if (item.matched) return null;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.draggableShape, { height: slotHeight }, animStyle]}>
        <Text style={[styles.shapeText, { fontSize: shapeFontSize, color: SHAPE_COLORS[item.shapeIndex] }]}>
          {SHAPES[item.shapeIndex]}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
}

export function ShadowMatcherGame({ difficulty, onExit }: Props) {
  const { submitGameResult, openChest } = useGame();
  const { shapeSlotHeight, instructionSize, isCompact, contentWidth } = useGameLayout();
  const settings = DIFF_SETTINGS[difficulty];
  const shapeFontSize = isCompact ? 22 : 28;

  const [level, setLevel] = useState(1);
  const [shapes, setShapes] = useState<ShapeItem[]>([]);
  const [shadowOrder, setShadowOrder] = useState<number[]>([]);
  const [matchedSlots, setMatchedSlots] = useState<Record<number, number>>({});
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timer, setTimer] = useState(settings.timeLimit);
  const [phase, setPhase] = useState<'playing' | 'complete'>('playing');
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [chestOpened, setChestOpened] = useState(false);
  const [chestReward, setChestReward] = useState('');
  const dropZoneRefs = useRef<{ x: number; y: number; width: number; height: number; index: number }[]>([]);
  const zoneLayouts = useRef<Record<number, { x: number; y: number; width: number; height: number }>>({});

  const initLevel = useCallback(() => {
    const count = Math.min(settings.shapeCount + level - 1, 6);
    const indices = Array.from({ length: count }, (_, i) => i);
    const shuffled = [...indices].sort(() => Math.random() - 0.5);
    setShadowOrder(shuffled);
    const jumbled = [...indices].sort(() => Math.random() - 0.5);
    setShapes(
      jumbled.map((si, i) => ({
        id: `shape-${i}`,
        shapeIndex: si,
        matched: false,
      }))
    );
    setMatchedSlots({});
    setTimer(Math.max(15, settings.timeLimit - (level - 1) * 5));
  }, [level, settings]);

  React.useEffect(() => {
    initLevel();
  }, [level]);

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
  }, [phase, level]);

  const handleDrop = (shapeId: string, zoneIndex: number) => {
    const shape = shapes.find((s) => s.id === shapeId);
    if (!shape || matchedSlots[zoneIndex] !== undefined) return;

    setTotalAttempts((t) => t + 1);
    const expectedShape = shadowOrder[zoneIndex];

    if (shape.shapeIndex === expectedShape) {
      playSound('correct');
      setCorrectCount((c) => c + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo((m) => Math.max(m, newCombo));
      const points = Math.floor(100 * getComboMultiplier(newCombo));
      setScore((s) => s + points);
      setShapes((prev) => prev.map((s) => (s.id === shapeId ? { ...s, matched: true } : s)));
      setMatchedSlots((prev) => ({ ...prev, [zoneIndex]: shape.shapeIndex }));

      const allMatched = Object.keys({ ...matchedSlots, [zoneIndex]: shape.shapeIndex }).length === shadowOrder.length;
      if (allMatched) {
        playSuccessHaptic();
        if (level >= 3) {
          setPhase('complete');
        } else {
          setLevel((l) => l + 1);
        }
      }
    } else {
      playErrorHaptic();
      playSound('wrong');
      setCombo(0);
    }
  };

  const onZoneLayout = (index: number, x: number, y: number, w: number, h: number) => {
    zoneLayouts.current[index] = { x, y, width: w, height: h };
    dropZoneRefs.current = Object.entries(zoneLayouts.current).map(([idx, layout]) => ({
      ...layout,
      index: Number(idx),
    }));
  };

  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
  const xpEarned = calculateXp(score, accuracy, maxCombo, difficulty);

  React.useEffect(() => {
    if (phase === 'complete') {
      submitGameResult({
        gameId: 'shadow-matcher',
        score,
        accuracy,
        combo: maxCombo,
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

  if (phase === 'complete') {
    return (
      <CompletionScreen
        score={score}
        xpEarned={xpEarned}
        accuracy={accuracy}
        maxCombo={maxCombo}
        onPlayAgain={() => {
          setPhase('playing');
          setScore(0);
          setCombo(0);
          setMaxCombo(0);
          setLevel(1);
          setCorrectCount(0);
          setTotalAttempts(0);
          setChestOpened(false);
          initLevel();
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
    <GameLayout scrollable>
      <GameHUD score={score} combo={combo} timer={timer} level={level} />
      <Text style={[styles.instruction, { fontSize: instructionSize }]}>
        Drag shapes onto matching shadows below
      </Text>

      <View style={[styles.shadowsPanel, { width: contentWidth }]}>
        <Text style={styles.panelTitle}>Shadows — drop targets</Text>
        {shadowOrder.map((si, i) => (
          <View
            key={`shadow-${i}`}
            style={[styles.shadowSlot, { height: shapeSlotHeight }]}
            onLayout={(e) => {
              e.target.measureInWindow((x, y, w, h) => onZoneLayout(i, x, y, w, h));
            }}
          >
            {matchedSlots[i] !== undefined ? (
              <Text style={[styles.shapeText, { fontSize: shapeFontSize, color: SHAPE_COLORS[matchedSlots[i]] }]}>
                {SHAPES[matchedSlots[i]]}
              </Text>
            ) : (
              <Text style={[styles.shadowShape, { fontSize: shapeFontSize }]}>{SHAPES[si]}</Text>
            )}
          </View>
        ))}
      </View>

      <View style={[styles.shapesPanel, { width: contentWidth }]}>
        <Text style={styles.panelTitle}>Shapes — drag to match</Text>
        <View style={styles.shapesWrap}>
          {shapes.map((item) => (
            <View key={item.id} style={[styles.shapeWrapper, { width: (contentWidth - spacing.md * 2) / 2 - 4 }]}>
              <DraggableShape
                item={item}
                slotHeight={shapeSlotHeight}
                shapeFontSize={shapeFontSize}
                onDrop={handleDrop}
                dropZones={dropZoneRefs.current}
              />
            </View>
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
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  shadowsPanel: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  shapesPanel: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.lg,
  },
  panelTitle: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.sm,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  shadowSlot: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.surfaceLight,
    borderStyle: 'dashed',
  },
  shadowShape: {
    color: 'rgba(255,255,255,0.15)',
  },
  shapesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  shapeWrapper: {
    minHeight: 52,
  },
  draggableShape: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: colors.card,
  },
  shapeText: {},
});
