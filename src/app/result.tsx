import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { demoResult, ReviewCard, ScoreCard, SectionBars } from '@/components/Result';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';

/** 5-1 결과. 다시 볼 무브는 무브 비교로, 구간 연습 버튼은 가장 약했던 구간의 연습으로 */
export default function Result() {
  const nav = useScreen('result');
  const level = useApp((s) => s.level);
  const { r, review, weakest } = demoResult(level);
  return (
    <Screen>
      <TopBar title="결과" onBack={nav.back} right={`Lv ${level}`} />
      <ScoreCard
        title="예시 곡 A, 118 BPM"
        score={r.score}
        stars={r.stars}
        stats={[
          ['최고 콤보', String(r.best)],
          ['정확', String(r.counts.a)],
          ['근접', String(r.counts.b)],
          ['어긋남', String(r.counts.c)],
          ['놓침', String(r.counts.d)],
        ]}
      />
      <SectionBars sections={r.sections} />
      {review.length ? (
        <>
          <Txt size={13} color="MUT">
            다시 볼 무브
          </Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {review.map((b) => (
              <ReviewCard key={b.i} move={b.move} name={b.name} difficulty={b.difficulty} grade={b.grade} section={b.section} onPress={() => (useApp.getState().set({ focusMove: b.move, focusSection: b.section }), nav.press('compare'))} />
            ))}
          </View>
        </>
      ) : null}
      <Txt size={13} lh={1.5} color="MUT">{`${weakest}에서 정확한 무브가 가장 적었습니다`}</Txt>
      <BottomCTA
        primary={{ label: `${weakest}만 연습하기`, onPress: () => (useApp.getState().set({ focusSection: weakest, focusMove: null }), nav.press('prac')) }}
        secondary={[
          { label: '다시 추기', onPress: () => nav.press('start') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
