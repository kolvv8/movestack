/**
 * 무브 사이 전환 검사와 레벨별 기준. design/design/tools/transition-check.mjs의 state(), check()를 옮기고,
 * README "무브 차트 만들기 규칙"의 레벨별 기준(2026-11-19)을 더했다.
 */
import { moveByKey } from '@/data/design';
import { poseOf } from '@/figures/pose';

const FLOOR = new Set(['floor', 'kickout', 'sixstep', 'windmill', 'freeze', 'hstand', 'hspin', 'knee']);
const LOW = new Set(['down', 'lunge']);
const TURN = new Set(['spin', 'tback', 'dturn', 'jturn', 'windmill', 'hspin', 'sixstep']);
/** 서서 시작해 바닥에서 끝나는 무브 */
const DROP = new Set(['floor', 'knee', 'kickout', 'sixstep']);

type MoveState = { k: string; lvl: 0 | 1 | 2; air: boolean; face: 'front' | 'side' | 'back'; inv: boolean };

const pose = (k: string) => poseOf(moveByKey[k]!);

export function moveState(k: string): MoveState {
  const p = pose(k);
  const yaw = ((Math.round(p[12] ?? 0) % 360) + 360) % 360;
  return {
    k,
    lvl: FLOOR.has(k) ? 2 : LOW.has(k) ? 1 : 0,
    air: (p[10] ?? 0) > 0,
    face: yaw > 135 && yaw < 225 ? 'back' : yaw > 45 && yaw < 315 ? 'side' : 'front',
    inv: Math.abs(p[14] ?? 0) >= 90,
  };
}

/** 앞 무브 a에서 박 수 len인 무브 b로 넘어갈 때 걸리는 문제. 없으면 빈 목록 */
export function checkTransition(a: string, b: string, len: number): string[] {
  const A = moveState(a);
  const B = moveState(b);
  const out: string[] = [];
  if (a === b) out.push('같은 무브 연속');
  if (A.lvl === 0 && B.lvl === 2 && !DROP.has(b) && A.k !== 'down') out.push('서기에서 바로 바닥 파워 무브');
  if (A.lvl === 0 && B.lvl === 2 && len < 2) out.push('바닥으로 내려가는데 1박');
  if (A.lvl === 2 && B.lvl === 0 && len < 2) out.push('바닥에서 일어나는데 1박');
  if (A.lvl === 2 && B.air) out.push('바닥에서 바로 점프');
  if (A.air && B.lvl === 2 && len < 2) out.push('착지 직후 바닥 무브 1박');
  if (A.air && B.air) out.push('점프 연속');
  if (A.face === 'back' && B.face === 'front' && !TURN.has(b) && len < 2) out.push('뒤에서 정면으로 1박');
  if (A.inv && B.lvl === 0) out.push('뒤집힌 자세에서 바로 서기');
  if (A.inv && B.air) out.push('뒤집힌 자세에서 점프');
  return out;
}

export type RuleBlock = { move: string; beats: number; section: string };

/** 차트의 무리한 연결 */
export function badTransitions(blocks: readonly RuleBlock[]): string[] {
  const out: string[] = [];
  for (let i = 1; i < blocks.length; i++) {
    const a = blocks[i - 1]!;
    const b = blocks[i]!;
    const v = checkTransition(a.move, b.move, b.beats);
    if (v.length) out.push(`${a.move} → ${b.move}(${b.beats}박): ${v.join(', ')}`);
  }
  return out;
}

/**
 * 레벨별 기준 (README, 2026-11-19).
 * - Lv 1: 난이도 1과 2, 2박과 4박만. 서서 정면을 본다. 점프와 뒤돌기 없음
 * - Lv 2: 1박에서 3박. 뒤돌기, 스핀, 점프 턴은 하나씩까지. 바닥 무브 없음 (파워 무브는 점프 턴만)
 * - Lv 3: 파워 무브는 후렴의 프리즈 하나와 턴(더블 턴, 점프 턴) 두 개까지
 */
export function levelRuleProblems(blocks: readonly RuleBlock[], lv: number): string[] {
  const out: string[] = [];
  const d = (k: string) => moveByKey[k]?.difficulty ?? 1;
  const count = (keys: string[]) => blocks.filter((b) => keys.includes(b.move)).length;
  if (lv === 1) {
    for (const b of blocks) {
      const p = pose(b.move);
      if (d(b.move) > 2) out.push(`${b.move}: 난이도 ${d(b.move)}`);
      if (b.beats !== 2 && b.beats !== 4) out.push(`${b.move}: ${b.beats}박`);
      if ((p[10] ?? 0) > 0) out.push(`${b.move}: 점프`);
      if (Math.abs(p[11] ?? 0) >= 1 || Math.abs(p[12] ?? 0) >= 45 || FLOOR.has(b.move)) out.push(`${b.move}: 정면에서 서서 하는 무브가 아님`);
    }
  }
  if (lv === 2) {
    for (const b of blocks) {
      if (b.beats < 1 || b.beats > 3) out.push(`${b.move}: ${b.beats}박`);
      if (FLOOR.has(b.move)) out.push(`${b.move}: 바닥 무브`);
      if (d(b.move) === 4 && b.move !== 'jturn') out.push(`${b.move}: 파워 무브`);
    }
    for (const k of ['tback', 'spin', 'jturn']) if (count([k]) > 1) out.push(`${k}: ${count([k])}번`);
  }
  if (lv === 3) {
    for (const b of blocks) {
      if (d(b.move) === 4 && !['freeze', 'dturn', 'jturn'].includes(b.move)) out.push(`${b.move}: Lv 3에 없는 파워 무브`);
      if (b.move === 'freeze' && b.section !== '후렴') out.push('프리즈가 후렴 밖에 있음');
    }
    if (count(['freeze']) > 1) out.push(`프리즈 ${count(['freeze'])}번`);
    if (count(['dturn', 'jturn']) > 2) out.push(`턴 ${count(['dturn', 'jturn'])}번`);
  }
  return out;
}
