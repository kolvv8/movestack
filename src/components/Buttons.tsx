import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { color, radius, shadow, type ColorName, type FontSize } from '@/theme/tokens';

type Tone = 'light' | 'dark';

type BaseProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** 화면 읽기용 이름이 보이는 글자와 다를 때 */
  a11yLabel?: string;
};

/** 주 버튼: 높이 56, 모서리 16, ACC, 흰 글 18. 화면 아래쪽에 하나만 둔다 */
export function PrimaryButton({ label, onPress, disabled, style, a11yLabel, ink }: BaseProps & { ink?: boolean }) {
  const tr = useTr();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel && tr(a11yLabel)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 56,
          borderRadius: radius.r16,
          backgroundColor: color[ink ? 'INK' : 'ACC'],
          boxShadow: ink ? undefined : pressed ? shadow.pressed : shadow.primary,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : 1,
          transform: [{ translateY: pressed ? 1 : 0 }],
        },
        style,
      ]}
    >
      <Txt size={18} color="WHITE">
        {label}
      </Txt>
    </Pressable>
  );
}

/** 보조 버튼: 높이 52, 모서리 16, 1.5px 테두리, 16px. 주 버튼 아래 한 줄에 둘까지 */
export function SecondaryButton({ label, onPress, disabled, style, tone = 'light', a11yLabel }: BaseProps & { tone?: Tone }) {
  const tr = useTr();
  const fg: ColorName = tone === 'dark' ? 'WHITE' : 'INK';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel && tr(a11yLabel)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 52,
          borderRadius: radius.r16,
          borderWidth: 1.5,
          borderColor: color[fg],
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 12,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Txt size={16} color={fg} numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** 작은 버튼: 높이 44, 좌우 14, 모서리 12, 14px. INK 바탕 흰 글 또는 1.5px 테두리 */
export function SmallButton({ label, onPress, disabled, style, variant = 'fill', tone = 'light', a11yLabel }: BaseProps & { variant?: 'fill' | 'outline' | 'accent'; tone?: Tone }) {
  const tr = useTr();
  const fill = variant === 'fill';
  const accent = variant === 'accent';
  const ink: ColorName = tone === 'dark' ? 'WHITE' : 'INK';
  const bg: ColorName | null = accent ? 'ACC' : fill ? ink : null;
  const fg: ColorName = accent ? 'WHITE' : fill ? (tone === 'dark' ? 'DK' : 'WHITE') : ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel && tr(a11yLabel)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 44,
          paddingHorizontal: 14,
          borderRadius: radius.r12,
          backgroundColor: bg ? color[bg] : 'transparent',
          borderWidth: bg ? 0 : 1.5,
          borderColor: color[ink],
          boxShadow: accent ? shadow.pressed : undefined,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Txt size={14} color={fg} numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** 글자만 있는 버튼 (높이 44). "가입 없이 둘러보기", "8개 모두 보기" 같은 자리 */
export function TextButton({ label, onPress, size = 15, tone = 'MUT', align = 'center' }: { label: string; onPress?: () => void; size?: FontSize; tone?: ColorName; align?: 'left' | 'center' | 'right' }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Txt size={size} color={tone} align={align}>
        {label}
      </Txt>
    </Pressable>
  );
}

type Action = { label: string; onPress?: () => void; disabled?: boolean; ink?: boolean };

/**
 * 화면 아래 버튼 묶음. 주 버튼 하나, 그 아래 보조 버튼 한 줄에 둘까지, 맨 아래 안내 글.
 * Screen의 마지막 자식으로 두면 화면 아래에 붙는다.
 */
export function BottomCTA({ primary, secondary, note, tone = 'light', children }: { primary?: Action; secondary?: [Action] | [Action, Action]; note?: string; tone?: Tone; children?: ReactNode }) {
  return (
    <View style={{ marginTop: 'auto', gap: 8 }}>
      {children}
      {primary ? <PrimaryButton {...primary} /> : null}
      {secondary ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {secondary.map((s) => (
            <SecondaryButton key={s.label} {...s} tone={tone} style={{ flex: 1 }} />
          ))}
        </View>
      ) : null}
      {note ? (
        <Txt size={13} lh={1.45} color={tone === 'dark' ? 'DMU' : 'MUT'} align="center">
          {note}
        </Txt>
      ) : null}
    </View>
  );
}

/** 어두운 카드 안의 포인트 버튼: 높이 50, 모서리 14, ACC, 17px, 아래 눌림 그림자 */
export function CardButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ height: 50, borderRadius: radius.r14, backgroundColor: color.ACC, boxShadow: shadow.pressed, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}
    >
      <Txt size={17} color="WHITE">
        {label}
      </Txt>
    </Pressable>
  );
}

/** 가운데 크기 버튼: 높이 48, 모서리 14, 15px. INK 채움 또는 1.5px 테두리. 한 줄에 셋까지 나눠 놓는다 */
export function MidButton({ label, onPress, fill, style }: { label: string; onPress?: () => void; fill?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          height: 48,
          borderRadius: radius.r14,
          backgroundColor: fill ? color.INK : 'transparent',
          borderWidth: fill ? 0 : 1.5,
          borderColor: color.INK,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      <Txt size={15} color={fill ? 'WHITE' : 'INK'} numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}
