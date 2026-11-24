import { create } from 'zustand';

import type { Level } from '@/components/Controls';

export type Role = 'fan' | 'creator';

/**
 * 실패 상황 흉내 (README "오류와 빈 상태"의 상황 칩).
 * 실제 앱에서는 조건이 생길 때 나오고, 개발 메뉴에서 골라 흐름을 볼 수 있다.
 * body: 전신 인식 실패, analysis: 영상 분석 실패, unjudged: 판정 불가 있음
 */
export type Failure = 'none' | 'body' | 'analysis' | 'unjudged';

type AppState = {
  role: Role;
  /** 곡을 한 번 끝까지 춘 기록이 있는가. 없으면 챌린지, 랭킹, MY 탭이 빈 상태로 열린다 */
  hasRecord: boolean;
  failure: Failure;
  /** 방 링크로 들어온 게스트 */
  invited: boolean;
  /** 받은 도전으로 들어온 1대1 모드 */
  duel: boolean;
  /** 무브 차트에서 고른 레벨. 첫 실행 첫 곡은 Lv 1 */
  level: Level;
  /** 플레이를 끝까지 빨리 보기 (개발용, 16박에서 끝냄) */
  quick: boolean;
  /** 고른 곡 */
  songId: 'a' | 'b' | 'c';
  /** 준비 중 화면에서 보여 줄 레벨 (Lv 4 또는 Lv 5를 눌렀을 때) */
  lockedLevel: 4 | 5;
  /** 파워 무브 빼고 추기 (시작 전 확인, 설정) */
  noPower: boolean;
  /** 결과와 차트에서 고른 무브와 구간 (무브 배우기, 무브 비교, 구간 연습이 읽는다) */
  focusMove: string | null;
  focusSection: '인트로' | '벌스' | '후렴' | '아웃트로' | null;
  /** 랭킹에서 보는 보드 (순위 더보기도 이어받는다), 챌린지 탭이 기억하는 챌린지, 고르기 창 */
  rankBoard: number;
  rankChallenge: number;
  rankSheet: boolean;
  rankSheetTab: 0 | 1;
  set: (patch: Partial<Omit<AppState, 'set' | 'reset'>>) => void;
  reset: () => void;
};

const initial = {
  role: 'fan' as Role,
  hasRecord: false,
  failure: 'none' as Failure,
  invited: false,
  duel: false,
  level: 2 as Level,
  quick: false,
  songId: 'a' as const,
  lockedLevel: 4 as const,
  noPower: false,
  focusMove: null as string | null,
  focusSection: null as '인트로' | '벌스' | '후렴' | '아웃트로' | null,
  rankBoard: 0,
  rankChallenge: 0,
  rankSheet: false,
  rankSheetTab: 0 as 0 | 1,
};

export const useApp = create<AppState>((set) => ({
  ...initial,
  set: (patch) => set(patch),
  reset: () => set(initial),
}));

export const app = () => useApp.getState();
