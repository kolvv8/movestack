import { buildApp } from './app';
import { createDb } from './db';
import { loadEnv } from './env';
import { renderJobs } from './jobs';
import { createKv } from './kv';

const env = loadEnv();
const { db, pool } = createDb(env.DATABASE_URL);
const kv = createKv(env.KV_URL);
const app = await buildApp({ env, db, pool, kv, jobs: renderJobs(env) });

await app.listen({ host: '0.0.0.0', port: env.PORT });

// 배포 때 Render가 SIGTERM을 보낸다: 새 요청을 받지 않고 진행 중인 요청과 연결을 정리한 뒤 끝낸다
let closing = false;
const shutdown = async (signal: string) => {
  if (closing) return;
  closing = true;
  app.log.info({ signal }, '서버를 닫습니다');
  try {
    await app.close();
    await pool.end();
    kv.disconnect();
  } finally {
    process.exit(0);
  }
};
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
