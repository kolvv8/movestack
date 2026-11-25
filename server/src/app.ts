import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import Fastify from 'fastify';
import type pg from 'pg';

import { createTokens } from './auth';
import type { Db } from './db';
import type { Env } from './env';
import { createHub } from './hub';
import type { Jobs } from './jobs';
import type { Kv } from './kv';
import { meRoutes } from './routes/me';
import { recordRoutes } from './routes/records';
import { roomRoutes } from './routes/rooms';

export type Deps = { env: Env; db: Db; pool: pg.Pool; kv: Kv; jobs: Jobs };

const withTimeout = <T>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

const check = async (fn: () => Promise<unknown>) => {
  try {
    await withTimeout(fn(), 2000);
    return 'ok' as const;
  } catch {
    return 'down' as const;
  }
};

/** API 서버. 라우트는 묶음마다 더한다 (게스트 로그인, 기록, 랭킹, 방) */
export async function buildApp(deps: Deps) {
  const { env } = deps;
  const app = Fastify({
    logger: env.NODE_ENV === 'test' ? false : { level: 'info' },
    // Render 앞단 프록시가 넣어 준 클라이언트 주소를 쓴다 (요청 제한)
    trustProxy: true,
    bodyLimit: 64 * 1024,
  });
  await app.register(cors, { origin: env.CORS_ORIGINS.split(',').map((s) => s.trim()), methods: ['GET', 'POST', 'PATCH', 'DELETE'] });
  // 요청 제한: 주소마다 1분에 300번 (라우트마다 더 좁힐 수 있다). Key Value에 세고, Key Value가 없으면 막지 않는다
  await app.register(rateLimit, { global: true, max: 300, timeWindow: '1 minute', redis: deps.kv, skipOnError: true, nameSpace: 'rl:' });
  const tokens = createTokens(env.JWT_SECRET);
  // 로비 WebSocket. 서버를 닫을 때 연결을 먼저 닫아 앱이 다른 인스턴스로 다시 잇게 한다
  await app.register(websocket, { options: { maxPayload: 4096 } });
  const hub = createHub(deps.kv);
  app.addHook('preClose', async () => hub.close());

  /**
   * 상태 확인 (Render health check). DB가 없으면 503이라 Render가 인스턴스를 다시 띄운다.
   * Key Value가 없으면 방만 못 쓰고 기록과 랭킹 원본은 살아 있으므로 200에 kv: down으로 알린다.
   */
  app.get('/healthz', { config: { rateLimit: false } }, async (_req, reply) => {
    const [db, kv] = await Promise.all([check(() => deps.pool.query('select 1')), check(() => deps.kv.ping())]);
    return reply.code(db === 'ok' ? 200 : 503).send({ ok: db === 'ok', db, kv, commit: env.RENDER_GIT_COMMIT?.slice(0, 7) ?? null });
  });

  await app.register(meRoutes, { deps, tokens });
  await app.register(recordRoutes, { deps, tokens });
  await app.register(roomRoutes, { deps, tokens, hub });

  return app;
}
