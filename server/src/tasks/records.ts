import { and, eq, gt, lt, sql } from 'drizzle-orm';

import { checkRecord, RECORDS_PER_HOUR, type RejectReason } from '../../../shared/records';
import type { SongId } from '../../../shared/songs';
import { weekKey } from '../../../shared/week';
import type { Db } from '../db';
import { records, weeklyBests } from '../db/schema';

export type VerifyResult =
  | { status: 'verified'; userId: string; week: string; roomId: string | null }
  | { status: 'rejected'; reason: RejectReason; roomId: string | null }
  | { status: 'missing' }
  | { status: 'done' };

/**
 * 기록 하나를 검증한다 (Workflows verifyRecord 작업의 첫 단계).
 * 이미 끝난 기록이면 아무것도 하지 않는다 (다시 시도해도 안전하다).
 * 통과하면 그 주의 곡별 최고 점수를 올린다. 랭킹 반영은 다음 단계(updateRanking)가 한다.
 */
export async function verifyRecordInDb(db: Db, id: string, now = new Date()): Promise<VerifyResult> {
  const [r] = await db.select().from(records).where(eq(records.id, id));
  if (!r) return { status: 'missing' };
  if (r.status !== 'pending') return { status: 'done' };
  const reject = async (reason: RejectReason) => {
    await db.update(records).set({ status: 'rejected', rejectReason: reason, verifiedAt: now }).where(and(eq(records.id, id), eq(records.status, 'pending')));
    return { status: 'rejected' as const, reason, roomId: r.roomId };
  };
  const check = checkRecord(
    { songId: r.songId as SongId, level: r.level, grades: r.grades, score: r.score, bestCombo: r.bestCombo, startedAt: r.startedAt.toISOString(), endedAt: r.endedAt.toISOString(), noPower: r.noPower },
    now,
  );
  if (!check.ok) return reject(check.reason);
  const [recent] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(records)
    .where(and(eq(records.userId, r.userId), eq(records.status, 'verified'), gt(records.verifiedAt, new Date(now.getTime() - 3_600_000))));
  if ((recent?.n ?? 0) >= RECORDS_PER_HOUR) return reject('too_many');
  const week = weekKey(r.endedAt);
  await db.transaction(async (tx) => {
    await tx.update(records).set({ status: 'verified', verifiedAt: now }).where(eq(records.id, id));
    // 그 주 그 곡의 최고 점수만 남긴다
    await tx
      .insert(weeklyBests)
      .values({ userId: r.userId, week, songId: r.songId, score: r.score, recordId: r.id, updatedAt: now })
      .onConflictDoUpdate({
        target: [weeklyBests.userId, weeklyBests.week, weeklyBests.songId],
        set: { score: r.score, recordId: r.id, updatedAt: now },
        setWhere: lt(weeklyBests.score, r.score),
      });
  });
  return { status: 'verified', userId: r.userId, week, roomId: r.roomId };
}

/** 검증 대기에 오래 머문 기록 (작업 시작이 실패했거나 분당 시작 수 제한에 걸린 것). maintenance가 다시 검증한다 */
export async function pendingRecordIds(db: Db, now = new Date(), olderThanMs = 2 * 60_000, limit = 50): Promise<string[]> {
  const rows = await db
    .select({ id: records.id })
    .from(records)
    .where(and(eq(records.status, 'pending'), lt(records.createdAt, new Date(now.getTime() - olderThanMs))))
    .orderBy(records.createdAt)
    .limit(limit);
  return rows.map((r) => r.id);
}
