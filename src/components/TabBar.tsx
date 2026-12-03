import { View } from 'react-native';

import { PlayTriangle, TabIcon, type TabKey } from '@/components/Icons';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useTr } from '@/i18n';
import { useStageInsets } from '@/theme/stage';
import { color, radius, shadow } from '@/theme/tokens';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'home', label: '홈' },
  { key: 'challenge', label: '챌린지' },
  { key: 'dance', label: '춤추기' },
  { key: 'ranking', label: '랭킹' },
  { key: 'my', label: 'MY' },
];

/**
 * 하단바: 화면 아래 20, 좌우 14에 떠 있는 높이 66, 모서리 33, INK.
 * 가운데 춤추기는 지름 58 ACC 원(4px BG 테두리, 위로 30 올라옴)과 재생 삼각형.
 */
export function TabBar({ active, onPress }: { active: TabKey | null; onPress: (key: TabKey) => void }) {
  const tr = useTr();
  const insets = useStageInsets();
  // 프로토타입은 홈 표시줄(34) 위에서 20 떨어진 게 아니라 화면 끝에서 20. 안전 영역이 더 크면 그만큼 올린다
  const bottom = Math.max(20, insets.bottom - 14);
  return (
    <View
      accessibilityRole="tablist"
      style={{
        position: 'absolute',
        left: 14,
        right: 14,
        bottom,
        height: 66,
        paddingHorizontal: 6,
        borderRadius: radius.r33,
        backgroundColor: color.INK,
        boxShadow: shadow.float,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      {TABS.map(({ key, label }) => {
        const on = active === key;
        return (
          <Tap
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label && tr(label)}
            onPress={() => onPress(key)}
            style={{ flex: 1, height: 54, alignItems: 'center', justifyContent: key === 'dance' ? 'flex-end' : 'center', gap: key === 'dance' ? 3 : 5 }}
          >
            {key === 'dance' ? (
              <View
                style={{
                  width: 58,
                  height: 58,
                  marginTop: -30,
                  borderRadius: 29,
                  backgroundColor: color.ACC,
                  borderWidth: 4,
                  borderColor: color.BG,
                  boxShadow: shadow.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PlayTriangle size={16} />
              </View>
            ) : (
              <View style={{ height: 20, justifyContent: 'center' }}>
                <TabIcon name={key} active={on} />
              </View>
            )}
            <Txt size={13} lh={1.2} color={on || key === 'dance' ? 'WHITE' : 'TABOFF'}>
              {label}
            </Txt>
          </Tap>
        );
      })}
    </View>
  );
}
