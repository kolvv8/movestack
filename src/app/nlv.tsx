import { View } from 'react-native';

import { BottomCTA, SmallButton } from '@/components/Buttons';
import { SongBanner } from '@/components/Card';
import { Segmented } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { chartStats } from '@/data/songs';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius, shadow } from '@/theme/tokens';

/** 4-6 Lv 4 준비 중. 무브 차트에서 Lv 4나 Lv 5를 고르면 나온다. 누른 레벨을 보여 준다 */
export default function LevelLocked() {
  const nav = useScreen('nlv');
  const locked = useApp((s) => s.lockedLevel);
  const lv3 = chartStats(3);
  const toLevel3 = (to: string) => {
    useApp.getState().set({ level: 3 });
    nav.press(to);
  };
  return (
    <Screen>
      <TopBar title="무브 차트" onBack={nav.back} />
      <SongBanner bpm={118} title="예시 곡 A" sub="약 1분, Tushar 스타일 팩" />
      <Segmented
        options={['Lv 1', 'Lv 2', 'Lv 3', 'Lv 4', 'Lv 5']}
        value={locked - 1}
        disabled={[3, 4].filter((i) => i !== locked - 1)}
        onChange={(i) => {
          // 열린 레벨(Lv 1, 2)은 그 레벨 무브 차트로
          if (i === 0 || i === 1) {
            useApp.getState().set({ level: (i + 1) as 1 | 2 });
            nav.press('chart');
          } else if (i === 2) toLevel3('chart');
          else if (i === 3 || i === 4) useApp.getState().set({ lockedLevel: (i + 1) as 4 | 5 });
        }}
      />
      <View style={{ height: 280, borderRadius: radius.r18, borderWidth: 2, borderStyle: 'dashed', borderColor: color.DASH, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <Txt size={24} align="center">{`Lv ${locked} 무브 차트는 준비 중입니다`}</Txt>
        <Txt size={15} lh={1.5} color="MUT" align="center">
          무브 차트는 준비됐고, 카메라 판정 시험을 마친 뒤 열립니다
        </Txt>
      </View>
      <Txt size={13} color="MUT">
        지금 출 수 있는 가장 높은 레벨
      </Txt>
      <View style={{ minHeight: 62, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Tap accessibilityRole="button" accessibilityLabel="Lv 3" onPress={() => toLevel3('chart')} style={{ width: 44, height: 44, borderRadius: radius.r12, backgroundColor: color.INK, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={15} color="WHITE">
            Lv 3
          </Txt>
        </Tap>
        <Tap accessibilityRole="button" onPress={() => toLevel3('chart')} style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={16} lh={1.3}>
            Lv 3
          </Txt>
          <Txt size={13} color="MUT">{`무브 ${lv3.moves}개, 어려운 무브 ${lv3.hardKinds}종`}</Txt>
        </Tap>
        <SmallButton label="보기" variant="outline" onPress={() => toLevel3('chart')} />
      </View>
      <BottomCTA primary={{ label: 'Lv 3으로 추기', onPress: () => toLevel3('safe') }} secondary={[{ label: '준비되면 알림 받기', onPress: () => nav.press('chart') }]} />
    </Screen>
  );
}
