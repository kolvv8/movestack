import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { Card, SongBanner } from '@/components/Card';
import { LevelToggle } from '@/components/Controls';
import { ChartStrip, DifficultyFill, DifficultyLegend } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { chartStats, featuredMoves, songById, songSections } from '@/data/songs';
import { PoseFigure } from '@/figures/PoseFigure';
import { tr } from '@/i18n';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius } from '@/theme/tokens';

/**
 * 4-2 무브 차트. 곡 고르기에서 고른 곡의 차트를 보여 준다. 레벨을 바꾸면 구간 막대와 숫자가 함께 바뀐다. Lv 4와 Lv 5는 준비 중 화면으로.
 * 시작하기는 파워 무브가 든 차트면 시작 전 확인으로, 아니면 바로 플레이 (README "시작 전 확인").
 */
export default function MoveChart() {
  const nav = useScreen('chart');
  const level = useApp((s) => s.level);
  const song = songById(useApp((s) => s.songId));
  const stats = chartStats(level, song.id);
  const featured = featuredMoves(level, 5, song.id);
  const start = () => (stats.power > 0 ? nav.press('safe') : nav.press('start'));
  return (
    <Screen>
      <TopBar title="무브 차트" onBack={nav.back} />
      <SongBanner bpm={song.bpm} title={song.title} sub={`${song.length}, Tushar 스타일 팩`} />
      <LevelToggle
        variant="segment"
        value={[level]}
        onChange={(lv) => useApp.getState().set({ level: lv })}
        onLockedPress={(lv) => {
          useApp.getState().set({ lockedLevel: lv as 4 | 5 });
          nav.press('nlv');
        }}
      />
      <Card padding={12} style={{ paddingHorizontal: 14, gap: 8 }}>
        <ChartStrip sections={songSections(song.id, level)} />
        <View style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: color.LINE }}>
          <DifficultyLegend />
        </View>
      </Card>
      <Card r={16} padding={10} style={{ flexDirection: 'row', paddingHorizontal: 0 }}>
        <StatTile value={String(stats.moves)} label="무브 수" />
        <StatTile value={String(stats.kinds)} label="무브 종류" />
        <StatTile value={String(stats.hardKinds)} label="어려운 무브" />
      </Card>
      <Txt size={13} color="MUT">
        이 레벨에 나오는 무브
      </Txt>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {featured.map((m) => (
          <Tap key={m.move} accessibilityRole="button" accessibilityLabel={tr(m.name)} onPress={() => (useApp.getState().set({ focusMove: m.move }), nav.press('learn'))} style={{ flex: 1, minWidth: 0 }}>
            <DifficultyFill difficulty={m.difficulty} style={{ height: 84, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <PoseFigure move={m.move} height={72} tone={m.difficulty === 1 ? 'INK' : 'WHITE'} />
            </DifficultyFill>
          </Tap>
        ))}
      </View>
      <BottomCTA
        primary={{ label: '시작하기', onPress: start }}
        secondary={[
          { label: '먼저 보기', onPress: () => (useApp.getState().set({ focusMove: featured[0]?.move ?? null }), nav.press('learn')) },
          { label: '구간 연습', onPress: () => nav.press('prac') },
        ]}
      />
    </Screen>
  );
}
