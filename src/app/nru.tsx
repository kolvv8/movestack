import { ResultBody } from '@/components/ResultBody';
import { demoRecord } from '@/engine/result';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';

/**
 * 11-6 결과, 판정 불가 있음. 뒤를 보거나 뒤집히는 무브는 끝 자세만 판정하고, 끝 자세도 못 읽으면 판정 불가로 두고 점수와 만점에서 뺀다.
 * 예시 곡 A Lv 2에서 뒤돌기를 빼면 4,550점(만점 5,850), 별 4개, 벌스 5/7 (README, src/__tests__/score.test.ts)
 */
export default function ResultUnjudged() {
  const nav = useScreen('nru');
  const last = useApp((s) => s.lastPlay);
  const songId = useApp((s) => s.songId);
  const level = useApp((s) => s.level);
  return <ResultBody record={last ?? demoRecord(songId, level, true)} press={nav.press} back={nav.back} />;
}
