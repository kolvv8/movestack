import { View } from 'react-native';

import { BATTLE, RankCard, WinnerCard } from '@/components/Battle';
import { BottomCTA } from '@/components/Buttons';
import { Card, TipBox } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 3-4 배틀 결과. 한 판 더는 로비로, 내 결과 보기는 춤추기의 결과로 */
export default function BattleResult() {
  const nav = useScreen('brs');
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
      <Txt size={13} color="MUT">
        최고 콤보
      </Txt>
      <Card r={16} padding={10} style={{ flexDirection: 'row', paddingHorizontal: 0 }}>
        {[...BATTLE].sort((a, b) => b.combo - a.combo).map((r) => (
          <View key={r.p.name} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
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
        primary={{ label: '한 판 더', onPress: () => nav.press('blb') }}
        secondary={[
          { label: '내 결과 보기', onPress: () => nav.press('result') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
