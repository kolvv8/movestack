import { useState } from 'react';
import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { Card, SongBanner } from '@/components/Card';
import { LevelToggle, Segmented, type Level } from '@/components/Controls';
import { ChartStrip, DifficultyLegend } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { Txt } from '@/components/Txt';
import { levelSections } from '@/data/design';
import { chartStats, levelKey } from '@/data/songs';
import { TopBar } from '@/components/TopBar';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius } from '@/theme/tokens';
import { touchArea } from '@/components/touch';
import { Tap } from '@/components/Tap';

const PACKS = ['Tushar 팩', 'K팝', '비보이'];

/**
 * 5-5 만들어진 차트. 가져온 곡의 빠르기와 구간에 맞춰 만든 무브 차트.
 * 2단계는 예시 곡 A의 차트를 예시로 보여 주고, 3단계에서 차트 만들기 규칙(gen)으로 만든다.
 */
export default function GeneratedChart() {
  const nav = useScreen('gened');
  const [tempo, setTempo] = useState(1);
  const [level, setLevel] = useState<Level>(3);
  const [packs, setPacks] = useState([true, true, true]);
  const noPower = useApp((s) => s.noPower);
  const stats = chartStats(level);
  return (
    <Screen>
      <TopBar title="만들어진 차트" onBack={nav.back} />
      <SongBanner bpm={[64, 128, 256][tempo] ?? 128} title="my_song.mp3" sub="내 곡, 구간 4개" />
      <Txt size={13} color="MUT">
        빠르기가 다르게 들리면 고치세요
      </Txt>
      <Segmented options={['절반 64', '그대로 128', '두 배 256']} value={tempo} onChange={setTempo} />
      <LevelToggle variant="segment" value={[level]} onChange={setLevel} />
      <Card padding={12} style={{ paddingHorizontal: 14, gap: 8 }}>
        <ChartStrip sections={levelSections(levelKey(level))} />
        <View style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: color.LINE }}>
          <DifficultyLegend />
        </View>
      </Card>
      <Card r={16} padding={10} style={{ flexDirection: 'row', paddingHorizontal: 0 }}>
        <StatTile value={String(stats.moves)} label="무브 수" />
        <StatTile value={String(stats.kinds)} label="무브 종류" />
        <StatTile value={String(stats.hardKinds)} label="어려운 무브" />
      </Card>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        {PACKS.map((p, i) => (
          <Tap
            key={p}
            accessibilityRole="button"
            accessibilityState={{ selected: packs[i] }}
            onPress={() => (i === 0 ? nav.press('npk') : setPacks((v) => v.map((x, j) => (j === i ? !x : x))))}
            style={touchArea(4, 0)}
          >
            <View style={{ height: 36, paddingHorizontal: 12, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: packs[i] ? color.INK : 'transparent', borderWidth: packs[i] ? 0 : 1, borderColor: color.DASH }}>
              {packs[i] ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.ACL }} /> : null}
              <Txt size={13} color={packs[i] ? 'WHITE' : 'MUT'}>
                {p}
              </Txt>
            </View>
          </Tap>
        ))}
        <Tap
          accessibilityRole="switch"
          accessibilityState={{ checked: noPower }}
          onPress={() => useApp.getState().set({ noPower: !noPower })}
          style={touchArea(4, 0)}
        >
          <View style={{ height: 36, paddingHorizontal: 12, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: noPower ? color.INK : 'transparent', borderWidth: noPower ? 0 : 1, borderColor: color.DASH }}>
            <Txt size={13} color={noPower ? 'WHITE' : 'MUT'}>
              파워 빼기
            </Txt>
          </View>
        </Tap>
      </View>
      <BottomCTA
        primary={{ label: '이 차트로 추기', onPress: () => (useApp.getState().set({ level }), nav.press('start')) }}
        secondary={[
          { label: '다시 만들기', onPress: () => nav.press('t11') },
          { label: '첫 박 맞추기', onPress: () => nav.press('t12') },
        ]}
      />
    </Screen>
  );
}
