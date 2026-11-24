/**
 * 무브 큐 문구와 전환 박 수. design/design/tools/move-stack-build.js의 CORE cue(), TR()을 옮겼다.
 */
import type { Pose } from '@/figures/pose';

const at = (p: Pose, i: number) => p[i] ?? 0;

export type Cue = { icons: string[]; text: string; short: string };

/** 회전, 점프, 바닥, 뒤집기, 보는 방향을 알려 주는 짧은 문구 */
export function cue(p: Pose): Cue {
  const ic: string[] = [];
  const t: string[] = [];
  const sp = at(p, 11);
  const up = at(p, 10) > 0;
  if (up) ic.push('up');
  if (Math.abs(sp) >= 1) {
    ic.push(sp > 0 ? 'turnR' : 'turnL');
    t.push((sp > 0 ? '오른쪽' : '왼쪽') + (up ? ' 점프 턴' : Math.abs(sp) >= 2 ? ' 두 바퀴' : ' 한 바퀴'));
  } else if (up) t.push('점프');
  if (Math.abs(at(p, 14)) >= 100) {
    ic.push('down');
    t.push('뒤집기');
  } else if (at(p, 13) >= 40) {
    ic.push('down');
    t.push('바닥');
  }
  if (Math.abs(sp) < 1) {
    if (Math.abs(at(p, 12)) >= 150) {
      ic.push('turnR');
      t.push('뒤돌기');
    } else if (Math.abs(at(p, 12)) >= 60) {
      ic.push(at(p, 12) > 0 ? 'right' : 'left');
      t.push(at(p, 12) > 0 ? '오른쪽 보기' : '왼쪽 보기');
    }
  }
  return { icons: ic.slice(0, 2), text: t.slice(0, 2).join(', '), short: t[0] ?? '' };
}

/** 무브 안에서 다음 자세로 옮겨 가는 박 수 (나머지는 유지). 큰 동작은 2박까지 */
export function transitionBeats(p: Pose, len: number): number {
  const big = Math.abs(at(p, 11)) >= 1 || at(p, 10) > 0 || Math.abs(at(p, 14)) >= 100 || at(p, 13) >= 40;
  return len >= 2 ? Math.min(len - 1, big ? 2 : 1) : 1;
}
