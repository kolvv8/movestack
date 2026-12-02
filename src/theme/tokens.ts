/**
 * 디자인 토큰. design/README.md "디자인 토큰"의 값이며, 앱의 모든 색, 크기, 모양은 여기서만 가져온다.
 * 색 리터럴은 이 폴더 밖에서 쓰지 않는다 (ESLint로 막음).
 */
import type { Difficulty } from '@shared/data';

/** README 색 표 (sRGB 근사 hex). 아래 "추가" 묶음은 프로토타입이 쓰는데 표에 없던 색으로, README에도 반영했다. */
export const color = {
  INK: '#171b22',
  MUT: '#535861',
  LINE: '#d4d8dd',
  CARD: '#fcfdff',
  BG: '#f3f6f9',
  ACC: '#bf2374',
  ACD: '#9c005a',
  SOFT: '#ffe7ef',
  DK: '#12161d',
  DK2: '#252930',
  DMU: '#cdd1d8',
  ACL: '#ff8cbc',
  CHIP: '#3a3d44',
  GRY: '#dadee3',
  DASH: '#9a9fa5',
  /** 디자인 보드 바탕. 앱 화면에는 쓰지 않고 웹 데모의 폰 바깥에만 쓴다 */
  BOARD: '#e8ebef',

  // 추가
  WHITE: '#ffffff',
  /** 분할 버튼 바탕 */
  SEG: '#e2e5e9',
  /** 하단바 비활성 아이콘과 이름 */
  TABOFF: '#a7abb1',
  /** 토글 꺼짐 바탕 */
  TOGGLE_OFF: '#b9bec4',
  /** 어두운 바탕 위 구분선 */
  DLINE: '#494d54',
  /** 영상 자리 줄무늬: 어두운 판 두 색, 밝은 판은 GRY와 STRIPE_L */
  STRIPE_D1: '#23272c',
  STRIPE_D2: '#1b1e24',
  STRIPE_L: '#e7eaed',
  /** 어두운 바탕 파워 무브 줄무늬 짝색 (ACL과 짝) */
  ACL2: '#e6659e',
  /** 아바타 색 */
  AV1: '#366bd3',
  AV2: '#007859',
  AV3: '#eebc4a',
  /** 플레이 화면 내 아바타 */
  ME: '#8f9298',
  /** 무브 줄의 전환 표시 */
  RED: '#ea2126',
  /** 카카오 로그인 버튼 */
  KAKAO: '#fbd530',
} as const;

export type ColorName = keyof typeof color;

