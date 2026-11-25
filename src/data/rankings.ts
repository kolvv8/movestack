/**
 * 랭킹 예시 데이터 (README: 사람 이름, 점수, 순위는 예시 값). 순위 줄은 프로토타입의 예시 데이터에서 가져왔다.
 * 전체 보드는 서버에 닿으면 실제 주간 랭킹으로 바뀐다 (src/api/rankings.ts). 나머지는 5-2와 7단계에서 바꾼다.
 */
import type { ColorName } from '@/theme/tokens';

import rows from './sample/rankings.json';

export type RankRowSample = { r: number; ch: string; name: string; sub: string; val: string; chg: string; me: boolean };

export type Board = {
  kind: 'challenge' | 'stack' | 'friends' | 'global';
  /** 챌린지 보드: 머리 카드 */
  letter?: string;
  tone?: ColorName;
  title: string;
  sub?: string;
  /** 시트에서의 마감 순서 (일 수) */
  days?: number;
  ended?: boolean;
  headRight?: string;
  rule: string;
  me: { rank: string; text: string };
  cta: { label: string; to: string };
  rows: RankRowSample[];
  total: number;
};

const CH_RULE = '앱에서 춘 영상의 최고 점수로 매깁니다. 갤러리 영상은 들어가지 않습니다';
const ENDED_RULE = '끝난 챌린지의 최종 순위입니다. 더는 바뀌지 않습니다';
const R = rows as RankRowSample[][];
const UPLOAD = { label: '내 영상 올리기', to: 'nup' };
const VIEW = { label: '챌린지 보기', to: 'cpg' };

/** 보드 순서는 프로토타입과 같다: 진행 중 챌린지 6, 스택 배틀, 친구, 전체, 끝난 챌린지 3 */
export const BOARDS: Board[] = [
  { kind: 'challenge', letter: 'T', tone: 'INK', title: '예시 곡 A 챌린지', sub: 'Tushar, 5일 남음, 248명', days: 5, total: 248, rule: CH_RULE, me: { rank: '11위', text: '로아와 126점 차이' }, cta: UPLOAD, rows: R[0]! },
  { kind: 'challenge', letter: '하', tone: 'GRY', title: '하린의 챌린지', sub: '하린, 2일 남음, 36명', days: 2, total: 36, rule: CH_RULE, me: { rank: '4위', text: '민서와 62점 차이' }, cta: UPLOAD, rows: R[1]! },
  { kind: 'challenge', letter: 'T', tone: 'INK', title: '예시 곡 C 챌린지', sub: 'Tushar, 9일 남음, 410명', days: 9, total: 410, rule: CH_RULE, me: { rank: '63위', text: '상위 15%, 50위와 180점 차이' }, cta: UPLOAD, rows: R[2]! },
  { kind: 'challenge', letter: '서', tone: 'GRY', title: '서아의 챌린지', sub: '서아, 1일 남음, 24명', days: 1, total: 24, rule: CH_RULE, me: { rank: '5위', text: '민서와 112점 차이' }, cta: UPLOAD, rows: R[3]! },
  { kind: 'challenge', letter: '민', tone: 'GRY', title: '민서의 챌린지', sub: '민서, 4일 남음, 60명', days: 4, total: 60, rule: CH_RULE, me: { rank: '9위', text: '시아와 90점 차이' }, cta: UPLOAD, rows: R[4]! },
  { kind: 'challenge', letter: '유', tone: 'GRY', title: '유나의 챌린지', sub: '유나, 6일 남음, 15명', days: 6, total: 15, rule: CH_RULE, me: { rank: '2위', text: '지우와 95점 차이' }, cta: UPLOAD, rows: R[5]! },
  { kind: 'stack', title: '스택 배틀', headRight: '이번 주, 1,920명', total: 1920, rule: '끝까지 쌓은 무브 수로 매깁니다. 같으면 먼저 쌓은 사람이 위입니다', me: { rank: '5위', text: '민서와 같은 스택, 먼저 쌓은 순서' }, cta: { label: '한 판 더', to: 'bsk' }, rows: R[6]! },
  { kind: 'friends', title: '친구', headRight: '이번 주, 친구 9명', total: 9, rule: '곡마다 앱에서 춘 최고 점수를 합칩니다', me: { rank: '2위', text: '지우와 1,309점 차이' }, cta: { label: '도전', to: 'bmk' }, rows: R[7]! },
  { kind: 'global', title: '전체', headRight: '이번 주, 12,480명', total: 12480, rule: '곡마다 앱에서 춘 최고 점수를 합칩니다. 전체 랭킹 참여에 동의한 사람만 오릅니다', me: { rank: '1,284위', text: '상위 11%, 이번 주 13,060점' }, cta: { label: '추러 가기', to: 'song' }, rows: R[8]! },
  { kind: 'challenge', letter: 'T', tone: 'INK', title: '예시 곡 B 챌린지', sub: 'Tushar, 끝남, 320명', ended: true, total: 320, rule: ENDED_RULE, me: { rank: '12위', text: '지안과 50점 차이' }, cta: VIEW, rows: R[9]! },
  { kind: 'challenge', letter: '로', tone: 'GRY', title: '로아의 챌린지', sub: '로아, 끝남, 28명', ended: true, total: 28, rule: ENDED_RULE, me: { rank: '3위', text: '하린과 67점 차이' }, cta: VIEW, rows: R[10]! },
  { kind: 'challenge', letter: '다', tone: 'GRY', title: '다온의 챌린지', sub: '다온, 끝남, 44명', ended: true, total: 44, rule: ENDED_RULE, me: { rank: '9위', text: '은우와 57점 차이' }, cta: VIEW, rows: R[11]! },
];

/** 더보기 버튼 글: 11위부터 (50위 또는 끝)까지 */
export const moreLabel = (b: Board) => (b.rows.length > 10 ? `11위부터 ${Math.min(50, b.rows.length)}위까지 더보기` : null);

/** 더보기 화면 아래 안내 */
export const moreNote = (b: Board) => (b.rows.length >= 50 ? '50위까지 보여줍니다. 그 아래는 내 순위만 보입니다' : `${b.rows.length}명 모두 보였습니다`);

/** 더보기 화면 제목 */
export const boardTitle = (b: Board) => `${b.title} 순위`;

/** 시트 목록: 진행 중은 마감이 가까운 순서, 끝남은 최근에 끝난 순서 */
export const ONGOING = BOARDS.map((b, i) => ({ b, i })).filter((x) => x.b.kind === 'challenge' && !x.b.ended).sort((a, b) => (a.b.days ?? 0) - (b.b.days ?? 0));
export const ENDED = BOARDS.map((b, i) => ({ b, i })).filter((x) => x.b.ended);
