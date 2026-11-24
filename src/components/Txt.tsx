import { Platform, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { tr, useLang } from '@/i18n';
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
export function Txt({ size = 15, color: c = 'INK', lh, track = 0, align, style, maxFontSizeMultiplier = 1.3, children, ...rest }: TxtProps) {
  const ratio = lh ?? (size >= 18 ? 1.2 : 1.45);
  // 문자열은 문구 표에서 지금 언어로 바꾼다 (표에 없으면 그대로)
  const lang = useLang((s) => s.lang);
  const flat = Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number') ? children.join('') : children;
  const text = typeof flat === 'string' ? tr(flat, lang) : flat;
  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      // 한글은 단어 단위로 줄을 바꾼다 (프로토타입의 word-break: keep-all)
      lineBreakStrategyIOS="hangul-word"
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
        Platform.OS === 'web' && ({ wordBreak: 'keep-all' } as object),
        style,
      ]}
      {...rest}
    >
      {text}
    </Text>
  );
}
