import { View } from 'react-native';

import { Row } from '@/components/Bits';
import { WinnerCard } from '@/components/Battle';
import { BottomCTA } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

const STEPS = ['챌린지 랭킹 상위 8명이 결승에 오릅니다', 'Tushar의 스테이지에서 스택 배틀', '모두가 보며 무브 리액션을 보냅니다'];
const NOW = [
  { r: 1, ch: '지', name: '지우', state: '결승권' },
  { r: 2, ch: '하', name: '하린', state: '결승권' },
  { r: 11, ch: '나', name: '나', state: '8위까지 세 계단' },
];

/** 6-9 챌린지 결승. 상위 8명이 결승에 오른다. 현금 상금 없이 결승 배지, 우승자 무브 하나를 다음 챌린지에 싣는다 */
export default function ChallengeFinal() {
  const nav = useScreen('nfn');
  return (
    <Screen>
      <TopBar title="챌린지 결승" onBack={nav.back} />
      <WinnerCard p={{ letter: 'T', name: 'Tushar', tone: 'ACC' }} sub="예시 곡 A 챌린지, 5일 뒤 마감" title="상위 8명 결승" />
      <Card padding={14} style={{ paddingHorizontal: 16, gap: 8 }}>
        {STEPS.map((t, i) => (
          <Row key={t} gap={12} align="baseline">
            <Txt size={20} color="ACC" style={{ width: 14 }}>
              {String(i + 1)}
            </Txt>
            <Txt size={15} lh={1.45} style={{ flex: 1 }}>
              {t}
            </Txt>
          </Row>
        ))}
      </Card>
      <Row justify="space-between" align="baseline">
        <Txt size={18}>지금 순위</Txt>
        <Txt size={13} color="MUT">
          Lv 3 기준
        </Txt>
      </Row>
      <Card padding={0} style={{ paddingHorizontal: 14 }}>
        {NOW.map((x, i) => (
          <View key={x.name} style={{ height: 46, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
            <Txt size={18} color={i === 0 ? 'ACC' : 'MUT'} style={{ width: 16 }}>
              {String(x.r)}
            </Txt>
            <Avatar letter={x.ch} size={32} />
            <Txt size={15} style={{ flex: 1 }}>
              {x.name}
            </Txt>
            <Txt size={15}>{x.state}</Txt>
          </View>
        ))}
      </Card>
      <Txt size={13} color="MUT">
        보상
      </Txt>
      <ListCard>
        <ListRow first label="결승에 오른 8명" right="프로필에 결승 배지" />
        <ListRow label="우승" right="다음 챌린지에 내 무브 하나" />
      </ListCard>
      <BottomCTA
        primary={{ label: '내 영상 올리기', onPress: () => nav.press('nup') }}
        secondary={[
          { label: '결승 알림 받기', onPress: () => nav.press('t16') },
          { label: '챌린지 페이지', onPress: () => nav.press('cpg') },
        ]}
      />
    </Screen>
  );
}
