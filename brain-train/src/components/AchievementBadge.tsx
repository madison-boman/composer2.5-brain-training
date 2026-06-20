import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius, fonts, spacing } from '../constants/theme';
import { Achievement } from '../types';

const RARITY_COLORS = {
  common: colors.textSecondary,
  rare: '#6C5CE7',
  epic: '#FD79A8',
  legendary: colors.gold,
};

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md' | 'lg';
}

export function AchievementBadge({ achievement, size = 'md' }: AchievementBadgeProps) {
  const iconSize = size === 'lg' ? 40 : size === 'md' ? 28 : 20;
  const rarityColor = RARITY_COLORS[achievement.rarity];

  return (
    <View style={[styles.badge, !achievement.unlocked && styles.locked, { borderColor: rarityColor }]}>
      <Text style={{ fontSize: iconSize, opacity: achievement.unlocked ? 1 : 0.3 }}>
        {achievement.icon}
      </Text>
      {size !== 'sm' && (
        <Text style={[styles.title, !achievement.unlocked && styles.lockedText]} numberOfLines={1}>
          {achievement.title}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    minWidth: 80,
  },
  locked: {
    opacity: 0.5,
  },
  title: {
    color: colors.text,
    fontSize: fonts.sizes.xs,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  lockedText: {
    color: colors.textMuted,
  },
});
