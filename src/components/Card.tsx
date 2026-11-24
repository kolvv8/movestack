import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { color, radius, shadow } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  /** 모서리 16~22 (어두운 카드 18~24) */
  r?: 16 | 18 | 20 | 22 | 24;
  padding?: number;
  style?: StyleProp<ViewStyle>;
};

/** 카드: CARD 바탕, 1px LINE 테두리, 카드 그림자 */
export function Card({ children, onPress, r = 18, padding = 16, style }: Props) {
  const base: ViewStyle = {
    backgroundColor: color.CARD,
    borderWidth: 1,
    borderColor: color.LINE,
    borderRadius: radius[`r${r}`],
    boxShadow: shadow.card,
    padding,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }, style]}>
      {children}
    </Pressable>
  );
}

/** 어두운 강조 카드: INK 바탕, 흰 글, 강조 그림자 */
export function DarkCard({ children, onPress, r = 22, padding = 16, style }: Props) {
  const base: ViewStyle = {
    backgroundColor: color.INK,
    borderRadius: radius[`r${r}`],
    boxShadow: shadow.dark,
    padding,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }, style]}>
      {children}
    </Pressable>
  );
}

/** 포인트 연한 바탕 상자 (팁, 안내). SOFT 바탕 */
export function TipBox({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: color.SOFT, borderRadius: radius.r14, paddingVertical: 10, paddingHorizontal: 14 }, style]}>{children}</View>;
}
