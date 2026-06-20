import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import { colors, borderRadius, fonts, spacing } from '../constants/theme';

interface GameCardProps {
  name: string;
  description: string;
  icon: string;
  gradient: [string, string];
  locked?: boolean;
  bestScore?: number;
  onPress: () => void;
}

export function GameCard({ name, description, icon, gradient, locked, bestScore, onPress }: GameCardProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPressIn={() => { scale.value = withSpring(0.96); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      onPress={locked ? undefined : onPress}
      disabled={locked}
    >
      <Animated.View style={[styles.card, animStyle, locked && styles.locked]}>
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradient}>
          <View style={styles.content}>
            <Text style={styles.icon}>{locked ? '🔒' : icon}</Text>
            <View style={styles.textCol}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.desc} numberOfLines={2}>{description}</Text>
              {bestScore !== undefined && bestScore > 0 && (
                <Text style={styles.best}>Best: {bestScore}</Text>
              )}
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  locked: {
    opacity: 0.5,
  },
  gradient: {
    padding: spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 36,
    marginRight: spacing.md,
  },
  textCol: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
  },
  desc: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: fonts.sizes.sm,
    marginTop: 4,
  },
  best: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: fonts.sizes.xs,
    marginTop: 6,
    fontWeight: '600',
  },
});
