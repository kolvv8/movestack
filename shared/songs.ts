/**
 * 예시 곡 (README: 곡 이름과 숫자는 예시 값). 앱과 서버가 함께 쓴다 (서버는 곡 길이와 무브 수로 기록을 검증한다).
 * - 예시 곡 A의 무브 차트는 charts.json, 곡 B와 C는 gen()으로 만든 차트다.
 *   gen()은 레벨별 기준을 따로 보지 않으므로 기준과 전환 검사를 통과한 seed를 적어 둔다 (src/__tests__/engine.test.tsx가 확인한다).
 *   곡 카드의 "무브 N종"은 Lv 2 차트의 무브 종류 수와 같다.
 * - 음원은 앱에만 있다 (src/data/songs.ts).
 */
import { charts, levelBlocks, moveByKey, moves, type ChartBlock, type Difficulty, type LevelKey, type SectionName } from './data';
import { gen } from './gen';
import { checkTransition } from './transitions';

export type SongId = 'a' | 'b' | 'c';
export type Song = {
  id: SongId;
  title: string;
  bpm: number;
  length: string;
  kinds: number;
  /** gen()의 레벨별 seed. 없으면 charts.json 차트 */
  seeds?: Record<1 | 2 | 3, number>;
};

/** 차트 길이 (인트로 8, 벌스 16, 후렴 16, 아웃트로 8) */
export const SONG_BEATS = 48;

export const SONGS: Song[] = [
  { id: 'b', title: '예시 곡 B', bpm: 96, length: '약 1분 10초', kinds: 15, seeds: { 1: 22862, 2: 2683, 3: 1736 } },
  { id: 'a', title: '예시 곡 A', bpm: 118, length: '약 1분', kinds: 24 },
  { id: 'c', title: '예시 곡 C', bpm: 140, length: '약 50초', kinds: 20, seeds: { 1: 26522, 2: 297, 3: 19530 } },
];

export const songById = (id: SongId) => SONGS.find((s) => s.id === id)!;

export const levelKey = (lv: number) => `Lv ${lv}` as LevelKey;

export type SongBlock = ChartBlock & { difficulty: Difficulty; name: string };

const cache = new Map<string, SongBlock[]>();

/** 한 판의 길이 (초) */
export const songSeconds = (s: Pick<Song, 'bpm'>) => (SONG_BEATS * 60) / s.bpm;

/** 곡의 레벨 차트 (난이도와 이름을 붙여서). Lv 4와 Lv 5는 아직 예시 곡 A에만 있다 */
function baseBlocks(id: SongId, lv: number): SongBlock[] {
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

/**
 * 곡의 레벨 차트 (난이도와 이름을 붙여서). Lv 4와 Lv 5는 아직 예시 곡 A에만 있다.
 * noPower: 파워 무브 빼고 추기 (시작 전 확인, 설정). 서버도 같은 차트로 점수를 다시 계산한다
 */
export function songBlocks(id: SongId, lv: number, { noPower = false }: { noPower?: boolean } = {}): SongBlock[] {
  const blocks = baseBlocks(id, lv);
  return noPower ? withoutPower(blocks) : blocks;
}

/** 파워 무브 빼고 추기: 파워 무브 자리에 앞뒤와 무리 없이 이어지는 어려움(난이도 3) 무브를 넣는다 */
export function withoutPower(blocks: readonly SongBlock[]): SongBlock[] {
  const out = blocks.map((b) => ({ ...b }));
  out.forEach((b, i) => {
    if (b.difficulty !== 4) return;
    const prev = out[i - 1]?.move;
    const next = out[i + 1];
    const pick = moves.find(
      (m) => m.difficulty === 3 && (!prev || checkTransition(prev, m.key, b.beats).length === 0) && (!next || checkTransition(m.key, next.move, next.beats).length === 0),
    );
    if (pick) Object.assign(b, { move: pick.key, name: pick.name, difficulty: 3 as const });
  });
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

/** 곡 차트에서 이 무브 다음에 처음 나오는 다른 무브 (끝이면 처음으로). 무브 배우기와 무브 비교의 다음 무브 */
export function nextMoveIn(id: SongId, lv: number, key: string): string {
  const order = [...new Set(songBlocks(id, lv).map((b) => b.move))];
  const i = order.indexOf(key);
  return order[(i + 1) % order.length] ?? key;
}
