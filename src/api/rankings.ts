import { useEffect, useState } from 'react';

import type { Board, RankRowSample } from '@/data/rankings';
import { BOARDS } from '@/data/rankings';

import { api } from './client';
import { useSession } from './session';

type ServerRow = { rank: number; userId: string; name: string; score: number; songs: number; change: number | 'new'; me: boolean };
export type OverallRanking = { week: string; total: number; rows: ServerRow[]; me: { rank: number | null; score: number; songs: number } | null };

const fmt = (n: number) => n.toLocaleString('en-US');
const change = (c: ServerRow['change']) => (c === 'new' ? '새로' : c > 0 ? `+${c}` : c < 0 ? String(c) : '');

/** 서버의 주간 전체 랭킹을 랭킹 화면의 보드 모양으로 바꾼다 (모양과 문구는 예시 보드와 같다) */
export function toGlobalBoard(r: OverallRanking): Board {
  const sample = BOARDS.find((b) => b.kind === 'global')!;
  const rows: RankRowSample[] = r.rows.map((x) => ({ r: x.rank, ch: [...x.name][0] ?? '?', name: x.name, sub: `이번 주 ${x.songs}곡`, val: fmt(x.score), chg: change(x.change), me: x.me }));
  const me = r.me;
  const text = me?.rank && me.rank > 1 && r.total > 0 ? `상위 ${Math.max(1, Math.round((me.rank / r.total) * 100))}%, 이번 주 ${fmt(me.score)}점` : `이번 주 ${fmt(me?.score ?? 0)}점`;
  return { ...sample, headRight: `이번 주, ${fmt(r.total)}명`, total: r.total, rows, me: { rank: me?.rank ? `${fmt(me.rank)}위` : '-', text } };
}

/**
 * 랭킹 보드. 전체 보드는 서버에 닿으면 실제 주간 랭킹으로 바꾸고, 닿지 못하면 예시 보드를 그대로 쓴다.
 * 챌린지, 스택 배틀, 친구 보드는 5-2와 7단계 전까지 예시 데이터다.
 */
export function useBoards(): Board[] {
  const token = useSession((s) => s.token);
  const [live, setLive] = useState<Board | null>(null);
  useEffect(() => {
    let alive = true;
    api<OverallRanking>('/rankings/overall', { token })
      .then((r) => alive && setLive(toGlobalBoard(r)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [token]);
  return live ? BOARDS.map((b) => (b.kind === 'global' ? live : b)) : BOARDS;
}
