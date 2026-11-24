import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { ReviewCard, ScoreCard, SectionBars } from '@/components/Result';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { songById } from '@/data/songs';
import { summarize, topic, type PlayRecord } from '@/engine/result';
import { useApp } from '@/state/app';
import { color, radius } from '@/theme/tokens';

/**
 * 결과 화면 몸통 (5-1 결과, 11-6 판정 불가 결과).
 * 다시 볼 무브는 무브 비교로(판정 불가 무브는 이유를 알림 띠로), 구간 연습 버튼은 가장 약했던 구간의 연습으로.
 */
export function ResultBody({ record, press, back }: { record: PlayRecord; press: (to: string) => void; back: () => void }) {
  const song = songById(record.songId);
  const { r, review, weakest, unjudged } = summarize(record);
  return (
    <Screen>
      <TopBar title="결과" onBack={back} right={`Lv ${record.level}`} />
      <ScoreCard
        title={`${song.title}, ${song.bpm} BPM`}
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
      {unjudged.length ? (
        <View style={{ borderRadius: radius.r16, backgroundColor: color.GRY, paddingVertical: 10, paddingHorizontal: 14, gap: 3 }}>
          <Txt size={13} color="MUT">{`판정 불가 ${r.counts.u}`}</Txt>
          <Txt size={14} lh={1.45}>{`무브 ${r.total}개 중 ${r.judged}개를 판정했습니다. ${topic(unjudged.map((b) => b.name).join(', '))} 끝 자세를 읽지 못해 점수와 만점에서 뺐습니다`}</Txt>
        </View>
      ) : null}
      <SectionBars sections={r.sections} />
      {review.length ? (
        <>
          <Txt size={13} color="MUT">
            다시 볼 무브
          </Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {review.map((b) => (
              <ReviewCard
                key={b.i}
                move={b.move}
                name={b.name}
                difficulty={b.difficulty}
                grade={b.grade}
                section={b.section}
                onPress={() => (b.grade === 'u' ? press('t26') : (useApp.getState().set({ focusMove: b.move, focusSection: b.section }), press('compare')))}
              />
            ))}
          </View>
        </>
      ) : null}
      <Txt size={13} lh={1.5} color="MUT">{`${weakest}에서 정확한 무브가 가장 적었습니다`}</Txt>
      <BottomCTA
        primary={{ label: `${weakest}만 연습하기`, onPress: () => (useApp.getState().set({ focusSection: weakest, focusMove: null }), press('prac')) }}
        secondary={[
          { label: '다시 추기', onPress: () => press('start') },
          { label: '클립 만들기', onPress: () => press('mup') },
        ]}
      />
    </Screen>
  );
}
