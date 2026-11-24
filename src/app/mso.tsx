import { View } from 'react-native';

import { DOYUN, HARIN, JIWOO, ME, WinnerCard, type Player } from '@/components/Battle';
import { BottomCTA } from '@/components/Buttons';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { STACK, StackTile } from '@/components/Stack';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

const BUILT = [...STACK, 'shuffle', 'profile', 'lunge', 'star'];
const ORDER: { p: Player; text: string; me?: boolean }[] = [
  { p: HARIN, text: `우승, 스택 ${BUILT.length}개` },
  { p: ME, text: `${BUILT.length}번째에서 탈락`, me: true },
  { p: JIWOO, text: '8번째에서 탈락' },
  { p: DOYUN, text: '5번째에서 탈락' },
];

/** 3-8 스택 배틀 결과. 한 명이 남으면 끝난다. 함께 쌓은 무브를 무브 차트로 저장할 수 있다 */
export default function StackResult() {
  const nav = useScreen('mso');
  return (
    <Screen>
      <TopBar title="스택 배틀 결과" onBack={nav.back} right={DEMO_ROOM} />
      <WinnerCard p={HARIN} sub={`스택 ${BUILT.length}개까지 쌓았습니다`} title="하린 우승" />
      {ORDER.map((o, i) => (
        <View
          key={o.p.name}
          style={{ minHeight: 56, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: o.me ? 2 : 1, borderColor: color[o.me ? 'ACC' : 'LINE'], boxShadow: o.me ? undefined : shadow.card, paddingVertical: o.me ? 7 : 8, paddingHorizontal: o.me ? 11 : 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}
        >
          <Txt size={22} color={i === 0 ? 'ACC' : 'INK'} style={{ width: 16 }}>
            {String(i + 1)}
          </Txt>
          <Avatar letter={o.p.letter} tone={o.p.tone} size={34} />
          <Txt size={16} style={{ flex: 1 }}>
            {o.p.name}
          </Txt>
          <Txt size={13} color="MUT">
            {o.text}
          </Txt>
        </View>
      ))}
      <Txt size={13} color="MUT">{`함께 쌓은 무브 ${BUILT.length}개`}</Txt>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {BUILT.map((m) => (
          <StackTile key={m} move={m} height={58} figure={44} tone="light" radiusSize={8} />
        ))}
      </View>
      <BottomCTA
        primary={{ label: '한 판 더', onPress: () => nav.press('bsk') }}
        secondary={[
          { label: '무브 차트로 저장', onPress: () => nav.press('gened') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
