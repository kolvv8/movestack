import { createDb, type Db } from '../db';
import { createKv, type Kv } from '../kv';

/**
 * Workflows 작업이 쓰는 연결. 작업마다 새로 붙지 않도록 한 번 만들고 다시 쓴다.
 * Workflows 서비스에는 DATABASE_URL과 KV_URL만 있으면 된다.
 */
let cached: { db: Db; kv: Kv } | null = null;

export function taskDeps() {
  if (!cached) {
    const { DATABASE_URL, KV_URL } = process.env;
    if (!DATABASE_URL || !KV_URL) throw new Error('DATABASE_URL, KV_URL이 없습니다');
    cached = { db: createDb(DATABASE_URL).db, kv: createKv(KV_URL) };
  }
  return cached;
}
