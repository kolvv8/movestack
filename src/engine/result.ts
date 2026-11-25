/**
 * 한 판의 기록과 결과 요약 (5-1 결과, 11-6 판정 불가 결과가 읽는다).
 */
import type { SectionName } from '@/data/design';
import { songBlocks, type SongId } from '@/data/songs';
import type { Difficulty } from '@/theme/tokens';

import { scoreBlocks, SECTIONS, type Grade, type ScoreResult } from '@shared/score';
import { judgeDemo, songTimeline } from './timeline';

export type RecordBlock = { move: string; name: string; difficulty: Difficulty; section: SectionName; grade: Grade };
export type PlayRecord = { songId: SongId; level: number; blocks: RecordBlock[] };

/** 엔진을 돌리지 않고 만든 데모 판정 기록 (결과 화면을 바로 열었을 때). unjudged면 판정 불가 상황 */
export function demoRecord(songId: SongId, level: number, unjudged = false): PlayRecord {
  const tl = songTimeline(songBlocks(songId, level), { unjudged });
  return { songId, level, blocks: tl.blocks.map((b) => ({ move: b.move, name: b.name, difficulty: b.difficulty, section: b.section, grade: judgeDemo(b) })) };
}

const REVIEW_ORDER: Record<Grade, number> = { d: 0, u: 1, c: 2, b: 3, a: 9 };

export type Summary = {
  r: ScoreResult;
  /** 다시 볼 무브: 나쁜 판정 먼저, 같으면 차트 순서로 둘 */
  review: (RecordBlock & { i: number })[];
  /** 정확한 무브 비율이 가장 낮은 구간 */
  weakest: SectionName;
  /** 판정 불가인 무브 */
  unjudged: RecordBlock[];
};

export function summarize(rec: PlayRecord): Summary {
  const r = scoreBlocks(rec.blocks);
  const review = rec.blocks
    .map((b, i) => ({ ...b, i }))
    .filter((b) => b.grade !== 'a')
    .sort((a, b) => REVIEW_ORDER[a.grade] - REVIEW_ORDER[b.grade] || a.i - b.i)
    .slice(0, 2);
  const weakest = SECTIONS.reduce<SectionName>((w, s) => {
    const [ok, n] = r.sections[s];
    const [wok, wn] = r.sections[w];
    return n && ok / n < (wn ? wok / wn : 1) ? s : w;
  }, SECTIONS[0]!);
  return { r, review, weakest, unjudged: rec.blocks.filter((b) => b.grade === 'u') };
}

/** 한국어 주제 조사: 받침이 있으면 "은", 없으면 "는" */
export function topic(word: string): string {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return `${word}는`;
  return (c - 0xac00) % 28 ? `${word}은` : `${word}는`;
}
