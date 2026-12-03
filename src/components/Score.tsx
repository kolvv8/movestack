import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { color, radius, type ColorName, type FontSize } from '@/theme/tokens';

type Tone = 'light' | 'dark';

/**
 * 별 다섯: 45도 돌린 둥근 사각형. 어두운 화면은 ACL과 CHIP, 밝은 화면은 ACC와 GRY.
 * animate: 별이 켜질 때 하나씩 튀어나온다 (숫자는 첫 별이 나오기까지의 ms)
 */
export function StarRow({ count, tone = 'dark', size = 11, animate }: { count: number; tone?: Tone; size?: 11 | 14 | 18; animate?: boolean | number }) {
  const tr = useTr();
  const on: ColorName = tone === 'dark' ? 'ACL' : 'ACC';
  const off: ColorName = tone === 'dark' ? 'CHIP' : 'GRY';
  return (
    <View accessibilityLabel={tr(`별 ${count}개`)} style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 3 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const lit = n <= count;
        const star = <View style={{ width: size, height: size, borderRadius: radius.r3, backgroundColor: color[lit ? on : off], transform: [{ rotate: '45deg' }] }} />;
        if (animate == null || animate === false) return <View key={n}>{star}</View>;
        const delay = typeof animate === 'number' ? animate + (n - 1) * 140 : 0;
        return (
          <Animated.View key={`${n}${lit ? 'on' : ''}`} entering={lit ? ZoomIn.delay(delay).springify().damping(9) : undefined}>
            {star}
          </Animated.View>
        );
      })}
    </View>
  );
}

/** 큰 숫자와 이름 (무브 수, 최고 콤보 같은 칸) */
export function StatTile({ value, label, size = 24, tone = 'light', accent }: { value: string; label: string; size?: FontSize; tone?: Tone; accent?: boolean }) {
  return (
    <View style={{ alignItems: 'center', gap: 2, flex: 1 }}>
      <Txt size={size} lh={1.1} color={accent ? (tone === 'dark' ? 'ACL' : 'ACC') : tone === 'dark' ? 'WHITE' : 'INK'}>
        {value}
      </Txt>
      <Txt size={13} color={tone === 'dark' ? 'DMU' : 'MUT'}>
        {label}
      </Txt>
    </View>
  );
}

export type Grade = 'perfect' | 'good' | 'off' | 'miss' | 'unjudged';
export const gradeLabel: Record<Grade, string> = { perfect: '정확', good: '근접', off: '어긋남', miss: '놓침', unjudged: '판정 불가' };

/**
 * 판정 표시.
 * 밝은 화면(결과, 무브 비교): 13px 알약. 정확은 1px INK 테두리, 근접과 어긋남과 놓침은 ACC 바탕, 판정 불가는 점선
 * 어두운 화면(플레이): 높이 28 알약 15px. 정확 ACL, 근접 흰 바탕, 어긋남과 놓침 CHIP
 */
export function JudgeBadge({ grade, tone = 'light', label }: { grade: Grade; tone?: Tone; label?: string }) {
  const text = label ?? gradeLabel[grade];
  if (tone === 'dark') {
    const bg: ColorName = grade === 'perfect' ? 'ACL' : grade === 'good' ? 'WHITE' : 'CHIP';
    const fg: ColorName = grade === 'perfect' || grade === 'good' ? 'DK' : 'WHITE';
    return (
      <View style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[bg], justifyContent: 'center', alignSelf: 'flex-start' }}>
        <Txt size={15} lh={1.2} color={fg}>
          {text}
        </Txt>
      </View>
    );
  }
  const filled = grade === 'good' || grade === 'off' || grade === 'miss';
  return (
    <View
      style={{
        paddingVertical: 2,
        paddingHorizontal: 9,
        borderRadius: radius.pill,
        backgroundColor: filled ? color.ACC : 'transparent',
        borderWidth: filled ? 0 : 1,
        borderColor: color[grade === 'unjudged' ? 'DASH' : 'INK'],
        borderStyle: grade === 'unjudged' ? 'dashed' : 'solid',
        alignSelf: 'flex-start',
      }}
    >
      <Txt size={13} lh={1.45} color={filled ? 'WHITE' : grade === 'unjudged' ? 'MUT' : 'INK'}>
        {text}
      </Txt>
    </View>
  );
}
