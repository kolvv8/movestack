/**
 * 무브 차트 만들기. design/design/tools/move-stack-build.js의 gen(seed, lv)와 grade()를 그대로 옮겼다.
 * 같은 seed와 레벨이면 원본과 같은 차트가 나온다 (src/__tests__/engine.test.ts가 비교한다).
 * 예시 곡 B와 C의 차트를 만든다. 원본 gen()은 레벨별 기준을 따로 보지 않으므로,
 * 기준(transitions.ts)을 통과하는 seed를 골라 곡 데이터(songs.ts)에 적어 둔다.
 */
import { moves, type ChartBlock, type DemoGrade, type SectionName } from '@/data/design';
import { poseOf } from '@/figures/pose';
import type { Difficulty } from '@/theme/tokens';

const SECTION_NAMES: SectionName[] = ['인트로', '벌스', '후렴', '아웃트로'];
/** 구간 박 수와 세기 (1 조용함, 2 보통, 3 고조) */
const PLAN: [number, 1 | 2 | 3][] = [
  [8, 1],
  [16, 2],
  [16, 3],
  [8, 1],
];
/** 레벨과 구간 세기마다 난이도 1, 2, 3을 뽑을 확률 (나머지는 난이도 4) */
const WEIGHTS: Record<1 | 2 | 3, [number, number, number][]> = {
  1: [
    [0.7, 0.3, 0],
    [0.35, 0.55, 0.1],
    [0.2, 0.55, 0.25],
  ],
  2: [
    [0.4, 0.5, 0.1],
    [0.1, 0.5, 0.35],
    [0.05, 0.35, 0.45],
  ],
  3: [
    [0.1, 0.4, 0.4],
    [0, 0.25, 0.5],
    [0, 0.1, 0.5],
  ],
};

/** 데모 판정: 어려운 무브일수록 놓치기 쉽다 */
export function demoGradeFor(d: Difficulty, x: number): DemoGrade {
  if (d === 4) return x < 8 ? 'd' : x < 28 ? 'c' : x < 54 ? 'b' : 'a';
  if (d === 3) return x < 8 ? 'c' : x < 32 ? 'b' : 'a';
  if (d === 2) return x < 12 ? 'b' : 'a';
  return x < 3 ? 'b' : 'a';
}

const POOL: Record<Difficulty, string[]> = { 1: [], 2: [], 3: [], 4: [] };
moves.forEach((m) => POOL[m.difficulty].push(m.key));
const LIFT: Record<string, number> = Object.fromEntries(moves.map((m) => [m.key, poseOf(m)[10] ?? 0]));

/** seed와 레벨(1~3)로 48박 차트를 만든다 */
export function gen(seed: number, lv: 1 | 2 | 3): ChartBlock[] {
  let a = (seed * 9301 + lv * 49297 + 233280) >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const W = WEIGHTS[lv];
  const maxHard = lv === 3 ? 3 : 2;
  const out: ChartBlock[] = [];
  let at = 0;
  let prev = '';
  let hard = 0;
  PLAN.forEach(([beats, en], si) => {
    let left = beats;
    while (left > 0) {
      let len = lv === 1 ? (en === 1 && rnd() < 0.5 ? 4 : 2) : lv === 2 ? (en >= 2 && rnd() < 0.15 ? 1 : 2) : rnd() < (en >= 2 ? 0.4 : 0.25) ? 1 : 2;
      if (len === 2 && left >= 3 && rnd() < 0.25) len = 3;
      len = Math.min(len, left);
      const reps = len === 1 && left >= 2 ? 2 : 1;
      for (let r = 0; r < reps; r++) {
        const w = W[en - 1]!;
        const x = rnd();
        let d: Difficulty = x < w[0] ? 1 : x < w[0] + w[1] ? 2 : x < w[0] + w[1] + w[2] ? 3 : 4;
        if (d === 4 && len < 2) d = 3;
        if (hard >= maxHard && d >= 3) d = 2;
        const pool = POOL[d];
        let k = '';
        let tries = 0;
        do {
          k = pool[Math.floor(rnd() * pool.length)]!;
          tries++;
        } while ((k === prev || ((LIFT[k] ?? 0) > 0 && (en < 3 || len < 2))) && tries < 16);
        hard = d >= 3 ? hard + 1 : 0;
        prev = k;
        out.push({ at, beats: len, move: k, section: SECTION_NAMES[si]!, demoGrade: demoGradeFor(d, Math.floor(rnd() * 100)) });
        at += len;
        left -= len;
      }
    }
  });
  return out;
}
