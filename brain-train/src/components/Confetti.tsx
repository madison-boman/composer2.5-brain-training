import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');
const COLORS = ['#6C5CE7', '#00CEC9', '#FD79A8', '#FDCB6E', '#E17055', '#00B894', '#FFD700'];

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  size: number;
}

function ConfettiParticle({ piece, onDone }: { piece: ConfettiPiece; onDone?: () => void }) {
  const translateY = useSharedValue(-20);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      piece.delay,
      withTiming(height + 50, { duration: 2500 + Math.random() * 1000, easing: Easing.out(Easing.quad) })
    );
    translateX.value = withDelay(
      piece.delay,
      withTiming((Math.random() - 0.5) * 200, { duration: 2500 })
    );
    rotate.value = withDelay(piece.delay, withTiming(360 * (Math.random() > 0.5 ? 1 : -1), { duration: 2500 }));
    opacity.value = withDelay(piece.delay + 2000, withTiming(0, { duration: 500 }, () => {
      if (onDone) runOnJS(onDone)();
    }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: piece.x + translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        style,
        { backgroundColor: piece.color, width: piece.size, height: piece.size * 0.6 },
      ]}
    />
  );
}

export function Confetti({ active }: { active: boolean }) {
  if (!active) return null;

  const pieces: ConfettiPiece[] = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * width,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    delay: Math.random() * 500,
    size: 6 + Math.random() * 8,
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      {pieces.map((p) => (
        <ConfettiParticle key={p.id} piece={p} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
  particle: {
    position: 'absolute',
    top: 0,
    borderRadius: 2,
  },
});
