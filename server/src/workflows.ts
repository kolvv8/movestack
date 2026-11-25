/**
 * Render Workflows 작업 정의 (서비스 이름 movestack-jobs). 다시 시도와 단계 기록이 필요한 백그라운드 일을 맡는다.
 * Render에서는 이 파일을 실행하면 작업 서버가 저절로 뜬다(RENDER_SDK_SOCKET_PATH). 로컬: render workflows dev -- npm run dev:workflows
 *
 * - verifyRecord: API가 기록을 받으면 시작한다. 검증 → (통과하면) updateRanking을 다음 단계로 부르고, 거절되면 방 결과에서 뺀다
 * - updateRanking: 한 사람의 이번 주 합계를 Key Value 랭킹 정렬에 반영
 * - maintenance: Cron Job이 10분마다 시작한다. closeRooms, retryPendingRecords
 * - health: 배포 뒤 Workflows가 DB와 Key Value에 닿는지 확인
 * 각 단계는 따로 다시 시도되고, 대시보드 Workflows 실행 기록에 단계마다 남는다.
 */
import { task, type TaskContext } from '@renderinc/sdk/workflows';
import { sql } from 'drizzle-orm';

import { applyRanking } from './ranking';
import { clearResult, roomKeys } from './rooms';
import { taskDeps } from './tasks/deps';
import { pendingRecordIds, verifyRecordInDb } from './tasks/records';
import { closeStaleRooms, deleteOldRooms } from './tasks/rooms';

const RETRY = { maxRetries: 3, waitDurationMs: 2000, backoffScaling: 2 };

export const health = task({ name: 'health', timeoutSeconds: 60 }, async function health(_ctx: TaskContext) {
  const { db, kv } = taskDeps();
  await db.execute(sql`select 1`);
  await kv.ping();
  return { ok: true };
});

export const updateRanking = task({ name: 'updateRanking', retry: RETRY, timeoutSeconds: 60 }, async function updateRanking(_ctx: TaskContext, userId: string, week: string) {
  const { db, kv } = taskDeps();
  return { week, total: await applyRanking(db, kv, userId, week) };
});

export const verifyRecord = task({ name: 'verifyRecord', retry: RETRY, timeoutSeconds: 120 }, async function verifyRecord(ctx: TaskContext, recordId: string) {
  const { db, kv } = taskDeps();
  const r = await verifyRecordInDb(db, recordId);
  // 거절된 기록이 방 결과에 들어가 있었으면 뺀다
  if (r.status === 'rejected' && r.roomId) await clearResult(db, kv, { roomId: r.roomId, recordId });
  if (r.status !== 'verified') return r;
  const ranking = await ctx.run(updateRanking, r.userId, r.week);
  return { status: r.status, week: r.week, total: ranking.total };
});

export const retryPendingRecords = task({ name: 'retryPendingRecords', retry: RETRY, timeoutSeconds: 600 }, async function retryPendingRecords(ctx: TaskContext) {
  const { db } = taskDeps();
  const ids = await pendingRecordIds(db);
  // 10개씩 나란히 검증한다 (이어 부른 작업은 분당 시작 수 제한과 따로 센다)
  for (let i = 0; i < ids.length; i += 10) await Promise.all(ids.slice(i, i + 10).map((id) => ctx.run(verifyRecord, id)));
  return { retried: ids.length };
});

export const closeRooms = task({ name: 'closeRooms', retry: RETRY, timeoutSeconds: 300 }, async function closeRooms(_ctx: TaskContext) {
  const { db, kv } = taskDeps();
  const closed = await closeStaleRooms(db);
  // 닫은 방의 출석 키를 지운다 (만료 시간도 있지만 바로 비운다)
  if (closed.length) await kv.del(...closed.map((c) => roomKeys.online(c)));
  const deleted = await deleteOldRooms(db);
  return { closed: closed.length, deleted };
});

export const maintenance = task({ name: 'maintenance', retry: RETRY, timeoutSeconds: 900 }, async function maintenance(ctx: TaskContext) {
  const [rooms, records] = await Promise.all([ctx.run(closeRooms), ctx.run(retryPendingRecords)]);
  return { rooms, records };
});
