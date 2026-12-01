import { View } from 'react-native';

import { againRound, leaveRoom, myMember, useRoom } from '@/api/room';
import { useSession } from '@/api/session';
import { BATTLE, RankCard, WinnerCard } from '@/components/Battle';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Card, TipBox } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { resultView } from '@/components/liveRoom';
import { DEMO_ROOM } from '@/config';
import { josa } from '@/i18n/josa';
import { exitBattle } from '@/nav/actions';
import { useScreen } from '@/nav/useScreen';

/** 3-11 배틀 결과, 게스트. 링크로 들어온 게스트에게 배틀이 끝난 뒤 계정 만들기를 권한다 */
export default function BattleResultGuest() {
  const nav = useScreen('brg');
  const state = useRoom((s) => s.state);
  const meId = useSession((s) => s.me?.id ?? null);
  // 방에 들어가 있으면 실제 결과 (결과를 낸 사람부터, 나머지는 곡이 끝나는 대로 들어온다)
  const live = state ? resultView(state, meId) : null;
  const ranked = live ? live.ranked : BATTLE;
  const winner = live ? live.winner : BATTLE[0]!;
  const tip = live ? live.tip : '점프 턴과 셔플 스텝에서 점수 차이가 났습니다';
  // 판이 끝났으니 뒤로는 방에서 나가 배틀을 시작한 화면으로 (로비에 멈추지 않는다)
  const back = () => {
    void leaveRoom();
    exitBattle('brg');
  };
  // 한 판 더: 방장은 방을 로비로 되돌리고, 다른 사람은 로비에서 기다린다
  const again = () => {
    if (live && myMember(state)?.host) void againRound();
    nav.press('blb');
  };
  return (
    <Screen>
      <TopBar title="배틀 결과" onBack={back} right={live?.code ?? DEMO_ROOM} />
      {winner ? <WinnerCard p={winner.p} sub={live?.sub ?? '예시 곡 A, Lv 2, 점수 배틀'} title={`${winner.p.name} 1위`} /> : null}
      {ranked.map((r, i) => (
        <RankCard key={i} r={r} rank={live?.ranks[i] ?? i + 1} />
      ))}
      {tip ? (
        <TipBox style={{ gap: 3 }}>
          <Txt size={13} color="ACC">
            1위와 갈린 곳
          </Txt>
          <Txt size={14} lh={1.45}>
            {tip}
          </Txt>
        </TipBox>
      ) : null}
      <Card r={16} padding={12} style={{ paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt size={16}>게스트로 췄어요</Txt>
          <Txt size={13} lh={1.4} color="MUT">
            {`계정을 만들면 ${josa(live?.hostName ?? '도윤', '과', '와')} 서로 팔로우되고 이 기록이 남아요`}
          </Txt>
        </View>
        <SmallButton label="계정 만들기" onPress={() => nav.press('nsu')} />
      </Card>
      <BottomCTA
        primary={{ label: '한 판 더', onPress: again }}
        secondary={[
          { label: '내 결과 보기', onPress: () => nav.press('result') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
