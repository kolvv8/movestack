import { ResultBody } from '@/components/ResultBody';
import { demoRecord } from '@/engine/result';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';

/** 5-1 결과. 방금 춘 한 판의 기록을 보여 준다 (기록이 없으면 고른 곡과 레벨의 데모 판정) */
export default function Result() {
  const nav = useScreen('result');
  const last = useApp((s) => s.lastPlay);
  const songId = useApp((s) => s.songId);
  const level = useApp((s) => s.level);
  return <ResultBody record={last ?? demoRecord(songId, level)} press={nav.press} back={nav.back} />;
}
