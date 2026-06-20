import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withRepeat,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, fonts } from '../constants/theme';

interface AnimatedChestProps {
  onOpen: () => void;
  opened: boolean;
  reward?: string;
}

export function AnimatedChest({ onOpen, opened, reward }: AnimatedChestProps) {
  const scale = useSharedValue(1);
  const lidRotation = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    glow.value = withRepeat(withTiming(1, { duration: 1500 }), -1, true);
  }, []);

  useEffect(() => {
    if (opened) {
      lidRotation.value = withSpring(-60);
      scale.value = withSequence(withSpring(1.2), withSpring(1));
    }
  }, [opened]);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const lidStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${lidRotation.value}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + glow.value * 0.4,
  }));

  return (
    <Pressable onPress={!opened ? onOpen : undefined} disabled={opened}>
      <Animated.View style={[styles.container, chestStyle]}>
        <Animated.View style={[styles.glow, glowStyle]} />
        <Animated.View style={[styles.lid, lidStyle]}>
          <Text style={styles.lidEmoji}>📦</Text>
        </Animated.View>
        <View style={styles.body}>
          <Text style={styles.bodyEmoji}>{opened ? '✨' : '🎁'}</Text>
        </View>
        {opened && reward && (
          <Animated.Text style={styles.reward}>{reward}</Animated.Text>
        )}
        {!opened && <Text style={styles.tapHint}>Tap to open!</Text>}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  glow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.gold,
  },
  lid: {
    zIndex: 2,
  },
  lidEmoji: {
    fontSize: 48,
  },
  body: {
    marginTop: -10,
  },
  bodyEmoji: {
    fontSize: 56,
  },
  reward: {
    marginTop: 12,
    fontSize: fonts.sizes.lg,
    color: colors.gold,
    fontWeight: '700',
  },
  tapHint: {
    marginTop: 8,
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
  },
});
