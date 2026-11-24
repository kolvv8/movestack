/**
 * 예시 곡 (README: 곡 이름과 숫자는 예시 값). 무브 차트가 있는 곡은 예시 곡 A뿐이다.
 * 곡 B와 C의 차트는 3단계에서 gen()으로 만든다.
 */
import { charts, levelBlocks, moveByKey, type LevelKey } from '@/data/design';

export type Song = { id: 'a' | 'b' | 'c'; title: string; bpm: number; length: string; kinds: number };

export const SONGS: Song[] = [
  { id: 'b', title: '예시 곡 B', bpm: 96, length: '약 1분 10초', kinds: 15 },
  { id: 'a', title: '예시 곡 A', bpm: 118, length: '약 1분', kinds: 24 },
  { id: 'c', title: '예시 곡 C', bpm: 140, length: '약 50초', kinds: 20 },
];

export const levelKey = (lv: number) => `Lv ${lv}` as LevelKey;

/** 레벨 차트의 숫자: 무브 수, 무브 종류, 어려운 무브(난이도 3 이상) 수와 종류, 파워 무브 */
export function chartStats(lv: number) {
  const blocks = levelBlocks(levelKey(lv));
  const hard = blocks.filter((b) => b.difficulty >= 3);
  const power = blocks.filter((b) => b.difficulty === 4);
  return {
    moves: blocks.length,
    kinds: new Set(blocks.map((b) => b.move)).size,
    hard: hard.length,
    hardKinds: new Set(hard.map((b) => b.move)).size,
    power: power.length,
    powerMoves: [...new Set(power.map((b) => b.move))],
  };
}

/** 이 레벨에 나오는 무브: 난이도가 높은 순, 차트 순서로 다섯까지 */
export function featuredMoves(lv: number, n = 5) {
  const blocks = levelBlocks(levelKey(lv));
  const seen = new Set<string>();
  return [...blocks]
    .map((b, i) => ({ ...b, i }))
    .sort((a, b) => b.difficulty - a.difficulty || a.i - b.i)
    .filter((b) => (seen.has(b.move) ? false : (seen.add(b.move), true)))
    .slice(0, n);
}

/** 무브가 예시 곡 A에서 처음 나오는 레벨과 구간 */
export function whereMove(key: string): { lv: number; section: string } | null {
  for (const lv of [1, 2, 3]) {
    const b = charts.levels[levelKey(lv)].find((x) => x.move === key);
    if (b) return { lv, section: b.section };
  }
  return null;
}

export const moveName = (key: string) => moveByKey[key]?.name ?? key;
