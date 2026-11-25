import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { setup } from './helpers';

describe('상태 확인 /healthz', () => {
  let t: Awaited<ReturnType<typeof setup>>;
  beforeAll(async () => {
    t = await setup({ RENDER_GIT_COMMIT: 'abcdef1234567' });
  });
  afterAll(() => t.close());

  it('DB와 Key Value가 살아 있으면 200', async () => {
    const r = await t.app.inject({ method: 'GET', url: '/healthz' });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ ok: true, db: 'ok', kv: 'ok', commit: 'abcdef1' });
  });

  it('Key Value가 없어도 200 (kv: down), 원본 데이터는 Postgres에 있다', async () => {
    const down = await setup({ KV_URL: 'redis://localhost:1' });
    const r = await down.app.inject({ method: 'GET', url: '/healthz' });
    expect([r.statusCode, r.json().kv]).toEqual([200, 'down']);
    await down.close();
  });

  it('DB가 없으면 503', async () => {
    const down = await setup({ DATABASE_URL: 'postgres://movestack:movestack@localhost:1/none' });
    const r = await down.app.inject({ method: 'GET', url: '/healthz' });
    expect([r.statusCode, r.json().db]).toEqual([503, 'down']);
    await down.close();
  });

  it('웹 데모 주소에서 부를 수 있다 (CORS)', async () => {
    const r = await t.app.inject({ method: 'OPTIONS', url: '/healthz', headers: { origin: 'https://play.movestackapp.xyz', 'access-control-request-method': 'GET' } });
    expect(r.headers['access-control-allow-origin']).toBe('https://play.movestackapp.xyz');
  });
});
