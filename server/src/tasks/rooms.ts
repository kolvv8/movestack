import { and, eq, inArray, lt, ne, or } from 'drizzle-orm';

import type { Db } from '../db';
import { rooms } from '../db/schema';

/** 끝난 방은 30분, 시작하지 않거나 멈춘 방은 2시간 뒤에 닫는다 */
export const FINISHED_GRACE_MS = 30 * 60 * 1000;
export const STALE_MS = 2 * 60 * 60 * 1000;

/** 오래된 방을 닫고 닫은 방의 코드를 돌려준다 (Key Value 정리에 쓴다) */
export async function closeStaleRooms(db: Db, now = new Date()): Promise<string[]> {
  const finishedBefore = new Date(now.getTime() - FINISHED_GRACE_MS);
  const staleBefore = new Date(now.getTime() - STALE_MS);
  const closed = await db
    .update(rooms)
    .set({ status: 'closed', closedAt: now })
    .where(
      and(
        ne(rooms.status, 'closed'),
        or(and(eq(rooms.status, 'finished'), lt(rooms.finishedAt, finishedBefore)), and(inArray(rooms.status, ['open', 'playing']), lt(rooms.createdAt, staleBefore))),
      ),
    )
    .returning({ code: rooms.code });
  return closed.map((r) => r.code);
}

/** 오래 닫혀 있던 방 기록은 지운다 (방 멤버는 함께 지워지고, 기록의 방 연결은 비운다) */
export async function deleteOldRooms(db: Db, now = new Date(), keepDays = 30): Promise<number> {
  const before = new Date(now.getTime() - keepDays * 24 * 60 * 60 * 1000);
  const r = await db.delete(rooms).where(and(eq(rooms.status, 'closed'), lt(rooms.closedAt, before))).returning({ id: rooms.id });
  return r.length;
}
