import { Platform, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { color, font, type ColorName, type FontSize, type Leading, type Tracking } from '@/theme/tokens';

export type TxtProps = Omit<TextProps, 'style'> & {
  /** 글자 크기. 허용된 값만 받는다 (13 미만 불가) */
  size?: FontSize;
  color?: ColorName;
  /** 줄 간격 비율. 기본은 18px 이상 1.2, 그 아래 1.45 */
  lh?: Leading;
  /** 자간 (em) */
  track?: Tracking;
  align?: 'left' | 'center' | 'right';
  style?: StyleProp<TextStyle>;
};

/** 앱의 모든 글자. 글꼴은 MoveStack(Anton + Black Han Sans) 하나, 굵기 400 */
export function Txt({ size = 15, color: c = 'INK', lh, track = 0, align, style, maxFontSizeMultiplier = 1.3, ...rest }: TxtProps) {
  const ratio = lh ?? (size >= 18 ? 1.2 : 1.45);
  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        {
          fontFamily: font.family,
          fontWeight: '400',
          fontSize: size,
          lineHeight: Math.round(size * ratio),
          letterSpacing: track ? size * track : 0,
          color: color[c],
          textAlign: align,
        },
        Platform.OS === 'android' && { includeFontPadding: false },
        style,
      ]}
      {...rest}
    />
  );
}
