import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, fonts, spacing } from '../constants/theme';
import { Confetti } from './Confetti';
import { AnimatedChest } from './AnimatedChest';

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
  return (
    <View style={styles.container}>
      <Confetti active />
      <Text style={styles.title}>🎉 Level Complete!</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{score}</Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>+{xpEarned}</Text>
          <Text style={styles.statLabel}>XP</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{accuracy}%</Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{maxCombo}x</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: fonts.sizes.xxl,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  statBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    minWidth: 100,
  },
  statValue: {
    fontSize: fonts.sizes.xl,
    fontWeight: '700',
    color: colors.text,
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
