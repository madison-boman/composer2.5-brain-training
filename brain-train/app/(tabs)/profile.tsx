import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../src/store/GameContext';
import { colors, fonts, spacing, borderRadius, getBrainRank, brainRanks } from '../../src/constants/theme';
import { ProgressBar } from '../../src/components/ProgressBar';
import { AnimatedChest } from '../../src/components/AnimatedChest';

const AVATARS = ['🧠', '🦉', '🦁', '🐬', '🦊', '🐯', '🚀', '⭐', '🔥', '💎'];

export default function ProfileScreen() {
  const { state, getLevel, updateProfile, openChest } = useGame();
  const { level, currentXp, xpToNext } = getLevel();
  const rank = getBrainRank(state.totalXp);
  const xpProgress = (currentXp / xpToNext) * 100;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.profile.name);
  const [selectedAvatar, setSelectedAvatar] = useState(state.profile.avatar);
  const [chestOpened, setChestOpened] = useState(false);
  const [chestReward, setChestReward] = useState('');

  const handleSave = () => {
    updateProfile(name, selectedAvatar);
    setEditing(false);
  };

  const handleOpenChest = () => {
    const reward = openChest();
    setChestOpened(true);
    setChestReward(`+${reward.xp} XP${reward.achievement ? `\n🏅 ${reward.achievement.title}` : ''}`);
  };

  const nextRank = brainRanks.find((r) => r.minXp > state.totalXp);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[rank.color + '44', colors.surface]} style={styles.profileCard}>
          <Text style={styles.avatar}>{state.profile.avatar}</Text>
          <Text style={styles.name}>{state.profile.name}</Text>
          <Text style={[styles.rank, { color: rank.color }]}>{rank.title}</Text>
          <Text style={styles.level}>Level {level}</Text>

          <View style={styles.xpSection}>
            <ProgressBar
              progress={xpProgress}
              gradient={[rank.color, colors.primary]}
              showLabel
              label={`${currentXp} / ${xpToNext} XP to Level ${level + 1}`}
            />
          </View>

          {nextRank && (
            <Text style={styles.nextRank}>
              Next rank: {nextRank.title} ({nextRank.minXp - state.totalXp} XP away)
            </Text>
          )}
        </LinearGradient>

        <Pressable style={styles.editBtn} onPress={() => setEditing(!editing)}>
          <Text style={styles.editBtnText}>{editing ? 'Cancel' : '✏️ Edit Profile'}</Text>
        </Pressable>

        {editing && (
          <View style={styles.editSection}>
            <Text style={styles.editLabel}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholderTextColor={colors.textMuted}
              placeholder="Your name"
            />
            <Text style={styles.editLabel}>Avatar</Text>
            <View style={styles.avatarGrid}>
              {AVATARS.map((a) => (
                <Pressable
                  key={a}
                  style={[styles.avatarOption, selectedAvatar === a && styles.avatarSelected]}
                  onPress={() => setSelectedAvatar(a)}
                >
                  <Text style={styles.avatarOptionText}>{a}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={handleSave}>
              <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>📦 Daily Reward Chest</Text>
        <View style={styles.chestSection}>
          <AnimatedChest
            onOpen={handleOpenChest}
            opened={chestOpened}
            reward={chestReward}
          />
          <Text style={styles.chestCount}>{state.chestsOpened} chests opened total</Text>
        </View>

        <Text style={styles.sectionTitle}>📊 Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.totalXp.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total XP</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.gamesPlayed}</Text>
            <Text style={styles.statLabel}>Games Played</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.streak}🔥</Text>
            <Text style={styles.statLabel}>Current Streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.longestStreak}</Text>
            <Text style={styles.statLabel}>Best Streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.totalScore.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Score</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {state.trophies.filter((t) => t.earned).length}/{state.trophies.length}
            </Text>
            <Text style={styles.statLabel}>Trophies</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>🎖️ Brain Rank Titles</Text>
        {brainRanks.map((r) => {
          const earned = state.totalXp >= r.minXp;
          return (
            <View key={r.level} style={[styles.rankItem, earned && styles.rankEarned]}>
              <Text style={styles.rankItemEmoji}>{earned ? '✅' : '🔒'}</Text>
              <View style={styles.rankItemInfo}>
                <Text style={[styles.rankItemTitle, { color: earned ? r.color : colors.textMuted }]}>
                  {r.title}
                </Text>
                <Text style={styles.rankItemXp}>{r.minXp.toLocaleString()} XP</Text>
              </View>
            </View>
          );
        })}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.md },
  profileCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: { fontSize: 64, marginBottom: spacing.sm },
  name: { color: colors.text, fontSize: fonts.sizes.xxl, fontWeight: '800' },
  rank: { fontSize: fonts.sizes.lg, fontWeight: '700', marginTop: 4 },
  level: { color: colors.textSecondary, fontSize: fonts.sizes.md, marginTop: 2 },
  xpSection: { width: '100%', marginTop: spacing.lg },
  nextRank: { color: colors.textMuted, fontSize: fonts.sizes.sm, marginTop: spacing.sm },
  editBtn: {
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  editBtnText: { color: colors.primary, fontSize: fonts.sizes.md, fontWeight: '600' },
  editSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  editLabel: { color: colors.textSecondary, fontSize: fonts.sizes.sm, marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    color: colors.text,
    fontSize: fonts.sizes.md,
    marginBottom: spacing.md,
  },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  avatarOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarSelected: { borderColor: colors.primary },
  avatarOptionText: { fontSize: 24 },
  saveBtn: { padding: spacing.md, borderRadius: borderRadius.md, alignItems: 'center' },
  saveBtnText: { color: colors.text, fontWeight: '700' },
  sectionTitle: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  chestSection: { alignItems: 'center', marginBottom: spacing.lg },
  chestCount: { color: colors.textMuted, fontSize: fonts.sizes.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  statItem: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    width: '47%',
    alignItems: 'center',
  },
  statValue: { color: colors.text, fontSize: fonts.sizes.xl, fontWeight: '700' },
  statLabel: { color: colors.textSecondary, fontSize: fonts.sizes.xs, marginTop: 4 },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    opacity: 0.5,
  },
  rankEarned: { opacity: 1 },
  rankItemEmoji: { fontSize: 20, marginRight: spacing.md },
  rankItemInfo: { flex: 1 },
  rankItemTitle: { fontSize: fonts.sizes.md, fontWeight: '700' },
  rankItemXp: { color: colors.textMuted, fontSize: fonts.sizes.sm },
});
