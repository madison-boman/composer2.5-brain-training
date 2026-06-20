import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, borderRadius, fonts, spacing } from '../constants/theme';
import { Difficulty } from '../types';
import { DIFFICULTY_CONFIG } from '../constants/games';

interface DifficultyPickerProps {
  selected: Difficulty;
  unlocked: Difficulty[];
  onSelect: (d: Difficulty) => void;
}

const ALL: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export function DifficultyPicker({ selected, unlocked, onSelect }: DifficultyPickerProps) {
  return (
    <View style={styles.container}>
      {ALL.map((d) => {
        const locked = !unlocked.includes(d);
        const config = DIFFICULTY_CONFIG[d];
        const isSelected = selected === d;
        return (
          <Pressable
            key={d}
            onPress={() => !locked && onSelect(d)}
            style={[
              styles.chip,
              isSelected && { backgroundColor: config.color, borderColor: config.color },
              locked && styles.locked,
            ]}
            disabled={locked}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextActive, locked && styles.lockedText]}>
              {locked ? '🔒' : ''} {config.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: spacing.md,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.surfaceLight,
    backgroundColor: colors.surface,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.sm,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.text,
  },
  locked: {
    opacity: 0.4,
  },
  lockedText: {
    color: colors.textMuted,
  },
});
