import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../src/store/GameContext';
import { colors, fonts, spacing, borderRadius } from '../../src/constants/theme';
import { AchievementBadge } from '../../src/components/AchievementBadge';
import { Achievement } from '../../src/types';

const RARITY_COLORS = {
  common: colors.textSecondary,
  rare: '#6C5CE7',
  epic: '#FD79A8',
  legendary: colors.gold,
};

function DraggableAchievement({
  achievement,
  index,
  onReorder,
  total,
}: {
  achievement: Achievement;
  index: number;
  onReorder: (from: number, to: number) => void;
  total: number;
}) {
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const itemHeight = 80;

  const gesture = Gesture.Pan()
    .activateAfterLongPress(300)
    .onStart(() => {
      isDragging.value = true;
    })
    .onUpdate((e) => {
      translateY.value = e.translationY;
    })
    .onEnd((e) => {
      isDragging.value = false;
      const moveSteps = Math.round(e.translationY / itemHeight);
      const newIndex = Math.max(0, Math.min(total - 1, index + moveSteps));
      if (newIndex !== index) {
        runOnJS(onReorder)(index, newIndex);
      }
      translateY.value = withSpring(0);
    });

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    zIndex: isDragging.value ? 100 : 1,
    opacity: isDragging.value ? 0.9 : 1,
    elevation: isDragging.value ? 5 : 0,
  }));

  const rarityColor = RARITY_COLORS[achievement.rarity];

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.achievementRow, animStyle, { borderLeftColor: rarityColor }]}>
        <Text style={styles.dragHandle}>⠿</Text>
        <AchievementBadge achievement={achievement} size="md" />
        <View style={styles.achievementInfo}>
          <Text style={[styles.achievementTitle, !achievement.unlocked && styles.lockedText]}>
            {achievement.title}
          </Text>
          <Text style={styles.achievementDesc}>{achievement.description}</Text>
          <Text style={[styles.rarity, { color: rarityColor }]}>
            {achievement.rarity.toUpperCase()} • +{achievement.xpReward} XP
          </Text>
        </View>
        {achievement.unlocked && <Text style={styles.checkmark}>✓</Text>}
      </Animated.View>
    </GestureDetector>
  );
}

export default function AchievementsScreen() {
  const { state, reorderAchievements } = useGame();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [organizeMode, setOrganizeMode] = useState(false);

  const orderedAchievements = state.achievementOrder
    .map((id) => state.achievements.find((a) => a.id === id)!)
    .filter(Boolean);

  const filtered = orderedAchievements.filter((a) => {
    if (filter === 'unlocked') return a.unlocked;
    if (filter === 'locked') return !a.unlocked;
    return true;
  });

  const unlockedCount = state.achievements.filter((a) => a.unlocked).length;

  const handleReorder = (from: number, to: number) => {
    const newOrder = [...state.achievementOrder];
    const visibleIds = filtered.map((a) => a.id);
    const fromId = visibleIds[from];
    const toId = visibleIds[to];
    const fromGlobal = newOrder.indexOf(fromId);
    const toGlobal = newOrder.indexOf(toId);
    newOrder.splice(fromGlobal, 1);
    newOrder.splice(toGlobal, 0, fromId);
    reorderAchievements(newOrder);
  };

  const earnedTrophies = state.trophies.filter((t) => t.earned);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerCount}>
            {unlockedCount}/{state.achievements.length}
          </Text>
          <Text style={styles.headerLabel}>Achievements Unlocked</Text>
        </View>

        <View style={styles.filterRow}>
          {(['all', 'unlocked', 'locked'] as const).map((f) => (
            <Pressable
              key={f}
              style={[styles.filterChip, filter === f && styles.filterActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </Pressable>
          ))}
          <Pressable
            style={[styles.filterChip, organizeMode && styles.filterActive]}
            onPress={() => setOrganizeMode(!organizeMode)}
          >
            <Text style={[styles.filterText, organizeMode && styles.filterTextActive]}>
              {organizeMode ? '✓ Organize' : '↕ Organize'}
            </Text>
          </Pressable>
        </View>

        {organizeMode && (
          <Text style={styles.organizeHint}>Long press and drag to reorder your showcase</Text>
        )}

        {filtered.map((achievement, index) =>
          organizeMode && achievement.unlocked ? (
            <DraggableAchievement
              key={achievement.id}
              achievement={achievement}
              index={index}
              onReorder={handleReorder}
              total={filtered.length}
            />
          ) : (
            <View key={achievement.id} style={[styles.achievementRow, { borderLeftColor: RARITY_COLORS[achievement.rarity] }]}>
              <AchievementBadge achievement={achievement} size="md" />
              <View style={styles.achievementInfo}>
                <Text style={[styles.achievementTitle, !achievement.unlocked && styles.lockedText]}>
                  {achievement.title}
                </Text>
                <Text style={styles.achievementDesc}>{achievement.description}</Text>
                <Text style={[styles.rarity, { color: RARITY_COLORS[achievement.rarity] }]}>
                  {achievement.rarity.toUpperCase()} • +{achievement.xpReward} XP
                </Text>
              </View>
              {achievement.unlocked && <Text style={styles.checkmark}>✓</Text>}
            </View>
          )
        )}

        <Text style={styles.sectionTitle}>🏆 Trophies</Text>
        <View style={styles.trophyGrid}>
          {state.trophies.map((trophy) => (
            <View key={trophy.id} style={[styles.trophyCard, !trophy.earned && styles.trophyLocked]}>
              <Text style={styles.trophyIcon}>{trophy.icon}</Text>
              <Text style={styles.trophyName}>{trophy.name}</Text>
              <Text style={[styles.trophyTier, { color: colors[trophy.tier] ?? colors.textMuted }]}>
                {trophy.tier.toUpperCase()}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.md },
  header: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerCount: { color: colors.gold, fontSize: fonts.sizes.hero, fontWeight: '800' },
  headerLabel: { color: colors.textSecondary, fontSize: fonts.sizes.md },
  filterRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceLight,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: fonts.sizes.sm, fontWeight: '600' },
  filterTextActive: { color: colors.text },
  organizeHint: {
    color: colors.textMuted,
    fontSize: fonts.sizes.sm,
    textAlign: 'center',
    marginBottom: spacing.md,
    fontStyle: 'italic',
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 3,
    gap: spacing.sm,
  },
  dragHandle: { color: colors.textMuted, fontSize: 18 },
  achievementInfo: { flex: 1 },
  achievementTitle: { color: colors.text, fontSize: fonts.sizes.md, fontWeight: '700' },
  achievementDesc: { color: colors.textSecondary, fontSize: fonts.sizes.sm, marginTop: 2 },
  rarity: { fontSize: fonts.sizes.xs, fontWeight: '600', marginTop: 4 },
  lockedText: { color: colors.textMuted },
  checkmark: { color: colors.success, fontSize: fonts.sizes.xl, fontWeight: '700' },
  sectionTitle: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  trophyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  trophyCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    width: '30%',
    alignItems: 'center',
  },
  trophyLocked: { opacity: 0.35 },
  trophyIcon: { fontSize: 28 },
  trophyName: { color: colors.text, fontSize: fonts.sizes.xs, fontWeight: '600', textAlign: 'center', marginTop: 4 },
  trophyTier: { fontSize: 9, fontWeight: '800', marginTop: 2 },
});
