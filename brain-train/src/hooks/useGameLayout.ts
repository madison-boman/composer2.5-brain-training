import { useWindowDimensions } from 'react-native';
import { spacing } from '../constants/theme';

export function useGameLayout() {
  const { width, height } = useWindowDimensions();

  const isCompact = width < 380;
  const isNarrow = width < 500;
  const horizontalPadding = isCompact ? spacing.sm : spacing.md;
  const contentWidth = width - horizontalPadding * 2;
  const gridGap = isCompact ? 8 : 12;

  const blockSize = Math.min(
    Math.floor((contentWidth - gridGap) / 2),
    Math.floor(height * 0.22),
    150
  );

  const cellSize = Math.min(
    Math.floor((contentWidth - gridGap * 2) / 3),
    Math.floor(height * 0.1),
    96
  );

  const chipSize = Math.min(
    isCompact ? 44 : 52,
    Math.floor((contentWidth - gridGap * 3) / (isNarrow ? 4 : 5))
  );

  const tapSize = Math.min(
    contentWidth - 16,
    Math.floor(height * 0.42),
    300
  );

  const shapeSlotHeight = Math.min(
    isCompact ? 44 : 52,
    Math.floor((height * 0.45) / 7)
  );

  const iconSize = isCompact ? 24 : 32;
  const instructionSize = isCompact ? 14 : 16;

  return {
    width,
    height,
    isCompact,
    isNarrow,
    horizontalPadding,
    contentWidth,
    gridGap,
    blockSize,
    cellSize,
    chipSize,
    tapSize,
    shapeSlotHeight,
    iconSize,
    instructionSize,
  };
}
