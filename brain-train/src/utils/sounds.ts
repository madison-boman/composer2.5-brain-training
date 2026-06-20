import * as Haptics from 'expo-haptics';

export async function playSound(type: 'correct' | 'wrong' | 'complete' | 'tap' | 'combo' | 'levelup') {
  // Sound effect placeholders — wire up expo-av Audio files in production
  const hapticMap: Record<string, Haptics.ImpactFeedbackStyle> = {
    correct: Haptics.ImpactFeedbackStyle.Light,
    wrong: Haptics.ImpactFeedbackStyle.Heavy,
    complete: Haptics.ImpactFeedbackStyle.Medium,
    tap: Haptics.ImpactFeedbackStyle.Light,
    combo: Haptics.ImpactFeedbackStyle.Medium,
    levelup: Haptics.ImpactFeedbackStyle.Heavy,
  };
  try {
    await Haptics.impactAsync(hapticMap[type] ?? Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics unavailable on web
  }
}

export async function playSuccessHaptic() {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // noop
  }
}

export async function playErrorHaptic() {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {
    // noop
  }
}
