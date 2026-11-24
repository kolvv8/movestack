import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { demoResult, ReviewCard, ScoreCard, SectionBars } from '@/components/Result';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius } from '@/theme/tokens';

/**
 * 11-6 결과, 판정 불가 있음. 뒤를 보거나 뒤집히는 무브는 끝 자세만 판정하고, 끝 자세도 못 읽으면 판정 불가로 두고 점수와 만점에서 뺀다.
 *
 * 숫자는 screens.json의 예시 값(4,700점, 정확 19, 벌스 6/8)을 그대로 쓴다.
 * 점수 규칙대로 뒤돌기를 빼면 4,550점, 벌스 5/7이 되어 예시 값과 다르다 (src/__tests__/score.test.ts).
 * 어느 쪽으로 맞출지 정한 뒤 3단계에서 엔진 계산으로 바꾼다.
 */
export default function ResultUnjudged() {
  const nav = useScreen('nru');
  const { r } = demoResult(2);
  const tback = moveByKey.tback!;
  return (
    <Screen>
      <TopBar title="결과" onBack={nav.back} right="Lv 2" />
      <ScoreCard
        title="예시 곡 A, 118 BPM"
        score={4700}
        stars={4}
        stats={[
          ['최고 콤보', '5'],
          ['정확', '19'],
          ['근접', '2'],
          ['어긋남', '2'],
          ['놓침', '1'],
        ]}
      />
      <View style={{ borderRadius: radius.r16, backgroundColor: color.GRY, paddingVertical: 10, paddingHorizontal: 14, gap: 3 }}>
        <Txt size={13} color="MUT">
          판정 불가 1
        </Txt>
        <Txt size={14} lh={1.45}>
          무브 25개 중 24개를 판정했습니다. 뒤돌기는 끝 자세를 읽지 못해 점수와 만점에서 뺐습니다
        </Txt>
      </View>
      <SectionBars sections={r.sections} />
      <Txt size={13} color="MUT">
        다시 볼 무브
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <ReviewCard move="jturn" name="점프 턴" difficulty={4} grade="d" section="후렴" onPress={() => (useApp.getState().set({ focusMove: 'jturn', focusSection: '후렴' }), nav.press('compare'))} />
        <ReviewCard move="tback" name={tback.name} difficulty={tback.difficulty} grade="u" section="벌스" onPress={() => nav.press('t26')} />
      </View>
      <Txt size={13} lh={1.5} color="MUT">
        후렴에서 정확한 무브가 가장 적었습니다
      </Txt>
      <BottomCTA
        primary={{ label: '후렴만 연습하기', onPress: () => (useApp.getState().set({ focusSection: '후렴', focusMove: null }), nav.press('prac')) }}
        secondary={[
          { label: '다시 추기', onPress: () => nav.press('start') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
