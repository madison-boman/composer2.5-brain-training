import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../src/store/GameContext';
import { colors, fonts, spacing, borderRadius } from '../../src/constants/theme';
import { ProgressBar } from '../../src/components/ProgressBar';
import { SkillChart } from '../../src/components/SkillChart';

const SKILL_META: { key: keyof import('../../src/types').SkillScores; label: string; icon: string; color: string }[] = [
  { key: 'memory', label: 'Memory', icon: '🧩', color: '#E17055' },
  { key: 'focus', label: 'Focus', icon: '🎯', color: '#FDCB6E' },
  { key: 'reaction', label: 'Reaction Speed', icon: '⚡', color: '#FD79A8' },
  { key: 'logic', label: 'Logic', icon: '🔢', color: '#00CEC9' },
  { key: 'problemSolving', label: 'Problem Solving', icon: '🧠', color: '#6C5CE7' },
];

export default function ProgressScreen() {
  const { state } = useGame();

  const avgScore = Object.values(state.skillScores).reduce((a, b) => a + b, 0) / 5;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.overviewCard}>
          <Text style={styles.overviewLabel}>Overall Brain Score</Text>
          <Text style={styles.overviewValue}>{Math.round(avgScore)}</Text>
          <Text style={styles.overviewSub}>out of 100</Text>
        </View>

        <Text style={styles.sectionTitle}>Skill Breakdown</Text>
        {SKILL_META.map((skill) => (
          <View key={skill.key} style={styles.skillCard}>
            <View style={styles.skillHeader}>
              <Text style={styles.skillIcon}>{skill.icon}</Text>
              <Text style={styles.skillLabel}>{skill.label}</Text>
              <Text style={[styles.skillScore, { color: skill.color }]}>
                {state.skillScores[skill.key]}
              </Text>
            </View>
            <ProgressBar progress={state.skillScores[skill.key]} color={skill.color} height={6} />
            <SkillChart data={state.performanceHistory} skill={skill.key} color={skill.color} />
          </View>
        ))}

        <Text style={styles.sectionTitle}>Weekly Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{state.gamesPlayed}</Text>
            <Text style={styles.summaryLabel}>Games Played</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{state.totalScore.toLocaleString()}</Text>
            <Text style={styles.summaryLabel}>Total Score</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{state.streak}</Text>
            <Text style={styles.summaryLabel}>Day Streak</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {state.achievements.filter((a) => a.unlocked).length}
            </Text>
            <Text style={styles.summaryLabel}>Achievements</Text>
          </View>
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.md },
  overviewCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary + '44',
  },
  overviewLabel: { color: colors.textSecondary, fontSize: fonts.sizes.md },
  overviewValue: { color: colors.primary, fontSize: 56, fontWeight: '800' },
  overviewSub: { color: colors.textMuted, fontSize: fonts.sizes.sm },
  sectionTitle: {
    color: colors.text,
    fontSize: fonts.sizes.lg,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  skillCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  skillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  skillIcon: { fontSize: 20, marginRight: spacing.sm },
  skillLabel: { flex: 1, color: colors.text, fontSize: fonts.sizes.md, fontWeight: '600' },
  skillScore: { fontSize: fonts.sizes.lg, fontWeight: '800' },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  summaryItem: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    width: '47%',
    alignItems: 'center',
  },
  summaryValue: { color: colors.text, fontSize: fonts.sizes.xl, fontWeight: '700' },
  summaryLabel: { color: colors.textSecondary, fontSize: fonts.sizes.xs, marginTop: 4 },
});
