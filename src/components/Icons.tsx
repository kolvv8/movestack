import { View } from 'react-native';

import { color, type ColorName } from '@/theme/tokens';

/** 왼쪽 꺾쇠. 11px, 테두리 3px, 45도 회전 (README 뒤로 버튼) */
export function Chevron({ tone = 'INK' }: { tone?: ColorName }) {
  return (
    <View
      style={{
        width: 11,
        height: 11,
        borderLeftWidth: 3,
        borderBottomWidth: 3,
        borderColor: color[tone],
        transform: [{ rotate: '45deg' }],
        marginLeft: 5,
      }}
    />
  );
}

/** 재생 삼각형 */
export function PlayTriangle({ size = 16, tone = 'WHITE' }: { size?: number; tone?: ColorName }) {
  const h = Math.round(size * 0.625);
  return (
    <View
      style={{
        width: 0,
        height: 0,
        borderLeftWidth: size,
        borderTopWidth: h,
        borderBottomWidth: h,
        borderLeftColor: color[tone],
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
        marginLeft: Math.round(size * 0.3),
      }}
    />
  );
}

/** 체크 표시 */
export function Check({ size = 12, tone = 'WHITE' }: { size?: number; tone?: ColorName }) {
  return (
    <View
      style={{
        width: size * 0.55,
        height: size,
        borderRightWidth: 2.5,
        borderBottomWidth: 2.5,
        borderColor: color[tone],
        transform: [{ rotate: '45deg' }],
        marginTop: -size * 0.2,
      }}
    />
  );
}

/** 알림 종 (홈 오른쪽 위) */
export function Bell({ tone = 'INK' }: { tone?: ColorName }) {
  return (
    <View style={{ width: 20, height: 20, alignItems: 'center' }}>
      <View style={{ width: 14, height: 14, borderWidth: 2, borderColor: color[tone], borderTopLeftRadius: 7, borderTopRightRadius: 7, marginTop: 1 }} />
      <View style={{ width: 18, height: 2, backgroundColor: color[tone], borderRadius: 1 }} />
      <View style={{ width: 6, height: 3, backgroundColor: color[tone], borderBottomLeftRadius: 3, borderBottomRightRadius: 3, marginTop: 1 }} />
    </View>
  );
}

export type TabKey = 'home' | 'challenge' | 'dance' | 'ranking' | 'my';

/** 하단바 아이콘 (20px). 프로토타입의 도형을 그대로 옮겼다 */
export function TabIcon({ name, active }: { name: Exclude<TabKey, 'dance'>; active: boolean }) {
  const c = color[active ? 'ACL' : 'TABOFF'];
  if (name === 'home')
    return (
      <View
        style={{
          width: 20,
          height: 18,
          borderWidth: 2,
          borderColor: c,
          backgroundColor: active ? c : 'transparent',
          borderTopLeftRadius: 9,
          borderTopRightRadius: 9,
          borderBottomLeftRadius: 4,
          borderBottomRightRadius: 4,
        }}
      />
    );
  if (name === 'challenge')
    return (
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 15, height: 15, borderRadius: 8, borderWidth: 2, borderColor: c, backgroundColor: active ? c : 'transparent' }} />
        <View style={{ width: 15, height: 15, borderRadius: 8, borderWidth: 2, borderColor: c, marginLeft: -5 }} />
      </View>
    );
  if (name === 'ranking')
    return (
      <View style={{ height: 18, flexDirection: 'row', alignItems: 'flex-end', gap: 3 }}>
        {[10, 18, 13].map((h, i) => (
          <View key={i} style={{ width: 5, height: h, borderRadius: 2, backgroundColor: c }} />
        ))}
      </View>
    );
  return <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: c, backgroundColor: active ? c : 'transparent' }} />;
}

/** 오른쪽 꺾쇠 (목록 줄의 들어가기 표시, 9px) */
export function ChevronRight({ tone = 'MUT' }: { tone?: ColorName }) {
  return <View style={{ width: 9, height: 9, borderRightWidth: 2, borderTopWidth: 2, borderColor: color[tone], transform: [{ rotate: '45deg' }], marginRight: 6 }} />;
}
