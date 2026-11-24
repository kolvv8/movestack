/**
 * 점수 규칙 (README "점수").
 * - 무브 점수: 정확 100, 근접 60, 어긋남 20, 놓침 0
 * - 난이도 배수: 쉬움 1, 보통 1.5, 어려움 2, 파워 무브 3. 후렴 구간은 2배
 * - 콤보: 정확이 이어진 수. 정확이 아니면 0
 * - 판정 불가: 점수와 만점 모두에서 뺀다. 판정된 무브가 80% 미만이면 챌린지 랭킹에 올리지 않는다
 * - 별: 얻은 점수 / 만점이 0.9 이상 5개, 0.72 이상 4개, 0.5 이상 3개, 0.3 이상 2개, 0.12 이상 1개
 */
import type { DemoGrade, SectionName } from '@/data/design';
import type { Difficulty } from '@/theme/tokens';

export type Grade = DemoGrade | 'u';

export const POINTS: Record<DemoGrade, number> = { a: 100, b: 60, c: 20, d: 0 };
export const DIFFICULTY_MUL: Record<Difficulty, number> = { 1: 1, 2: 1.5, 3: 2, 4: 3 };
export const GRADE_NAME: Record<Grade, string> = { a: '정확', b: '근접', c: '어긋남', d: '놓침', u: '판정 불가' };
export const SECTIONS: SectionName[] = ['인트로', '벌스', '후렴', '아웃트로'];

export type ScoredBlock = { difficulty: Difficulty; section: SectionName; grade: Grade };

export const multiplier = (b: Pick<ScoredBlock, 'difficulty' | 'section'>) => DIFFICULTY_MUL[b.difficulty] * (b.section === '후렴' ? 2 : 1);

export function stars(ratio: number): number {
  return ratio >= 0.9 ? 5 : ratio >= 0.72 ? 4 : ratio >= 0.5 ? 3 : ratio >= 0.3 ? 2 : ratio >= 0.12 ? 1 : 0;
}

export type ScoreResult = {
  score: number;
  max: number;
  ratio: number;
  stars: number;
  combo: number;
  best: number;
  counts: Record<Grade, number>;
  /** 구간별 [정확, 판정된 무브] */
  sections: Record<SectionName, [number, number]>;
  judged: number;
  total: number;
  /** 판정된 무브가 80% 이상이라 챌린지 랭킹에 올릴 수 있는가 */
  rankable: boolean;
};

/** 무브 칸들의 점수를 매긴다. upTo를 주면 그 앞까지만 (플레이 중 점수) */
export function scoreBlocks(blocks: readonly ScoredBlock[], upTo = blocks.length): ScoreResult {
  let score = 0;
  let max = 0;
  let combo = 0;
  let best = 0;
  const counts: Record<Grade, number> = { a: 0, b: 0, c: 0, d: 0, u: 0 };
  const sections = Object.fromEntries(SECTIONS.map((s) => [s, [0, 0]])) as Record<SectionName, [number, number]>;
  blocks.forEach((b, i) => {
    if (b.grade === 'u') {
      if (i < upTo) counts.u++;
      return;
    }
    const mul = multiplier(b);
    max += 100 * mul;
    if (i >= upTo) return;
    score += POINTS[b.grade] * mul;
    counts[b.grade]++;
    combo = b.grade === 'a' ? combo + 1 : 0;
    best = Math.max(best, combo);
    sections[b.section][1]++;
    if (b.grade === 'a') sections[b.section][0]++;
  });
  const ratio = max ? score / max : 0;
  const judged = blocks.length - blocks.filter((b) => b.grade === 'u').length;
  return { score: Math.round(score), max, ratio, stars: stars(ratio), combo, best, counts, sections, judged, total: blocks.length, rankable: judged / blocks.length >= 0.8 };
}
