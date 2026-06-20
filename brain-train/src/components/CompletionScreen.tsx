import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, fonts, spacing } from '../constants/theme';
import { Confetti } from './Confetti';
import { AnimatedChest } from './AnimatedChest';
import { useGameLayout } from '../hooks/useGameLayout';

interface CompletionScreenProps {
  score: number;
  xpEarned: number;
  accuracy: number;
  maxCombo: number;
  onPlayAgain: () => void;
  onExit: () => void;
  showChest?: boolean;
  onOpenChest?: () => void;
  chestOpened?: boolean;
  chestReward?: string;
}

export function CompletionScreen({
  score,
  xpEarned,
  accuracy,
  maxCombo,
  onPlayAgain,
  onExit,
  showChest,
  onOpenChest,
  chestOpened,
  chestReward,
}: CompletionScreenProps) {
  const { isCompact } = useGameLayout();

  return (
    <View style={styles.wrapper}>
      <Confetti active />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, isCompact && styles.containerCompact]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Text style={[styles.title, isCompact && styles.titleCompact]}>🎉 Level Complete!</Text>

        <View style={styles.statsGrid}>
          <View style={[styles.statBox, isCompact && styles.statBoxCompact]}>
            <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{score}</Text>
            <Text style={styles.statLabel}>Score</Text>
          </View>
          <View style={[styles.statBox, isCompact && styles.statBoxCompact]}>
            <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>+{xpEarned}</Text>
            <Text style={styles.statLabel}>XP</Text>
          </View>
          <View style={[styles.statBox, isCompact && styles.statBoxCompact]}>
            <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{accuracy}%</Text>
            <Text style={styles.statLabel}>Accuracy</Text>
          </View>
          <View style={[styles.statBox, isCompact && styles.statBoxCompact]}>
            <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>{maxCombo}x</Text>
            <Text style={styles.statLabel}>Max Combo</Text>
          </View>
        </View>

        {showChest && onOpenChest && (
          <AnimatedChest onOpen={onOpenChest} opened={!!chestOpened} reward={chestReward} />
        )}

        <View style={styles.buttons}>
          <Pressable onPress={onPlayAgain}>
            <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.btn}>
              <Text style={styles.btnText}>Play Again</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={onExit} style={styles.btnOutline}>
            <Text style={styles.btnOutlineText}>Back to Games</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  containerCompact: {
    padding: spacing.md,
  },
  title: {
    fontSize: fonts.sizes.xxl,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: fonts.sizes.xl,
    marginBottom: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
    marginBottom: spacing.xl,
    width: '100%',
  },
  statBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    width: '44%',
    minWidth: 120,
  },
  statBoxCompact: {
    width: '42%',
    minWidth: 100,
    padding: spacing.sm,
  },
  statValue: {
    fontSize: fonts.sizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  statValueCompact: {
    fontSize: fonts.sizes.lg,
  },
  statLabel: {
    fontSize: fonts.sizes.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },
  buttons: {
    width: '100%',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  btn: {
    paddingVertical: 16,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  btnText: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
  },
  btnOutline: {
    paddingVertical: 16,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.surfaceLight,
  },
  btnOutlineText: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.md,
    fontWeight: '600',
  },
});
