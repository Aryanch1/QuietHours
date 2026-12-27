import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * QuietHours mark: a deep teal-night rounded tile with an amber
 * crescent moon that fills with light as fill goes 0 to 1, which
 * doubles as the pull to refresh motif (crescent filling).
 */
export function MoonMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const clamped = Math.max(0, Math.min(1, fill));
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.night} />
      <Circle cx={14} cy={14} r={1.8} fill={palette.cream} opacity={0.9} />
      <Circle cx={50} cy={12} r={1.4} fill={palette.cream} opacity={0.8} />
      <Circle cx={52} cy={48} r={1.6} fill={palette.cream} opacity={0.7} />
      <Path d="M42 14a19 19 0 1 0 8 30A15 15 0 0 1 42 14z" fill={palette.moon} opacity={0.35 + clamped * 0.65} />
      <Circle cx={30 + clamped * 6} cy={32} r={3 + clamped * 3} fill={palette.cream} opacity={0.25 + clamped * 0.55} />
    </Svg>
  );
}
