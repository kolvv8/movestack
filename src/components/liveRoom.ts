/**
 * 방 상태(서버)를 로비와 배틀 결과 화면의 모양으로 바꾼다. 방에 들어가 있지 않으면 화면은 예시 데이터를 쓴다.
 * 문구는 예시 화면과 같은 틀이다 (영어판은 en.ts의 틀 문구).
 */
import type { Player, Ranked } from '@/components/Battle';
import { songBlocks, songById, type SongId } from '@/data/songs';
import { josa } from '@/i18n/josa';
import { battleOrder, type RoomMember, type RoomState } from '@shared/room';
import { multiplier, POINTS, type Grade } from '@shared/score';
import type { ColorName } from '@/theme/tokens';

const TONES: ColorName[] = ['AV1', 'AV2', 'AV3'];

/** 멤버를 화면의 참가자로: 나는 "나"(ACC), 다른 사람은 들어온 순서대로 아바타 색 */
export function players(state: RoomState, meId: string | null): Map<string, Player> {
  const out = new Map<string, Player>();
  let n = 0;
  for (const m of state.members) {
    if (m.userId === meId) out.set(m.userId, { letter: '나', name: '나', tone: 'ACC' });
    else out.set(m.userId, { letter: [...m.name][0] ?? '?', name: m.name, tone: TONES[n++ % TONES.length]! });
  }
  return out;
}

export type LobbyView = {
  code: string;
  host: boolean;
  players: { p: Player; status: string; ready: boolean }[];
  cta: string;
  note?: string;
  songId: SongId;
  level: number;
};

/** 로비: 방장은 시작하기, 게스트는 준비됐어요. 안내 문구는 예시와 같은 틀 */
export function lobbyView(state: RoomState, meId: string | null): LobbyView {
  const ps = players(state, meId);
  const me = state.members.find((m) => m.userId === meId);
  const host = state.members.find((m) => m.host);
  const isHost = !!me?.host;
  const status = (m: RoomMember) => (m.host ? '방장, 준비 완료' : m.ready ? '준비 완료' : m.userId === meId ? '게스트, 준비 중' : '자리 잡는 중');
  const waiting = state.members.filter((m) => !m.ready);
  const count = state.members.length - waiting.length;
  const note = isHost
    ? waiting[0]
      ? `${josa(waiting[0].name, '이', '가')} 자리를 잡는 중입니다. 지금 시작하면 ${count}명으로 진행됩니다`
      : undefined
    : host
      ? `준비됐어요를 누르면 방장 ${josa(host.name, '이', '가')} 시작할 수 있습니다`
      : undefined;
  return {
    code: state.code,
    host: isHost,
    players: state.members.map((m) => ({ p: ps.get(m.userId)!, status: status(m), ready: m.ready })),
    cta: isHost ? '시작하기' : '준비됐어요',
    note,
    songId: state.songId as SongId,
    level: state.level,
  };
}

export type ResultView = {
  code: string;
  ranked: Ranked[];
  /** 순위 (점수와 최고 콤보가 모두 같으면 같은 순위) */
  ranks: number[];
  winner: Ranked | null;
  sub: string;
  tip: string | null;
  hostName: string | null;
};

/** 1위와 갈린 곳: 1위가 나보다 많이 얻은 무브 두 개 */
function gapTip(songId: SongId, level: number, winner: string, mine: string): string | null {
  const blocks = songBlocks(songId, level);
  if (winner.length !== blocks.length || mine.length !== blocks.length) return null;
  const pts = (g: string) => (g === 'u' ? 0 : POINTS[g as Exclude<Grade, 'u'>]);
  const gaps = blocks
    .map((b, i) => ({ name: b.name, gap: (pts(winner[i]!) - pts(mine[i]!)) * multiplier(b) }))
    .filter((x) => x.gap > 0)
    .sort((a, b) => b.gap - a.gap);
  const names = [...new Set(gaps.map((g) => g.name))].slice(0, 2);
  if (!names.length) return null;
  return names.length === 1 ? `${names[0]}에서 점수 차이가 났습니다` : `${josa(names[0]!, '과', '와')} ${names[1]}에서 점수 차이가 났습니다`;
}

/** 배틀 결과: 결과를 낸 참가자를 점수(같으면 최고 콤보) 순으로. 나머지는 곡이 끝나는 대로 들어온다 */
export function resultView(state: RoomState, meId: string | null): ResultView {
  const ps = players(state, meId);
  const done = battleOrder(state.members.filter((m) => m.inRound));
  const ranked: Ranked[] = done.map((m) => ({ p: ps.get(m.userId)!, score: m.score ?? 0, stars: m.stars ?? 0, combo: m.bestCombo ?? 0, me: m.userId === meId }));
  const song = songById(state.songId as SongId);
  const winner = done[0];
  const mine = state.members.find((m) => m.userId === meId);
  const tip = winner && mine && winner.userId !== meId && winner.grades && mine.grades ? gapTip(song.id, state.level, winner.grades, mine.grades) : null;
  const ranks = ranked.map((r, i) => {
    let j = i;
    while (j > 0 && ranked[j - 1]!.score === r.score && ranked[j - 1]!.combo === r.combo) j--;
    return j + 1;
  });
  return {
    code: state.code,
    ranked,
    ranks,
    winner: ranked[0] ?? null,
    sub: `${song.title}, Lv ${state.level}, 점수 배틀`,
    tip,
    hostName: state.members.find((m) => m.host)?.name ?? null,
  };
}
