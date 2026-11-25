/**
 * 방 규칙과 주고받는 모양 (앱과 서버가 함께 쓴다).
 * - 코드: 6자리, 영문 대문자와 숫자. 헷갈리는 0, O, 1, I는 쓰지 않는다 (README 3-0 코드 입력)
 * - 한 방에 4명까지. 방장이 시작하면 3초 뒤 모두 같은 순간에 시작한다
 * - 배틀 순위: 점수, 같으면 최고 콤보가 긴 사람이 앞선다 (로비 안내 문구)
 */
export const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 6;
export const MAX_PLAYERS = 4;
export const START_DELAY_MS = 3000;

export const isRoomCode = (s: string) => s.length === ROOM_CODE_LENGTH && [...s].every((c) => ROOM_CHARS.includes(c));

/** rand는 0 이상 1 미만 (서버는 crypto 난수를 쓴다) */
export const makeRoomCode = (rand: () => number) => Array.from({ length: ROOM_CODE_LENGTH }, () => ROOM_CHARS[Math.floor(rand() * ROOM_CHARS.length)]).join('');

export type RoomStatus = 'open' | 'playing' | 'finished' | 'closed';

export type RoomMember = {
  userId: string;
  /** 방에서 쓸 이름 */
  name: string;
  host: boolean;
  ready: boolean;
  /** 지금 로비에 연결돼 있는가 */
  online: boolean;
  /** 이번 판에 참가하는가 (시작할 때 방장과 준비한 사람) */
  inRound: boolean;
  /** 이번 판 결과 (곡이 끝나 기록을 올리면 채워진다) */
  score: number | null;
  bestCombo: number | null;
  stars: number | null;
  grades: string | null;
};

export type RoomState = {
  code: string;
  songId: string;
  level: number;
  mode: 'score';
  status: RoomStatus;
  maxPlayers: number;
  /** 시작 시각 (서버 시계, epoch ms). 시작 전이면 null */
  startAt: number | null;
  members: RoomMember[];
};

/** 서버 → 앱 WebSocket 메시지 */
export type ServerMessage = { t: 'state'; state: RoomState } | { t: 'start'; startAt: number; players: string[] } | { t: 'pong'; c: number; s: number } | { t: 'error'; code: string };

/** 앱 → 서버 WebSocket 메시지 (방 동작은 REST로, WebSocket은 인증, 출석과 시계 맞추기만) */
export type ClientMessage = { t: 'auth'; token: string } | { t: 'ping'; c: number };

/** 배틀 순위 (점수, 같으면 최고 콤보) */
export function battleOrder<T extends { score: number | null; bestCombo: number | null }>(xs: readonly T[]): T[] {
  return xs.filter((x) => x.score != null).sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || (b.bestCombo ?? 0) - (a.bestCombo ?? 0));
}
