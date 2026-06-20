import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getGameById } from '../../src/constants/games';
import { useGame } from '../../src/store/GameContext';
import { colors, fonts, spacing } from '../../src/constants/theme';
import { Difficulty, GameId } from '../../src/types';
import { DifficultyPicker } from '../../src/components/DifficultyPicker';
import { LightSequenceGame } from '../../src/games/LightSequence';
import { ShadowMatcherGame } from '../../src/games/ShadowMatcher';
import { PeekABooGame } from '../../src/games/PeekABoo';
import { NumberSortGame } from '../../src/games/NumberSort';
import { SpeedTapGame } from '../../src/games/SpeedTap';

const GAME_COMPONENTS: Record<GameId, React.ComponentType<{ difficulty: Difficulty; onExit: () => void }>> = {
  'light-sequence': LightSequenceGame,
  'shadow-matcher': ShadowMatcherGame,
  'peek-a-boo': PeekABooGame,
  'number-sort': NumberSortGame,
  'speed-tap': SpeedTapGame,
};

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, getLevel } = useGame();
  const game = getGameById(id ?? '');
  const { level } = getLevel();

  const [started, setStarted] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const { width } = useWindowDimensions();
  const isCompact = width < 380;

  if (!game) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Game not found</Text>
      </View>
    );
  }

  const locked = level < game.unlockLevel;
  const unlocked = state.unlockedDifficulties[game.id as GameId] ?? ['easy'];

  const GameComponent = GAME_COMPONENTS[game.id as GameId];

  if (started && GameComponent) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Stack.Screen options={{ title: game.name }} />
        <GameComponent difficulty={difficulty} onExit={() => router.back()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: game.name }} />
      <ScrollView
        contentContainerStyle={[styles.preGame, isCompact && styles.preGameCompact]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Text style={[styles.gameIcon, isCompact && styles.gameIconCompact]}>{game.icon}</Text>
        <Text style={[styles.gameName, isCompact && styles.gameNameCompact]}>{game.name}</Text>
        <Text style={styles.gameDesc}>{game.description}</Text>

        {locked ? (
          <View style={styles.lockedBox}>
            <Text style={styles.lockedText}>🔒 Unlocks at Level {game.unlockLevel}</Text>
            <Text style={styles.lockedSub}>You are currently Level {level}</Text>
          </View>
        ) : (
          <>
            <Text style={styles.diffLabel}>Select Difficulty</Text>
            <DifficultyPicker
              selected={difficulty}
              unlocked={unlocked}
              onSelect={setDifficulty}
            />

            <Pressable style={[styles.startBtn, { backgroundColor: game.color }]} onPress={() => setStarted(true)}>
              <Text style={styles.startText}>Start Game</Text>
            </Pressable>
          </>
        )}

        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  preGame: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  preGameCompact: {
    padding: spacing.md,
  },
  gameIcon: { fontSize: 72, marginBottom: spacing.md },
  gameIconCompact: { fontSize: 56 },
  gameName: { color: colors.text, fontSize: fonts.sizes.xxl, fontWeight: '800', marginBottom: spacing.sm, textAlign: 'center' },
  gameNameCompact: { fontSize: fonts.sizes.xl },
  gameDesc: { color: colors.textSecondary, fontSize: fonts.sizes.md, textAlign: 'center', marginBottom: spacing.xl, paddingHorizontal: spacing.sm },
  diffLabel: { color: colors.text, fontSize: fonts.sizes.md, fontWeight: '600', marginBottom: spacing.sm },
  startBtn: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: spacing.lg,
    minWidth: 200,
    alignItems: 'center',
  },
  startText: { color: colors.text, fontSize: fonts.sizes.lg, fontWeight: '800' },
  backBtn: { marginTop: spacing.xl },
  backText: { color: colors.textSecondary, fontSize: fonts.sizes.md },
  lockedBox: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.xl,
    alignItems: 'center',
  },
  lockedText: { color: colors.text, fontSize: fonts.sizes.lg, fontWeight: '700' },
  lockedSub: { color: colors.textSecondary, fontSize: fonts.sizes.sm, marginTop: spacing.sm },
  error: { color: colors.error, fontSize: fonts.sizes.lg, textAlign: 'center', marginTop: 100 },
});
