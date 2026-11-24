/**
 * 점수 규칙 테스트. 예시 곡 A Lv 2 데모 판정은 4,700점, 별 4개 (CLAUDE.md, 프로토타입과 같음)
 */
import fs from 'fs';
import path from 'path';

import { levelBlocks, moves, type LevelKey } from '@/data/design';
import { cue, transitionBeats } from '@/engine/cue';
import { scoreBlocks, stars, type ScoredBlock } from '@/engine/score';
import { poseOf } from '@/figures/pose';

const demo = (lv: LevelKey): ScoredBlock[] => levelBlocks(lv).map((b) => ({ difficulty: b.difficulty, section: b.section, grade: b.demoGrade ?? 'a' }));

describe('예시 곡 A 데모 판정', () => {
  it('Lv 2: 4,700점, 별 4개, 최고 콤보 5, 정확 20 근접 2 어긋남 2 놓침 1', () => {
    const r = scoreBlocks(demo('Lv 2'));
    expect(r.score).toBe(4700);
    expect(r.max).toBe(6000);
    expect(r.stars).toBe(4);
    expect(r.best).toBe(5);
    expect([r.counts.a, r.counts.b, r.counts.c, r.counts.d]).toEqual([20, 2, 2, 1]);
  });

  it('Lv 2 구간별 정확: 인트로 4/4, 벌스 6/8, 후렴 6/9, 아웃트로 4/4 (결과 화면)', () => {
    expect(scoreBlocks(demo('Lv 2')).sections).toEqual({ 인트로: [4, 4], 벌스: [6, 8], 후렴: [6, 9], 아웃트로: [4, 4] });
  });

  it('Lv 1: 2,840점, 별 5개', () => {
    const r = scoreBlocks(demo('Lv 1'));
    expect([r.score, r.stars]).toEqual([2840, 5]);
  });

  it('플레이 중에는 지금 무브 앞까지만 점수를 센다', () => {
    const blocks = demo('Lv 2');
    expect(scoreBlocks(blocks, 0).score).toBe(0);
    expect(scoreBlocks(blocks, 1).score).toBe(100); // 팔꿈치 열기, 쉬움, 정확
    expect(scoreBlocks(blocks, blocks.length).score).toBe(4700);
  });
});

describe('판정 불가', () => {
  it('점수와 만점 모두에서 빼고, 80% 미만이면 랭킹에 올리지 않는다', () => {
    const blocks = demo('Lv 2');
    const tback = blocks.findIndex((_, i) => levelBlocks('Lv 2')[i]?.move === 'tback');
    const one = blocks.map((b, i) => (i === tback ? { ...b, grade: 'u' as const } : b));
    const r = scoreBlocks(one);
    expect([r.score, r.max, r.judged, r.total, r.rankable]).toEqual([4550, 5850, 24, 25, true]);
    const many = blocks.map((b, i) => (i < 6 ? { ...b, grade: 'u' as const } : b));
    expect(scoreBlocks(many).rankable).toBe(false);
  });
});

describe('별 경계', () => {
  it.each([
    [0.9, 5],
    [0.8999, 4],
    [0.72, 4],
    [0.5, 3],
    [0.3, 2],
    [0.12, 1],
    [0.1199, 0],
  ])('비율 %d → 별 %d개', (r, n) => expect(stars(r)).toBe(n));
});

describe('원본 CORE와 같은 큐와 전환 박 수', () => {
  type Core = { POSE: Record<string, number[]>; cue: (k: string) => { text: string; short: string }; TR: (k: string, l: number) => number };
  const src = fs.readFileSync(path.join(__dirname, '../../design/design/tools/move-stack-build.js'), 'utf8');
  const CORE = new Function(src + '\nreturn CORE;')()() as Core;

  it.each(moves.map((m) => [m.key, m.name] as const))('%s %s', (key) => {
    const p = poseOf(moves.find((m) => m.key === key)!);
    const c = CORE.cue(key);
    expect([cue(p).text, cue(p).short]).toEqual([c.text, c.short]);
    for (const len of [1, 2, 3, 4]) expect(transitionBeats(p, len)).toBe(CORE.TR(key, len));
  });
});
