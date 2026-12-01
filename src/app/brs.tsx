import { View } from 'react-native';

import { againRound, leaveRoom, myMember, useRoom } from '@/api/room';
import { useSession } from '@/api/session';
import { BATTLE, RankCard, WinnerCard } from '@/components/Battle';
import { BottomCTA } from '@/components/Buttons';
import { Card, TipBox } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { resultView } from '@/components/liveRoom';
import { DEMO_ROOM } from '@/config';
import { exitBattle } from '@/nav/actions';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 3-4 배틀 결과. 한 판 더는 로비로, 내 결과 보기는 춤추기의 결과로 */
export default function BattleResult() {
  const nav = useScreen('brs');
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
    exitBattle('brs');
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
      <Txt size={13} color="MUT">
        최고 콤보
      </Txt>
      <Card r={16} padding={10} style={{ flexDirection: 'row', paddingHorizontal: 0 }}>
        {[...ranked].sort((a, b) => b.combo - a.combo).map((r, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
            <Txt size={22}>{String(r.combo)}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[r.p.tone] }} />
              <Txt size={13} color="MUT">
                {r.p.name}
              </Txt>
            </View>
          </View>
        ))}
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
