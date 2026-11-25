import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

import * as schema from './schema';

export type Db = ReturnType<typeof createDb>['db'];

/** Postgres 연결. Render 안쪽 주소는 같은 리전 내부망이라 SSL 없이 붙는다 */
export function createDb(url: string) {
  const pool = new pg.Pool({ connectionString: url, max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 });
  // 연결이 끊긴 유휴 연결의 오류로 프로세스가 죽지 않게 한다 (다음 요청에서 새로 붙는다)
  pool.on('error', (err) => console.error(JSON.stringify({ level: 'error', msg: 'pg pool error', err: err.message })));
  return { pool, db: drizzle(pool, { schema }) };
}

export { schema };
