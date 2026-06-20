import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../src/store/GameContext';
import { colors, fonts, spacing } from '../../src/constants/theme';
import { GameCard } from '../../src/components/GameCard';
import { GAMES } from '../../src/constants/games';

export default function GamesScreen() {
  const { state, getLevel } = useGame();
  const router = useRouter();
  const { level } = getLevel();

  const getBestScore = (gameId: string) => {
    const games = state.gameHistory.filter((g) => g.gameId === gameId);
    return games.length > 0 ? Math.max(...games.map((g) => g.score)) : 0;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>Train your brain with 5 unique challenges</Text>

        {GAMES.map((game) => {
          const locked = level < game.unlockLevel;
          return (
            <GameCard
              key={game.id}
              name={game.name}
              description={locked ? `Unlocks at Level ${game.unlockLevel}` : game.description}
              icon={game.icon}
              gradient={game.gradient}
              locked={locked}
              bestScore={getBestScore(game.id)}
              onPress={() => router.push(`/game/${game.id}`)}
            />
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  content: { padding: spacing.md },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fonts.sizes.md,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
});
