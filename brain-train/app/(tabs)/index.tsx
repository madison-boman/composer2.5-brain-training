import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../src/store/GameContext';
import { colors, fonts, spacing, borderRadius, getBrainRank } from '../../src/constants/theme';
import { ProgressBar } from '../../src/components/ProgressBar';
import { StatCard } from '../../src/components/StatCard';
import { GameCard } from '../../src/components/GameCard';
import { GAMES, getGameById } from '../../src/constants/games';

export default function HomeScreen() {
  const { state, getLevel } = useGame();
  const router = useRouter();
  const { level, currentXp, xpToNext } = getLevel();
  const rank = getBrainRank(state.totalXp);
  const xpProgress = (currentXp / xpToNext) * 100;

  const recentGames = state.gameHistory.slice(0, 3);
  const recommended = GAMES.slice(0, 3);

  const getBestScore = (gameId: string) => {
    const games = state.gameHistory.filter((g) => g.gameId === gameId);
    return games.length > 0 ? Math.max(...games.map((g) => g.score)) : 0;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={styles.heroContent}>
            <Text style={styles.greeting}>Welcome back, {state.profile.name}! 👋</Text>
            <View style={styles.rankRow}>
              <Text style={styles.rankEmoji}>{state.profile.avatar}</Text>
              <View>
                <Text style={styles.rankTitle}>{rank.title}</Text>
                <Text style={styles.levelText}>Level {level}</Text>
              </View>
            </View>
            <ProgressBar
              progress={xpProgress}
              gradient={[colors.gold, '#FFA500']}
              showLabel
              label={`${currentXp} / ${xpToNext} XP`}
            />
          </View>
        </LinearGradient>

        <View style={styles.streakBanner}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <View style={styles.streakInfo}>
            <Text style={styles.streakCount}>{state.streak} Day Streak</Text>
            <Text style={styles.streakSub}>Longest: {state.longestStreak} days</Text>
          </View>
          <View style={styles.streakXp}>
            <Text style={styles.streakXpText}>+{state.streak * 10} XP bonus</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Total XP" value={state.totalXp} icon="⚡" color={colors.primary} />
          <StatCard label="Games Played" value={state.gamesPlayed} icon="🎮" color={colors.secondary} />
        </View>

        <Text style={styles.sectionTitle}>📋 Daily Challenges</Text>
        {state.dailyChallenges.map((challenge) => {
          const game = getGameById(challenge.gameId);
          return (
            <Pressable
              key={challenge.id}
              style={[styles.challengeCard, challenge.completed && styles.challengeDone]}
              onPress={() => router.push(`/game/${challenge.gameId}`)}
            >
              <Text style={styles.challengeIcon}>{game?.icon ?? '🎯'}</Text>
              <View style={styles.challengeInfo}>
                <Text style={styles.challengeTitle}>{challenge.title}</Text>
                <Text style={styles.challengeDesc}>{challenge.description}</Text>
              </View>
              <View style={styles.challengeReward}>
                {challenge.completed ? (
                  <Text style={styles.challengeDoneText}>✓</Text>
                ) : (
                  <Text style={styles.challengeXp}>+{challenge.xpReward} XP</Text>
                )}
              </View>
            </Pressable>
          );
        })}

        {recentGames.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>📊 Recent Performance</Text>
            {recentGames.map((game, i) => {
              const def = getGameById(game.gameId);
              return (
                <View key={i} style={styles.recentCard}>
                  <Text style={styles.recentIcon}>{def?.icon}</Text>
                  <View style={styles.recentInfo}>
                    <Text style={styles.recentName}>{def?.name}</Text>
                    <Text style={styles.recentMeta}>
                      Score: {game.score} • {game.accuracy}% accuracy
                    </Text>
                  </View>
                  <Text style={styles.recentXp}>+{game.xpEarned}</Text>
                </View>
              );
            })}
          </>
        )}

        <Text style={styles.sectionTitle}>🎯 Recommended Games</Text>
        {recommended.map((game) => (
          <GameCard
            key={game.id}
            name={game.name}
            description={game.description}
            icon={game.icon}
            gradient={game.gradient}
            bestScore={getBestScore(game.id)}
            onPress={() => router.push(`/game/${game.id}`)}
          />
        ))}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  hero: {
    margin: spacing.md,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  heroContent: { gap: spacing.md },
  greeting: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '600',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rankEmoji: { fontSize: 40 },
  rankTitle: {
    color: colors.gold,
    fontSize: fonts.sizes.xl,
    fontWeight: '800',
  },
  levelText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: fonts.sizes.sm,
  },
  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  streakEmoji: { fontSize: 32, marginRight: spacing.md },
  streakInfo: { flex: 1 },
  streakCount: { color: colors.text, fontSize: fonts.sizes.lg, fontWeight: '700' },
  streakSub: { color: colors.textSecondary, fontSize: fonts.sizes.sm },
  streakXp: {
    backgroundColor: colors.warning + '33',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  streakXpText: { color: colors.warning, fontSize: fonts.sizes.xs, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  challengeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  challengeDone: { opacity: 0.6 },
  challengeIcon: { fontSize: 28, marginRight: spacing.md },
  challengeInfo: { flex: 1 },
  challengeTitle: { color: colors.text, fontSize: fonts.sizes.md, fontWeight: '600' },
  challengeDesc: { color: colors.textSecondary, fontSize: fonts.sizes.sm, marginTop: 2 },
  challengeReward: { alignItems: 'flex-end' },
  challengeXp: { color: colors.secondary, fontSize: fonts.sizes.sm, fontWeight: '700' },
  challengeDoneText: { color: colors.success, fontSize: fonts.sizes.xl },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  recentIcon: { fontSize: 24, marginRight: spacing.md },
  recentInfo: { flex: 1 },
  recentName: { color: colors.text, fontSize: fonts.sizes.md, fontWeight: '600' },
  recentMeta: { color: colors.textSecondary, fontSize: fonts.sizes.sm },
  recentXp: { color: colors.primary, fontWeight: '700' },
});
