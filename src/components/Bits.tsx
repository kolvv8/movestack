import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { color, radius, type ColorName } from '@/theme/tokens';
import { touchArea } from '@/components/touch';
import { Tap } from '@/components/Tap';

/** 넓은 버튼: 높이 54, 모서리 16, 16px. 로그인 수단 버튼 (Apple INK, Google CARD 테두리, 카카오) */
export function WideButton({ label, onPress, bg = 'CARD', fg = 'INK', border }: { label: string; onPress?: () => void; bg?: ColorName; fg?: ColorName; border?: 'line' | 'ink' }) {
  return (
    <Tap
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        height: 54,
        borderRadius: radius.r16,
        backgroundColor: border === 'ink' ? 'transparent' : color[bg],
        borderWidth: border === 'line' ? 1 : border === 'ink' ? 1.5 : 0,
        borderColor: color[border === 'ink' ? 'INK' : 'LINE'],
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Txt size={16} color={fg}>
        {label}
      </Txt>
    </Tap>
  );
}

/** 라디오 (24px 원, 켜면 ACC 바탕에 흰 점) */
export function Radio({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Tap fx="fade" accessibilityRole="radio" accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: value ? color.ACC : 'transparent', borderWidth: value ? 0 : 2, borderColor: color.DASH, alignItems: 'center', justifyContent: 'center' }}>
        {value ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: color.WHITE }} /> : null}
      </View>
      <Txt size={15} lh={1.35}>
        {label}
      </Txt>
    </Tap>
  );
}

/** 글머리 점 줄 (8px ACC 점) */
export function Bullet({ children, size = 17 }: { children: string; size?: 15 | 16 | 17 }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.ACC, transform: [{ translateY: -2 }] }} />
      <Txt size={size} lh={1.5} style={{ flex: 1 }}>
        {children}
      </Txt>
    </View>
  );
}

/** 가운데 글이 있는 구분선 */
export function DividerText({ children }: { children: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: color.LINE }} />
      <Txt size={13} color="MUT">
        {children}
      </Txt>
      <View style={{ flex: 1, height: 1, backgroundColor: color.LINE }} />
    </View>
  );
}

/** 섹션 머리: 왼쪽 13px MUT 이름, 오른쪽 글자 버튼 */
export function SectionHead({ title, action, onAction, tone = 'light' }: { title: string; action?: string; onAction?: () => void; tone?: 'light' | 'dark' }) {
  return (
    <View style={{ minHeight: action ? 44 : undefined, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Txt size={13} color={tone === 'dark' ? 'DMU' : 'MUT'}>
        {title}
      </Txt>
      {action ? (
        <Tap fx="fade" accessibilityRole="button" onPress={onAction} hitSlop={6} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Txt size={14} color="ACC">
            {action}
          </Txt>
        </Tap>
      ) : null}
    </View>
  );
}

/** 가로로 늘어놓는 줄 */
export function Row({ children, gap = 8, align = 'center', justify }: { children: ReactNode; gap?: number; align?: 'center' | 'flex-start' | 'flex-end' | 'baseline'; justify?: 'space-between' | 'center' | 'flex-end' }) {
  return <View style={{ flexDirection: 'row', alignItems: align, justifyContent: justify, gap }}>{children}</View>;
}

/** 알약 표시: 13px, 안쪽 3 10, 모서리 999 ("오늘의 곡", "내 챌린지" 같은 꼬리표) */
export function Badge({ label, bg = 'ACC', fg = 'WHITE', size = 13 }: { label: string; bg?: ColorName; fg?: ColorName; size?: 13 | 15 }) {
  return (
    <View style={{ alignSelf: 'flex-start', paddingVertical: size === 15 ? 4 : 3, paddingHorizontal: size === 15 ? 12 : 10, borderRadius: radius.pill, backgroundColor: color[bg] }}>
      <Txt size={size} lh={1.3} color={fg}>
        {label}
      </Txt>
    </View>
  );
}

/** 누를 수 있는 글자 (높이 44를 채우는 터치 영역) */
export function Link({ label, onPress, size = 15, tone = 'INK', track }: { label: string; onPress?: () => void; size?: 13 | 14 | 15; tone?: ColorName; track?: 0.06 }) {
  const tr = useTr();
  return (
    <Tap accessibilityRole="button" accessibilityLabel={label && tr(label)} onPress={onPress} style={touchArea(14, 10)}>
      <Txt size={size} color={tone} track={track}>
        {label}
      </Txt>
    </Tap>
  );
}
