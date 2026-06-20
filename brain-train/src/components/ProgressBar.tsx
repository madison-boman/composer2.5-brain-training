import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { colors, borderRadius, fonts } from '../constants/theme';

interface ProgressBarProps {
  progress: number;
  height?: number;
  color?: string;
  gradient?: [string, string];
  showLabel?: boolean;
  label?: string;
}

export function ProgressBar({
  progress,
  height = 8,
  color = colors.primary,
  gradient,
  showLabel,
  label,
}: ProgressBarProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(Math.min(100, Math.max(0, progress)), { duration: 600 });
  }, [progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View>
      {showLabel && (
        <View style={styles.labelRow}>
          {label && <Text style={styles.label}>{label}</Text>}
          <Text style={styles.percent}>{Math.round(progress)}%</Text>
        </View>
      )}
      <View style={[styles.track, { height, borderRadius: height / 2 }]}>
        <Animated.View style={[styles.fill, barStyle, { height, borderRadius: height / 2 }]}>
          {gradient ? (
            <LinearGradient
              colors={gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[StyleSheet.absoluteFill, { borderRadius: height / 2 }]}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: color, borderRadius: height / 2 }]} />
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.surfaceLight,
    overflow: 'hidden',
  },
  fill: {
    overflow: 'hidden',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.sm,
  },
  percent: {
    color: colors.text,
    fontSize: fonts.sizes.sm,
    fontWeight: '600',
  },
});
