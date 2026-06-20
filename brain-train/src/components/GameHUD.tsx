import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import { formatTime } from '../utils/scoring';

interface GameHUDProps {
  score: number;
  combo: number;
  timer?: number;
  level?: number;
}

export function GameHUD({ score, combo, timer, level }: GameHUDProps) {
  return (
    <View style={styles.container}>
      <View style={styles.stat}>
        <Text style={styles.label}>Score</Text>
        <Text style={styles.value}>{score}</Text>
      </View>
      {combo > 1 && (
        <View style={[styles.stat, styles.combo]}>
          <Text style={styles.comboLabel}>COMBO</Text>
          <Text style={styles.comboValue}>{combo}x</Text>
        </View>
      )}
      {timer !== undefined && (
        <View style={styles.stat}>
          <Text style={styles.label}>Time</Text>
          <Text style={styles.value}>{formatTime(timer)}</Text>
        </View>
      )}
      {level !== undefined && (
        <View style={styles.stat}>
          <Text style={styles.label}>Level</Text>
          <Text style={styles.value}>{level}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  stat: {
    alignItems: 'center',
  },
  label: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  value: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
  },
  combo: {
    backgroundColor: colors.accent + '33',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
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
});
