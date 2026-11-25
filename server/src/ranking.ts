import { and, count, eq, inArray, sum } from 'drizzle-orm';

import { prevWeek, weekKey } from '../../shared/week';

import type { Db } from './db';
import { users, weeklyBests } from './db/schema';
import { keys, WEEK_TTL_S } from './keys';
import type { Kv } from './kv';

/**
 * 한 사람의 주간 합계를 Postgres에서 다시 계산해 Key Value 정렬에 반영한다.
 * 전체 랭킹 참여를 끈 사람은 정렬에서 뺀다. 기록 검증 작업과 내 정보 바꾸기가 부른다.
 */
export async function applyRanking(db: Db, kv: Kv, userId: string, week: string): Promise<number | null> {
  const [u] = await db.select({ rankOptIn: users.rankOptIn }).from(users).where(eq(users.id, userId));
  const [row] = await db
    .select({ total: sum(weeklyBests.score) })
    .from(weeklyBests)
    .where(and(eq(weeklyBests.userId, userId), eq(weeklyBests.week, week)));
  const total = Number(row?.total ?? 0);
  const key = keys.week(week);
  if (!u?.rankOptIn || total <= 0) {
    await kv.zrem(key, userId);
    return null;
  }
  await kv.multi().zadd(key, total, userId).expire(key, WEEK_TTL_S).exec();
  return total;
}

/** Key Value가 비워졌으면(재시작, 무료 인스턴스) 그 주 랭킹을 Postgres에서 다시 만든다 */
export async function ensureWeek(db: Db, kv: Kv, week: string): Promise<void> {
  if (await kv.exists(keys.weekBuilt(week))) return;
  const rows = await db
    .select({ userId: weeklyBests.userId, total: sum(weeklyBests.score) })
    .from(weeklyBests)
    .innerJoin(users, eq(users.id, weeklyBests.userId))
    .where(and(eq(weeklyBests.week, week), eq(users.rankOptIn, true)))
    .groupBy(weeklyBests.userId);
  const key = keys.week(week);
  const m = kv.multi().del(key);
  for (const r of rows) if (Number(r.total) > 0) m.zadd(key, Number(r.total), r.userId);
  m.expire(key, WEEK_TTL_S).set(keys.weekBuilt(week), '1', 'EX', WEEK_TTL_S);
  await m.exec();
}

export type RankRow = { rank: number; userId: string; name: string; score: number; songs: number; change: number | 'new'; me: boolean };
export type OverallRanking = { week: string; total: number; rows: RankRow[]; me: { rank: number | null; score: number; songs: number } | null };

/** 주간 전체 랭킹: 1~limit위, 지난주 대비 순위 변화, 내 순위 */
export async function overallRanking(db: Db, kv: Kv, { week = weekKey(), meId, limit = 50 }: { week?: string; meId?: string; limit?: number } = {}): Promise<OverallRanking> {
  const last = prevWeek(week);
  await Promise.all([ensureWeek(db, kv, week), ensureWeek(db, kv, last)]);
  const key = keys.week(week);
  const [flat, total] = await Promise.all([kv.zrevrange(key, 0, limit - 1, 'WITHSCORES'), kv.zcard(key)]);
  const top: { userId: string; score: number }[] = [];
  for (let i = 0; i < flat.length; i += 2) top.push({ userId: flat[i]!, score: Number(flat[i + 1]) });
  const ids = [...new Set([...top.map((t) => t.userId), ...(meId ? [meId] : [])])];
  const [names, songs] = ids.length
    ? await Promise.all([
        db.select({ id: users.id, name: users.name }).from(users).where(inArray(users.id, ids)),
        db
          .select({ userId: weeklyBests.userId, n: count() })
          .from(weeklyBests)
          .where(and(eq(weeklyBests.week, week), inArray(weeklyBests.userId, ids)))
          .groupBy(weeklyBests.userId),
      ])
    : [[], []];
  const nameOf = new Map(names.map((n) => [n.id, n.name]));
  const songsOf = new Map(songs.map((s) => [s.userId, Number(s.n)]));
  const lastRanks = top.length ? await Promise.all(top.map((t) => kv.zrevrank(keys.week(last), t.userId))) : [];
  // 점수가 같으면 같은 순위 (README: 배틀은 콤보로 가르지만 주간 합계는 같은 순위로 둔다)
  let rank = 0;
  let prev = Number.NaN;
  const rows: RankRow[] = top.map((t, i) => {
    if (t.score !== prev) rank = i + 1;
    prev = t.score;
    const lr = lastRanks[i];
    return { rank, userId: t.userId, name: nameOf.get(t.userId) ?? '', score: t.score, songs: songsOf.get(t.userId) ?? 0, change: lr == null ? 'new' : lr + 1 - rank, me: t.userId === meId };
  });
  let me: OverallRanking['me'] = null;
  if (meId) {
    const [r, s] = await Promise.all([kv.zrevrank(key, meId), kv.zscore(key, meId)]);
    const score = Number(s ?? 0);
    // 같은 점수가 앞에 있으면 그 순위를 쓴다
    const tied = s == null ? null : await kv.zcount(key, `(${score}`, '+inf');
    me = { rank: r == null ? null : (tied ?? r) + 1, score, songs: songsOf.get(meId) ?? 0 };
  }
  return { week, total, rows, me };
}
