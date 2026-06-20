import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import { formatTime } from '../utils/scoring';
import { useGameLayout } from '../hooks/useGameLayout';

interface GameHUDProps {
  score: number;
  combo: number;
  timer?: number;
  level?: number;
}

export function GameHUD({ score, combo, timer, level }: GameHUDProps) {
  const { isCompact } = useGameLayout();

  return (
    <View style={[styles.container, isCompact && styles.containerCompact]}>
      <View style={styles.stat}>
        <Text style={[styles.label, isCompact && styles.labelCompact]}>Score</Text>
        <Text style={[styles.value, isCompact && styles.valueCompact]}>{score}</Text>
      </View>
      {combo > 1 && (
        <View style={[styles.stat, styles.combo, isCompact && styles.comboCompact]}>
          <Text style={[styles.comboLabel, isCompact && styles.labelCompact]}>COMBO</Text>
          <Text style={[styles.comboValue, isCompact && styles.comboValueCompact]}>{combo}x</Text>
        </View>
      )}
      {timer !== undefined && (
        <View style={styles.stat}>
          <Text style={[styles.label, isCompact && styles.labelCompact]}>Time</Text>
          <Text style={[styles.value, isCompact && styles.valueCompact]}>{formatTime(timer)}</Text>
        </View>
      )}
      {level !== undefined && (
        <View style={styles.stat}>
          <Text style={[styles.label, isCompact && styles.labelCompact]}>Level</Text>
          <Text style={[styles.value, isCompact && styles.valueCompact]}>{level}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: spacing.sm,
    minHeight: 56,
  },
  containerCompact: {
    minHeight: 48,
    paddingVertical: spacing.xs,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  labelCompact: {
    fontSize: 10,
  },
  value: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
  },
  valueCompact: {
    fontSize: fonts.sizes.md,
  },
  combo: {
    backgroundColor: colors.accent + '33',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    flex: 0,
    minWidth: 64,
  },
  comboCompact: {
    minWidth: 56,
    paddingHorizontal: 8,
  },
  comboLabel: {
    color: colors.accent,
    fontSize: fonts.sizes.xs,
    fontWeight: '800',
  },
  comboValue: {
    color: colors.accent,
    fontSize: fonts.sizes.xl,
    fontWeight: '800',
  },
  comboValueCompact: {
    fontSize: fonts.sizes.lg,
  },
});
