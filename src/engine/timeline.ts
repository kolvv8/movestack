/**
 * 한 판의 타임라인: 무브 칸(타임라인 박 위치), 곡으로 옮기는 토막, 전체 박 수.
 * - 곡 한 판: 차트 그대로
 * - 구간 연습: 한 무브 4번, 앞뒤 무브와 이어서 2번, 구간 전체 1번
 * 데모 판정(판정 불가 상황, 연습 빠르기)도 여기서 정한다. 4단계에서 카메라 판정으로 바꾼다.
 */
import type { SectionName } from '@/data/design';
import type { SongBlock } from '@/data/songs';
import { moveByKey } from '@/data/design';
import { poseOf } from '@/figures/pose';
import type { Difficulty } from '@/theme/tokens';

import type { Segment } from './clock';
import type { Grade } from '@shared/score';

export type PlayBlock = {
  at: number;
  beats: number;
  move: string;
  name: string;
  difficulty: Difficulty;
  section: SectionName;
  /** 데모 판정 (원래 빠르기 기준) */
  grade: Grade;
  /** 원래 차트에서의 번호 (구간 연습에서 같은 무브를 알아본다) */
  src: number;
};

export type Timeline = { blocks: PlayBlock[]; segments: Segment[]; total: number };

/**
 * 끝 자세를 읽기 어려운 무브: 뒤를 보거나(몸 방향 150도 이상) 뒤집힌(120도 이상) 끝 자세.
 * README "점수": 이런 무브는 끝 자세만 판정하고, 끝 자세도 못 읽으면 판정 불가
 */
export function hardToRead(move: string): boolean {
  const p = poseOf(moveByKey[move]!);
  return Math.abs(p[12] ?? 0) >= 150 || Math.abs(p[14] ?? 0) >= 120;
}

/** 곡 한 판. unjudged면 끝 자세를 읽기 어려운 첫 무브를 판정 불가로 둔다 (상황 "판정 불가 있음") */
export function songTimeline(blocks: readonly SongBlock[], { unjudged = false }: { unjudged?: boolean } = {}): Timeline {
  const u = unjudged ? blocks.findIndex((b) => hardToRead(b.move)) : -1;
  const out: PlayBlock[] = blocks.map((b, i) => ({
    at: b.at,
    beats: b.beats,
    move: b.move,
    name: b.name,
    difficulty: b.difficulty,
    section: b.section,
    grade: i === u ? 'u' : (b.demoGrade ?? 'a'),
    src: i,
  }));
  const total = out.reduce((n, b) => Math.max(n, b.at + b.beats), 0);
  return { blocks: out, segments: [{ at: 0, song: 0, beats: total }], total };
}

export type PracticeKind = 'repeat' | 'link' | 'section';

/**
 * 구간 연습 타임라인. sel은 구간 안에서 고른 무브 번호.
 * - repeat: 그 무브 4번 반복
 * - link: 앞 무브, 그 무브, 다음 무브를 이어서 2번
 * - section: 구간 전체 한 번
 */
export function practiceTimeline(blocks: readonly SongBlock[], section: SectionName, sel: number, kind: PracticeKind): Timeline {
  const base = songTimeline(blocks).blocks;
  const inSection = base.filter((b) => b.section === section);
  const pick = inSection[Math.max(0, Math.min(sel, inSection.length - 1))]!;
  let piece: PlayBlock[];
  let reps: number;
  if (kind === 'repeat') {
    piece = [pick];
    reps = 4;
  } else if (kind === 'link') {
    piece = base.slice(Math.max(0, pick.src - 1), pick.src + 2);
    reps = 2;
  } else {
    piece = inSection;
    reps = 1;
  }
  const from = piece[0]!.at;
  const len = piece.reduce((n, b) => Math.max(n, b.at + b.beats), 0) - from;
  const out: PlayBlock[] = [];
  const segments: Segment[] = [];
  for (let r = 0; r < reps; r++) {
    segments.push({ at: r * len, song: from, beats: len });
    for (const b of piece) out.push({ ...b, at: r * len + (b.at - from) });
  }
  return { blocks: out, segments, total: len * reps };
}

const BETTER: Record<Grade, Grade> = { d: 'c', c: 'b', b: 'a', a: 'a', u: 'u' };

/**
 * 데모 판정. 원래 빠르기에서는 차트의 데모 판정 그대로이고, 구간 연습에서 느리게 추면
 * 85%는 한 단계, 70%는 두 단계 나아진다 (놓침 → 어긋남 → 근접 → 정확)
 */
export function judgeDemo(b: Pick<PlayBlock, 'grade'>, rate = 1): Grade {
  let g = b.grade;
  const steps = rate <= 0.7 ? 2 : rate <= 0.85 ? 1 : 0;
  for (let i = 0; i < steps; i++) g = BETTER[g];
  return g;
}

const WORSE: Record<Grade, Grade> = { a: 'b', b: 'c', c: 'd', d: 'd', u: 'u' };

/** 글자 seed로 0 이상 1 미만 수를 차례로 내는 함수 (FNV-1a 해시 + mulberry32) */
function seeded(seed: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193);
  let s = h >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 배틀의 데모 판정을 사람마다 조금 다르게. 같은 데모 판정이면 모두 같은 점수로 비기므로,
 * 무브마다 25%는 한 단계 낫게, 10%는 한 단계 못하게 바꾼다 (판정 불가는 그대로). 예시 곡 A Lv 2에서 대개 4,000에서 5,200점
 * seed(사람과 판)가 같으면 결과도 같다. 4단계에서 카메라 판정이 들어오면 쓰지 않는다
 */
export function varyDemo(tl: Timeline, seed: string): Timeline {
  const rnd = seeded(seed);
  const blocks = tl.blocks.map((b) => {
    const x = rnd();
    const grade = x < 0.25 ? BETTER[b.grade] : x < 0.35 ? WORSE[b.grade] : b.grade;
    return grade === b.grade ? b : { ...b, grade };
  });
  return { ...tl, blocks };
}

/** 지금 박이 든 무브 번호 */
export function blockAt(blocks: readonly { at: number }[], beat: number): number {
  let i = 0;
  while (i < blocks.length - 1 && blocks[i + 1]!.at <= beat) i++;
  return i;
}
