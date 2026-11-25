import { fileURLToPath } from 'node:url';

import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { buildApp } from '../src/app';
import { createDb } from '../src/db';
import { loadEnv } from '../src/env';
import type { Jobs } from '../src/jobs';
import { createKv } from '../src/kv';

/** 테스트 DB와 Key Value. 로컬은 docker compose(55432, 56379), CI는 서비스 컨테이너가 넣어 준 주소 */
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://movestack:movestack@localhost:55432/movestack_test';
export const TEST_KV_URL = process.env.TEST_KV_URL ?? 'redis://localhost:56379/1';

export const testEnv = (over: Record<string, string> = {}) =>
  loadEnv({ NODE_ENV: 'test', DATABASE_URL: TEST_DATABASE_URL, KV_URL: TEST_KV_URL, JWT_SECRET: 'test-secret-test-secret-test-secret-00', ...over });

/** 시작한 작업을 기록만 하는 가짜 Workflows */
export function fakeJobs() {
  const started: { task: string; args: unknown[]; key?: string }[] = [];
  const jobs: Jobs = {
    start: async (task, args, key) => {
      started.push({ task, args, key });
      return `trn-test-${started.length}`;
    },
  };
  return { jobs, started };
}

let migrated = false;

/** 테스트용 연결과 앱. DB 변경은 한 번만 적용하고, 테스트마다 표와 Key Value를 비운다 */
export async function setup(over: Record<string, string> = {}) {
  const env = testEnv(over);
  const { db, pool } = createDb(env.DATABASE_URL);
  const kv = createKv(env.KV_URL);
  if (!migrated) {
    await migrate(db, { migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)) });
    migrated = true;
  }
  const { jobs, started } = fakeJobs();
  const app = await buildApp({ env, db, pool, kv, jobs });
  const reset = async () => {
    await db.execute(sql`truncate table weekly_bests, records, room_members, rooms, users restart identity cascade`);
    await kv.flushdb();
  };
  const close = async () => {
    await app.close();
    await pool.end();
    kv.disconnect();
  };
  return { env, db, pool, kv, app, jobs, started, reset, close };
}
