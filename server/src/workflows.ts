/**
 * Render Workflows 작업 정의 (서비스 이름 movestack-jobs). 다시 시도와 단계 기록이 필요한 백그라운드 일을 맡는다.
 * Render에서는 이 파일을 실행하면 작업 서버가 저절로 뜬다(RENDER_SDK_SOCKET_PATH). 로컬: render workflows dev -- npm run dev:workflows
 * - health: 배포 뒤 Workflows가 DB와 Key Value에 닿는지 확인
 * - maintenance: Cron Job이 10분마다 부른다. 오래된 방 닫기, 오래 닫힌 방 지우기 (묶음마다 일을 더한다)
 */
import { task, type TaskContext } from '@renderinc/sdk/workflows';
import { sql } from 'drizzle-orm';

import { closeStaleRooms, deleteOldRooms } from './tasks/rooms';
import { taskDeps } from './tasks/deps';

const RETRY = { maxRetries: 3, waitDurationMs: 2000, backoffScaling: 2 };

export const health = task({ name: 'health', timeoutSeconds: 60 }, async function health(_ctx: TaskContext) {
  const { db, kv } = taskDeps();
  await db.execute(sql`select 1`);
  await kv.ping();
  return { ok: true };
});

export const closeRooms = task({ name: 'closeRooms', retry: RETRY, timeoutSeconds: 300 }, async function closeRooms(_ctx: TaskContext) {
  const { db } = taskDeps();
  const closed = await closeStaleRooms(db);
  const deleted = await deleteOldRooms(db);
  return { closed: closed.length, deleted };
});

export const maintenance = task({ name: 'maintenance', retry: RETRY, timeoutSeconds: 600 }, async function maintenance(ctx: TaskContext) {
  const rooms = await ctx.run(closeRooms);
  return { rooms };
});
