import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { Txt } from '@/components/Txt';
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

/** 곡 띠: 어두운 카드에 큰 BPM 숫자와 곡 이름 (무브 차트, 받은 도전, 배틀 만들기 머리) */
export function SongBanner({ bpm, title, sub }: { bpm: number; title: string; sub: string }) {
  return (
    <DarkCard r={18} padding={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16 }}>
      <View style={{ alignItems: 'center' }}>
        <Txt size={34} lh={1} color="WHITE">
          {String(bpm)}
        </Txt>
        <Txt size={13} color="DMU">
          BPM
        </Txt>
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={20} color="WHITE">
          {title}
        </Txt>
        <Txt size={13} color="DMU">
          {sub}
        </Txt>
      </View>
    </DarkCard>
  );
}
