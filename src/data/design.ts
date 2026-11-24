/**
 * design/data의 JSON을 앱 타입으로 읽는다. 원본은 design/README.md "데이터 파일".
 */
import chartsJson from '../../design/data/charts.json';
import movesJson from '../../design/data/moves.json';
import screensJson from '../../design/data/screens.json';

import type { Difficulty } from '@/theme/tokens';

/** 끝 자세. 각도는 도 단위 (README "끝 자세 형식") */
export type EndPose = {
  leftUpperArm: number;
  leftForearm: number;
  rightUpperArm: number;
  rightForearm: number;
  leftThigh: number;
  leftShin: number;
  rightThigh: number;
  rightShin: number;
  lean: number;
  bob: number;
  lift: number;
  spin: number;
  yaw: number;
  pitch: number;
  roll: number;
  leftUpperArmFwd: number;
  leftForearmFwd: number;
  rightUpperArmFwd: number;
  rightForearmFwd: number;
  leftThighFwd: number;
  leftShinFwd: number;
  rightThighFwd: number;
  rightShinFwd: number;
  armSwing: number;
  legSwing: number;
  bodyRoll: number;
};

export type Move = {
  key: string;
  name: string;
  difficulty: Difficulty;
  difficultyName: string;
  pack: string;
  endPose: EndPose;
};

export type SectionName = '인트로' | '벌스' | '후렴' | '아웃트로';
export type Section = { name: SectionName; beats: number; scoreMultiplier: number };

/** 데모 판정: a 정확, b 근접, c 어긋남, d 놓침 */
export type DemoGrade = 'a' | 'b' | 'c' | 'd';
export type ChartBlock = { at: number; beats: number; move: string; section: SectionName; demoGrade?: DemoGrade };

export type LevelKey = 'Lv 1' | 'Lv 2' | 'Lv 3' | 'Lv 4' | 'Lv 5';
export type Charts = { sections: Section[]; note: string; levels: Record<LevelKey, ChartBlock[]>; pending: LevelKey[] };

export type ScreenButton = { label: string; to: string; toName: string };
export type ScreenDef = {
  key: string;
  name: string;
  dark: boolean;
  tabBar: boolean;
  flowId: string;
  group: string;
  groupN: number;
  note: string;
  buttons: ScreenButton[];
  copy: string[];
};

export const moves = movesJson as Move[];
export const moveByKey: Record<string, Move> = Object.fromEntries(moves.map((m) => [m.key, m]));
export const charts = chartsJson as Charts;
export const screens = screensJson as ScreenDef[];
export const screenByKey: Record<string, ScreenDef> = Object.fromEntries(screens.map((s) => [s.key, s]));

/** 레벨 차트의 무브 칸 (난이도를 붙여서) */
export function levelBlocks(lv: LevelKey) {
  return charts.levels[lv].map((b) => ({ ...b, difficulty: moveByKey[b.move]?.difficulty ?? 1, name: moveByKey[b.move]?.name ?? b.move }));
}

/** 레벨 차트를 구간별로 나눈다 */
export function levelSections(lv: LevelKey) {
  const blocks = levelBlocks(lv);
  return charts.sections.map((s) => ({ name: s.name, blocks: blocks.filter((b) => b.section === s.name) }));
}
