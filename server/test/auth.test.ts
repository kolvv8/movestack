import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { setup } from './helpers';

describe('게스트 로그인과 내 정보', () => {
  let t: Awaited<ReturnType<typeof setup>>;
  beforeAll(async () => {
    t = await setup();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  const guest = async (body: object = {}) => {
    const r = await t.app.inject({ method: 'POST', url: '/auth/guest', payload: body });
    return { status: r.statusCode, body: r.json() as { token: string; me: { id: string; name: string; rankOptIn: boolean } } };
  };
  const me = (token: string, method: 'GET' | 'PATCH' = 'GET', payload?: object) =>
    t.app.inject({ method, url: '/me', headers: { authorization: `Bearer ${token}` }, payload });

  it('게스트를 만들면 "게스트 {번호}" 이름과 토큰을 준다', async () => {
    const g = await guest();
    expect(g.status).toBe(201);
    expect(g.body.me.name).toMatch(/^게스트 \d{4}$/);
    expect(g.body.me.rankOptIn).toBe(true);
    const r = await me(g.body.token);
    expect(r.json()).toEqual(g.body.me);
  });

  it('토큰이 없거나 틀리면 401', async () => {
    expect((await t.app.inject({ method: 'GET', url: '/me' })).statusCode).toBe(401);
    expect((await me('not-a-token')).statusCode).toBe(401);
    const other = await setup({ JWT_SECRET: 'another-secret-another-secret-another' });
    const forged = (await other.app.inject({ method: 'POST', url: '/auth/guest' })).json().token as string;
    await other.close();
    expect((await me(forged)).statusCode).toBe(401);
  });

  it('이름과 전체 랭킹 참여를 바꾼다. 이름은 공백을 정리하고 1~12자', async () => {
    const { body } = await guest();
    const r = await me(body.token, 'PATCH', { name: '  춤추는   나 ', rankOptIn: false });
    expect(r.json()).toMatchObject({ name: '춤추는 나', rankOptIn: false });
    expect((await me(body.token, 'PATCH', { name: '   ' })).json()).toEqual({ error: 'bad_name' });
    expect((await me(body.token, 'PATCH', { name: '가'.repeat(13) })).statusCode).toBe(400);
    expect((await me(body.token, 'PATCH', { name: '줄\n바꿈' })).statusCode).toBe(400);
    expect((await me(body.token, 'PATCH', { admin: true })).statusCode).toBe(400);
  });

  it('게스트 만들기는 같은 주소에서 1분에 10번까지', async () => {
    for (let i = 0; i < 10; i++) expect((await guest()).status).toBe(201);
    expect((await guest()).status).toBe(429);
  });
});
