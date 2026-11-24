import { View } from 'react-native';

import { BATTLE, RankCard, WinnerCard } from '@/components/Battle';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Card, TipBox } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { useScreen } from '@/nav/useScreen';

/** 3-11 배틀 결과, 게스트. 링크로 들어온 게스트에게 배틀이 끝난 뒤 계정 만들기를 권한다 */
export default function BattleResultGuest() {
  const nav = useScreen('brg');
  const winner = BATTLE[0]!;
  return (
    <Screen>
      <TopBar title="배틀 결과" onBack={nav.back} right={DEMO_ROOM} />
      <WinnerCard p={winner.p} sub="예시 곡 A, Lv 2, 점수 배틀" title={`${winner.p.name} 1위`} />
      {BATTLE.map((r, i) => (
        <RankCard key={r.p.name} r={r} rank={i + 1} />
      ))}
      <TipBox style={{ gap: 3 }}>
        <Txt size={13} color="ACC">
          1위와 갈린 곳
        </Txt>
        <Txt size={14} lh={1.45}>
          점프 턴과 셔플 스텝에서 점수 차이가 났습니다
        </Txt>
      </TipBox>
      <Card r={16} padding={12} style={{ paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt size={16}>게스트로 췄어요</Txt>
          <Txt size={13} lh={1.4} color="MUT">
            계정을 만들면 도윤과 서로 팔로우되고 이 기록이 남아요
          </Txt>
        </View>
        <SmallButton label="계정 만들기" onPress={() => nav.press('nsu')} />
      </Card>
      <BottomCTA
        primary={{ label: '한 판 더', onPress: () => nav.press('blb') }}
        secondary={[
          { label: '내 결과 보기', onPress: () => nav.press('result') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
