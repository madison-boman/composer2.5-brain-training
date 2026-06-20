import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';
import { colors, fonts, spacing } from '../constants/theme';
import { PerformanceEntry } from '../types';

interface SkillChartProps {
  data: PerformanceEntry[];
  skill: keyof PerformanceEntry['scores'];
  color: string;
  height?: number;
}

export function SkillChart({ data, skill, color, height = 120 }: SkillChartProps) {
  const recent = data.slice(-14);
  if (recent.length < 2) return null;

  const width = 300;
  const padding = 20;
  const chartW = width - padding * 2;
  const chartH = height - padding * 2;

  const values = recent.map((d) => d.scores[skill]);
  const min = Math.min(...values) - 5;
  const max = Math.max(...values) + 5;

  const points = values
    .map((v, i) => {
      const x = padding + (i / (values.length - 1)) * chartW;
      const y = padding + chartH - ((v - min) / (max - min)) * chartH;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        <Line x1={padding} y1={padding + chartH} x2={width - padding} y2={padding + chartH} stroke={colors.surfaceLight} strokeWidth={1} />
        <Polyline points={points} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
        {values.map((v, i) => {
          const x = padding + (i / (values.length - 1)) * chartW;
          const y = padding + chartH - ((v - min) / (max - min)) * chartH;
          return <Circle key={i} cx={x} cy={y} r={3} fill={color} />;
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
});