/** 토큰 색에 투명도를 준다. 프로토타입의 oklch(... / a) 자리 */
export function alpha(name: ColorName, a: number): string {
  const hex = color[name].slice(1);
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** 그림자. README의 셋에 프로토타입이 쓰는 나머지를 더했다 (RN boxShadow 문자열) */
export const shadow = {
  /** 카드 */
  card: `0 16px 32px -24px ${alpha('INK', 0.5)}`,
  /** 어두운 강조 카드 */
  dark: `0 22px 36px -24px ${alpha('INK', 0.9)}`,
  /** 주 버튼: 아래쪽 눌림과 포인트 그림자 */
  primary: `inset 0 -4px 0 ${color.ACD}, 0 14px 24px -14px ${alpha('ACC', 0.9)}`,
  /** 분할 버튼의 선택 칸 */
  small: `0 6px 12px -8px ${alpha('INK', 0.6)}`,
  /** 하단바, 알림 띠 */
  float: `0 18px 30px -16px ${alpha('INK', 0.8)}`,
  /** 하단바 가운데 춤추기 원 */
  accent: `0 10px 18px -8px ${alpha('ACC', 0.9)}`,
  /** 작은 포인트 버튼의 눌림 */
  pressed: `inset 0 -3px 0 ${color.ACD}`,
  /** 선택 테두리 (밝은 바탕) */
  ring: `0 0 0 2px ${color.BG}, 0 0 0 4px ${color.ACC}`,
} as const;

/** 쓰는 글자 크기. README 목록에 큰 숫자(36~64)를 더했다. 13 미만은 타입에서 막힌다 */
export const fontSizes = [13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30, 34, 36, 44, 52, 56, 64] as const;
export type FontSize = (typeof fontSizes)[number];

/** 줄 간격 비율. 제목 1.1~1.3, 본문 1.4~1.6 (README), 숫자는 1 */
export const leadings = [1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6] as const;
export type Leading = (typeof leadings)[number];

/** 자간 (em). 프로토타입의 영문 대문자 제목에 쓰임 */
export type Tracking = 0 | 0.02 | 0.03 | 0.06;

export const font = {
  family: 'MoveStack',
  /**
   * 글꼴 본래 줄 높이 (글자 크기 배수). hhea 위 2409 + 아래 674, 한 em 2048.
   * iOS는 이보다 작은 줄 높이에서 글자를 줄 상자 아래에 붙여 윗부분이 잘리므로 Txt가 웹처럼 가운데로 내린다
   */
  natural: (2409 + 674) / 2048,
} as const;

/** 둥근 모서리. README 목록에 프로토타입의 24, 28, 30을 더했다 */
export const radius = {
  r2: 2,
  r3: 3,
  r4: 4,
  r6: 6,
  r8: 8,
  r9: 9,
  r10: 10,
  r12: 12,
  r14: 14,
  r15: 15,
  r16: 16,
  r18: 18,
  r20: 20,
  r22: 22,
  r24: 24,
  r28: 28,
  r30: 30,
  r33: 33,
  pill: 999,
} as const;

/** 간격(gap). README 목록에 프로토타입의 9, 16, 18, 20을 더했다 */
export const gaps = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 16, 18, 20] as const;
export type Gap = (typeof gaps)[number];

export const layout = {
  /** 화면 좌우 안쪽 여백 */
  padX: 20,
  /** 하단바가 있는 화면의 아래 여백 */
  tabBarSpace: 100,
  /** 안전 영역 아래에 더하는 여백 (프로토타입 아래 44 = 홈 표시줄 34 + 10) */
  bottomExtra: 10,
  /** 웹처럼 안전 영역이 없을 때 위 여백 */
  webTop: 20,
  /** 최소 터치 영역 (402 기준) */
  touch: 44,
  /** 디자인 기준 폭 (프로토타입, iPhone 16 Pro). 화면은 이 폭으로 그려 실제 폭에 맞춰 줄이거나 키운다 (theme/stage.tsx) */
  designWidth: 402,
  /** 웹에서 이 폭까지는 폰으로 보고 폭을 채운다. 더 넓으면(PC) 비율 1로 402 폰 화면을 가운데에 */
  webPhoneMax: 500,
} as const;

/** 무브 난이도 1~4 (shared/data.ts) */
export type { Difficulty };

/** 무브 난이도 색. 밝은 바탕과 어두운 바탕 (README "무브 난이도 색") */
export const difficultyColor: Record<'light' | 'dark', Record<Difficulty, { bg: ColorName; fg: ColorName; stripe?: ColorName }>> = {
  light: {
    1: { bg: 'GRY', fg: 'INK' },
    2: { bg: 'INK', fg: 'WHITE' },
    3: { bg: 'ACC', fg: 'WHITE' },
    4: { bg: 'ACC', fg: 'WHITE', stripe: 'ACD' },
  },
  dark: {
    1: { bg: 'CHIP', fg: 'WHITE' },
    2: { bg: 'WHITE', fg: 'DK' },
    3: { bg: 'ACL', fg: 'DK' },
    4: { bg: 'ACL', fg: 'DK', stripe: 'ACL2' },
  },
};

export const difficultyName: Record<Difficulty, string> = { 1: '쉬움', 2: '보통', 3: '어려움', 4: '파워' };
