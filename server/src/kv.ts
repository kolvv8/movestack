import { Redis } from 'ioredis';

/**
 * Key Value(Valkey) 연결. 방 코드, 로비 출석, 랭킹 정렬, 요청 제한에 쓴다.
 * 무료 Key Value는 재시작하면 비워지므로, 잃어도 되는 값만 두고 원본은 Postgres에 둔다.
 */
export function createKv(url: string) {
  const kv = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: true,
    retryStrategy: (n) => Math.min(n * 200, 3000),
  });
  kv.on('error', (err) => console.error(JSON.stringify({ level: 'error', msg: 'kv error', err: err.message })));
  return kv;
}

export type Kv = ReturnType<typeof createKv>;
