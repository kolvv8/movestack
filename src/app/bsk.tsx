import { useState } from 'react';
import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { STACK, StackPlayers, StackTile } from '@/components/Stack';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { DEMO_ROOM } from '@/config';
import { moveByKey } from '@/data/design';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

/** 내가 모은 무브 (예시) */
const MINE = ['sway', 'shuffle', 'profile', 'lunge', 'star', 'knee', 'broll', 'tut'];

/** 3-6 스택 배틀, 내 차례. 처음부터 끝까지 추고 고른 무브를 더한다 */
export default function StackMyTurn() {
  const nav = useScreen('bsk');
  const [pick, setPick] = useState('shuffle');
  const name = moveByKey[pick]?.name ?? pick;
  return (
    <Screen>
      <TopBar title="스택 배틀" onBack={nav.back} right={DEMO_ROOM} />
      <View style={{ gap: 3 }}>
        <Txt size={13} color="ACC">
          내 차례
        </Txt>
        <Txt size={24} lh={1.2}>{`${STACK.length + 1}번째 무브를 쌓으세요`}</Txt>
      </View>
      <DarkCard r={18} padding={12} style={{ gap: 8 }}>
        <Txt size={13} color="DMU">{`지금까지 쌓인 무브 ${STACK.length}개`}</Txt>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {STACK.map((m) => (
            <StackTile key={m} move={m} height={74} figure={64} />
          ))}
          <View style={{ flex: 1, minWidth: 0, height: 74, borderRadius: radius.r10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.ACL, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={26} color="ACL">
              +
            </Txt>
          </View>
        </View>
      </DarkCard>
      <StackPlayers />
      <Txt size={13} color="MUT">
        쌓을 무브 고르기, 내가 모은 무브에서
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, columnGap: 6 }}>
        {MINE.map((m) => {
          const on = m === pick;
          return (
            <Tap key={m} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setPick(m)} style={{ width: '23%', flexGrow: 1, alignItems: 'center', gap: 3 }}>
              <View style={{ width: '100%', flexDirection: 'row' }}>
                <StackTile move={m} height={74} figure={66} tone="light" radiusSize={12} ring={on} />
              </View>
              <Txt size={13} color={on ? 'INK' : 'MUT'}>
                {moveByKey[m]?.name ?? m}
              </Txt>
            </Tap>
          );
        })}
      </View>
      <Txt size={13} lh={1.5} color="MUT">
        처음부터 끝까지 추고 고른 무브를 더합니다. 정확하지 않은 무브가 두 번 나오면 탈락합니다
      </Txt>
      <BottomCTA primary={{ label: `${name} 쌓고 추기`, onPress: () => nav.press('msw') }} />
    </Screen>
  );
}
