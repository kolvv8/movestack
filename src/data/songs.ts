/**
 * 예시 곡 (README: 곡 이름과 숫자는 예시 값).
 * - 예시 곡 A의 무브 차트는 charts.json, 곡 B와 C는 gen()으로 만든 차트다.
 *   gen()은 레벨별 기준을 따로 보지 않으므로 기준과 전환 검사를 통과한 seed를 적어 둔다 (src/__tests__/engine.test.ts가 확인한다).
 *   곡 카드의 "무브 N종"은 Lv 2 차트의 무브 종류 수와 같다.
 * - 음원은 3단계 임시 음원이다 (tools/build-audio.mjs로 만든 드럼과 베이스, 첫 박이 0초).
 */
import type { AudioSource } from 'expo-audio';

import { charts, levelBlocks, moveByKey, type ChartBlock, type LevelKey, type SectionName } from '@/data/design';
import { gen } from '@/engine/gen';

export type SongId = 'a' | 'b' | 'c';
export type Song = {
  id: SongId;
  title: string;
  bpm: number;
  length: string;
  kinds: number;
  /** gen()의 레벨별 seed. 없으면 charts.json 차트 */
  seeds?: Record<1 | 2 | 3, number>;
  audio: AudioSource;
};

export const SONGS: Song[] = [
  { id: 'b', title: '예시 곡 B', bpm: 96, length: '약 1분 10초', kinds: 15, seeds: { 1: 22862, 2: 2683, 3: 1736 }, audio: require('../../assets/audio/song-b.mp3') },
  { id: 'a', title: '예시 곡 A', bpm: 118, length: '약 1분', kinds: 24, audio: require('../../assets/audio/song-a.mp3') },
  { id: 'c', title: '예시 곡 C', bpm: 140, length: '약 50초', kinds: 20, seeds: { 1: 26522, 2: 297, 3: 19530 }, audio: require('../../assets/audio/song-c.mp3') },
];

export const songById = (id: SongId) => SONGS.find((s) => s.id === id)!;

export const levelKey = (lv: number) => `Lv ${lv}` as LevelKey;

export type SongBlock = ChartBlock & { difficulty: 1 | 2 | 3 | 4; name: string };

const cache = new Map<string, SongBlock[]>();

/** 곡의 레벨 차트 (난이도와 이름을 붙여서). Lv 4와 Lv 5는 아직 예시 곡 A에만 있다 */
export function songBlocks(id: SongId, lv: number): SongBlock[] {
  const song = songById(id);
  if (!song.seeds || lv > 3) return levelBlocks(levelKey(lv));
  const key = `${id}:${lv}`;
  let out = cache.get(key);
  if (!out) {
    out = gen(song.seeds[lv as 1 | 2 | 3], lv as 1 | 2 | 3).map((b) => ({ ...b, difficulty: moveByKey[b.move]?.difficulty ?? 1, name: moveByKey[b.move]?.name ?? b.move }));
    cache.set(key, out);
  }
  return out;
}

/** 구간별로 나눈 차트 */
export function songSections(id: SongId, lv: number) {
  const blocks = songBlocks(id, lv);
  return charts.sections.map((s) => ({ name: s.name as SectionName, blocks: blocks.filter((b) => b.section === s.name) }));
}

/** 레벨 차트의 숫자: 무브 수, 무브 종류, 어려운 무브(난이도 3 이상) 수와 종류, 파워 무브 */
export function chartStats(lv: number, id: SongId = 'a') {
  const blocks = songBlocks(id, lv);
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
export function featuredMoves(lv: number, n = 5, id: SongId = 'a') {
  const seen = new Set<string>();
  return songBlocks(id, lv)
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
