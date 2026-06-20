import React, { ReactNode } from 'react';
import { View, StyleSheet, ScrollView, StyleProp, ViewStyle } from 'react-native';
import { colors, spacing } from '../constants/theme';
import { useGameLayout } from '../hooks/useGameLayout';

interface GameLayoutProps {
  children: ReactNode;
  scrollable?: boolean;
  centerContent?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function GameLayout({ children, scrollable = false, centerContent = false, style }: GameLayoutProps) {
  const { horizontalPadding } = useGameLayout();

  const contentStyle = [
    styles.content,
    { paddingHorizontal: horizontalPadding },
    centerContent && styles.centered,
    style,
  ];

  if (scrollable) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={[contentStyle, styles.scrollGrow]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {children}
      </ScrollView>
    );
  }

  return <View style={[styles.container, contentStyle]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  scrollGrow: {
    flexGrow: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
