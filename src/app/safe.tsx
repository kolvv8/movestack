import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { Card, TipBox } from '@/components/Card';
import { Toggle } from '@/components/Controls';
import { ChecklistRow, ListCard } from '@/components/Lists';
import { DifficultyFill } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { chartStats } from '@/data/songs';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { radius } from '@/theme/tokens';

const CHECKS = ['사방 2m 안에 부딪힐 것이 없어요', '바닥이 미끄럽지 않아요', '폰이 넘어지지 않게 세워 두었어요'];

/** 4-4 시작 전 확인. 파워 무브가 든 차트에서만 나온다 */
export default function SafetyCheck() {
  const nav = useScreen('safe');
  const level = useApp((s) => s.level);
  const noPower = useApp((s) => s.noPower);
  const songId = useApp((s) => s.songId);
  const stats = chartStats(level, songId);
  return (
    <Screen gap={12}>
      <TopBar title="시작 전 확인" onBack={nav.back} right={`Lv ${level}`} />
      <Txt size={26} lh={1.25}>{`이 차트에는 파워 무브가 ${stats.power}번 나와요`}</Txt>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {stats.powerMoves.map((k) => (
          <DifficultyFill key={k} difficulty={4} style={{ flex: 1, height: 84, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <PoseFigure move={k} height={70} tone="WHITE" />
          </DifficultyFill>
        ))}
      </View>
      <ListCard>
        {CHECKS.map((c, i) => (
          <ChecklistRow key={c} first={i === 0} label={c} checked borderless large mark="dot" />
        ))}
      </ListCard>
      <Card padding={10} style={{ minHeight: 64, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Txt size={17}>파워 무브 빼고 추기</Txt>
          <Txt size={13} lh={1.45} color="MUT">
            같은 자리에 한 단계 쉬운 무브가 들어갑니다
          </Txt>
        </View>
        <Toggle value={noPower} onChange={(v) => useApp.getState().set({ noPower: v })} label="파워 무브 빼고 추기" />
      </Card>
      <TipBox style={{ paddingVertical: 12, borderRadius: radius.r16 }}>
        <Txt size={14} lh={1.5}>
          파워 무브는 숙련자용입니다. 처음이라면 구간 연습에서 느리게 익힌 뒤에 추세요
        </Txt>
      </TipBox>
      <BottomCTA primary={{ label: '시작하기', onPress: () => nav.press('start') }} secondary={[{ label: '구간 연습 먼저', onPress: () => nav.press('prac') }]} />
    </Screen>
  );
}
