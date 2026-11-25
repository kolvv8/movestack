import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { charts } from '../../shared/data';
import { isRoomCode, START_DELAY_MS, type RoomState, type ServerMessage } from '../../shared/room';
import { scoreBlocks, type Grade } from '../../shared/score';
import { songBlocks } from '../../shared/songs';
import { records, roomMembers } from '../src/db/schema';
import { clearResult } from '../src/rooms';

import { setup } from './helpers';

const demoGrades = charts.levels['Lv 2'].map((b) => b.demoGrade ?? 'a').join('');

/** 방에서 춘 한 판 (예시 곡 A Lv 2, 판정을 정하면 점수를 맞춰 계산한다) */
function battleRecord(roomCode: string, grades = demoGrades) {
  const r = scoreBlocks(songBlocks('a', 2).map((b, i) => ({ difficulty: b.difficulty, section: b.section, grade: grades[i] as Grade })));
  const end = Date.now();
  return { clientKey: `k-${Math.random().toString(36).slice(2, 12)}`, songId: 'a', level: 2, grades, score: r.score, bestCombo: r.best, startedAt: new Date(end - 26_000).toISOString(), endedAt: new Date(end).toISOString(), roomCode };
}

/** 메시지를 받아 두는 WebSocket 클라이언트 (Node 내장 WebSocket) */
function client(url: string) {
  const ws = new WebSocket(url);
  const got: ServerMessage[] = [];
  ws.addEventListener('message', (e) => got.push(JSON.parse(String(e.data)) as ServerMessage));
  const opened = new Promise<void>((resolve, reject) => {
    ws.addEventListener('open', () => resolve());
    ws.addEventListener('error', () => reject(new Error('ws error')));
  });
  const closed = new Promise<number>((resolve) => ws.addEventListener('close', (e) => resolve(e.code)));
  const waitFor = async (pred: (m: ServerMessage) => boolean, ms = 3000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      const hit = got.find(pred);
      if (hit) return hit;
      await new Promise((r) => setTimeout(r, 20));
    }
    throw new Error(`메시지를 받지 못함: ${JSON.stringify(got.map((g) => g.t))}`);
  };
  return { ws, got, opened, closed, waitFor, send: (m: object) => ws.send(JSON.stringify(m)) };
}

describe('방과 로비', () => {
  let t: Awaited<ReturnType<typeof setup>>;
  beforeAll(async () => {
    t = await setup();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  const guest = async (name: string) => {
    const r = (await t.app.inject({ method: 'POST', url: '/auth/guest', payload: { name } })).json();
    return { token: r.token as string, id: r.me.id as string, h: { authorization: `Bearer ${r.token}` } };
  };
  const call = (method: 'GET' | 'POST', url: string, headers: Record<string, string> = {}, payload?: object) => t.app.inject({ method, url, headers, payload });

  it('방을 만들면 6자리 코드와 방장. 방 정보는 들어가기 전에도 보인다', async () => {
    const host = await guest('도윤');
    const r = await call('POST', '/rooms', host.h, { songId: 'a', level: 2 });
    expect(r.statusCode).toBe(201);
    const s = r.json() as RoomState;
    expect(isRoomCode(s.code)).toBe(true);
    expect(s.members).toMatchObject([{ name: '도윤', host: true, ready: true, inRound: false }]);
    const pub = (await call('GET', `/rooms/${s.code}`)).json() as RoomState;
    expect([pub.songId, pub.level, pub.status, pub.members[0]!.name]).toEqual(['a', 2, 'open', '도윤']);
    expect((await call('GET', '/rooms/ZZZZZZ')).json()).toEqual({ error: 'room_not_found' });
    expect((await call('GET', '/rooms/abc')).statusCode).toBe(404);
  });

  it('정한 인원까지만 들어온다 (2명 방에 세 번째는 room_full). 다시 들어오면 이름만 바뀐다', async () => {
    const host = await guest('도윤');
    const code = (await call('POST', '/rooms', host.h, { songId: 'a', level: 2, maxPlayers: 2 })).json().code as string;
    const a = await guest('지우');
    expect((await call('POST', `/rooms/${code}/join`, a.h, { name: '지우' })).statusCode).toBe(200);
    expect((await call('POST', `/rooms/${code}/join`, a.h, { name: '지우2' })).json().members[1].name).toBe('지우2');
    const b = await guest('하린');
    expect((await call('POST', `/rooms/${code}/join`, b.h, {})).json()).toEqual({ error: 'room_full' });
  });

  it('방장만 시작한다. 방장과 준비한 사람이 이번 판 참가자, 시작 시각은 3초 뒤', async () => {
    const host = await guest('도윤');
    const code = (await call('POST', '/rooms', host.h, { songId: 'a', level: 2 })).json().code as string;
    const ready = await guest('지우');
    const notReady = await guest('하린');
    await call('POST', `/rooms/${code}/join`, ready.h, {});
    await call('POST', `/rooms/${code}/join`, notReady.h, {});
    expect((await call('POST', `/rooms/${code}/ready`, ready.h, { ready: true })).statusCode).toBe(204);
    expect((await call('POST', `/rooms/${code}/start`, ready.h)).json()).toEqual({ error: 'not_host' });
    const before = Date.now();
    const start = (await call('POST', `/rooms/${code}/start`, host.h)).json();
    expect(start.startAt - before).toBeGreaterThanOrEqual(START_DELAY_MS - 50);
    expect(start.startAt - before).toBeLessThan(START_DELAY_MS + 1000);
    expect(new Set(start.players)).toEqual(new Set([host.id, ready.id]));
    const s = (await call('GET', `/rooms/${code}`)).json() as RoomState;
    expect([s.status, s.startAt]).toEqual(['playing', start.startAt]);
    expect(s.members.map((m) => [m.name, m.inRound])).toEqual([
      ['도윤', true],
      ['지우', true],
      ['하린', false],
    ]);
  });

  it('참가자가 기록을 올리면 결과가 바로 방에 들어가고, 모두 올리면 끝남. 참가하지 않은 사람의 기록은 방에 안 들어간다', async () => {
    const host = await guest('도윤');
    const code = (await call('POST', '/rooms', host.h, { songId: 'a', level: 2 })).json().code as string;
    const a = await guest('지우');
    const out = await guest('하린');
    await call('POST', `/rooms/${code}/join`, a.h, {});
    await call('POST', `/rooms/${code}/join`, out.h, {});
    await call('POST', `/rooms/${code}/ready`, a.h, { ready: true });
    await call('POST', `/rooms/${code}/start`, host.h);
    await call('POST', '/records', out.h, battleRecord(code));
    await call('POST', '/records', host.h, battleRecord(code));
    let s = (await call('GET', `/rooms/${code}`)).json() as RoomState;
    expect([s.status, s.members.map((m) => m.score)]).toEqual(['playing', [4700, null, null]]);
    expect(s.members[0]).toMatchObject({ bestCombo: 5, stars: 4, grades: demoGrades });
    const perfect = 'a'.repeat(demoGrades.length);
    await call('POST', '/records', a.h, battleRecord(code, perfect));
    s = (await call('GET', `/rooms/${code}`)).json() as RoomState;
    expect([s.status, s.members.map((m) => m.score)]).toEqual(['finished', [4700, 6000, null]]);
    // 기록에 방이 연결되고, 검증에서 거절되면 방 결과에서 빠진다
    const [rec] = await t.db.select().from(records).where(eq(records.userId, a.id));
    expect(rec!.roomId).not.toBeNull();
    await clearResult(t.db, t.kv, { roomId: rec!.roomId!, recordId: rec!.id });
    const [m] = await t.db.select().from(roomMembers).where(eq(roomMembers.userId, a.id));
    expect(m!.score).toBeNull();
  });

  it('한 판 더: 로비로 돌아가 준비부터. 방장이 나가면 다음 사람이 방장, 모두 나가면 방이 닫힌다', async () => {
    const host = await guest('도윤');
    const code = (await call('POST', '/rooms', host.h, { songId: 'a', level: 2 })).json().code as string;
    const a = await guest('지우');
    await call('POST', `/rooms/${code}/join`, a.h, {});
    await call('POST', `/rooms/${code}/ready`, a.h, { ready: true });
    await call('POST', `/rooms/${code}/start`, host.h);
    expect((await call('POST', `/rooms/${code}/again`, host.h)).statusCode).toBe(204);
    let s = (await call('GET', `/rooms/${code}`)).json() as RoomState;
    expect([s.status, s.startAt, s.members[1]!.ready, s.members[1]!.inRound]).toEqual(['open', null, false, false]);
    await call('POST', `/rooms/${code}/leave`, host.h);
    s = (await call('GET', `/rooms/${code}`)).json() as RoomState;
    expect(s.members).toMatchObject([{ name: '지우', host: true }]);
    await call('POST', `/rooms/${code}/leave`, a.h);
    expect((await call('GET', `/rooms/${code}`)).statusCode).toBe(404);
  });
});

describe('로비 WebSocket', () => {
  let a: Awaited<ReturnType<typeof setup>>;
  let b: Awaited<ReturnType<typeof setup>>;
  let urlA = '';
  let urlB = '';
  beforeAll(async () => {
    // API 인스턴스 둘이 같은 DB와 Key Value를 쓴다 (Render에서 인스턴스를 늘린 것과 같다)
    a = await setup();
    b = await setup();
    await a.reset();
    urlA = (await a.app.listen({ port: 0, host: '127.0.0.1' })).replace('http', 'ws');
    urlB = (await b.app.listen({ port: 0, host: '127.0.0.1' })).replace('http', 'ws');
  });
  afterAll(async () => {
    await a.close();
    await b.close();
  });

  const guest = async (name: string) => {
    const r = (await a.app.inject({ method: 'POST', url: '/auth/guest', payload: { name } })).json();
    return { token: r.token as string, id: r.me.id as string, h: { authorization: `Bearer ${r.token}` } };
  };

  it('인증하면 방 상태를 받고, ping에 서버 시각으로 답하고, 다른 인스턴스에서 한 시작도 받는다', async () => {
    const host = await guest('도윤');
    const code = (await a.app.inject({ method: 'POST', url: '/rooms', headers: host.h, payload: { songId: 'a', level: 2 } })).json().code as string;
    const g = await guest('지우');
    await a.app.inject({ method: 'POST', url: `/rooms/${code}/join`, headers: g.h, payload: {} });

    const c = client(`${urlB}/rooms/${code}/ws`);
    await c.opened;
    c.send({ t: 'auth', token: g.token });
    const first = (await c.waitFor((m) => m.t === 'state' && m.state.members.some((x) => x.userId === g.id && x.online))) as Extract<ServerMessage, { t: 'state' }>;
    expect(first.state.code).toBe(code);

    const sent = Date.now();
    c.send({ t: 'ping', c: sent });
    const pong = (await c.waitFor((m) => m.t === 'pong')) as Extract<ServerMessage, { t: 'pong' }>;
    expect(pong.c).toBe(sent);
    expect(Math.abs(pong.s - Date.now())).toBeLessThan(2000);

    // 인스턴스 A에서 준비하고 시작해도 인스턴스 B에 붙은 연결이 받는다
    await a.app.inject({ method: 'POST', url: `/rooms/${code}/ready`, headers: g.h, payload: { ready: true } });
    await c.waitFor((m) => m.t === 'state' && m.state.members.some((x) => x.userId === g.id && x.ready));
    await a.app.inject({ method: 'POST', url: `/rooms/${code}/start`, headers: host.h });
    const start = (await c.waitFor((m) => m.t === 'start')) as Extract<ServerMessage, { t: 'start' }>;
    expect(start.players).toContain(g.id);

    c.ws.close();
    await c.closed;
    // 연결이 끊기면 오프라인으로
    const host2 = client(`${urlA}/rooms/${code}/ws`);
    await host2.opened;
    host2.send({ t: 'auth', token: host.token });
    await host2.waitFor((m) => m.t === 'state' && m.state.members.some((x) => x.userId === g.id && !x.online));
    host2.ws.close();
  });

  it('멤버가 아니거나 토큰이 틀리면 거절하고 닫는다', async () => {
    const host = await guest('도윤');
    const code = (await a.app.inject({ method: 'POST', url: '/rooms', headers: host.h, payload: { songId: 'a', level: 2 } })).json().code as string;
    const stranger = await guest('모르는 사람');
    const c = client(`${urlA}/rooms/${code}/ws`);
    await c.opened;
    c.send({ t: 'auth', token: stranger.token });
    expect(await c.waitFor((m) => m.t === 'error')).toEqual({ t: 'error', code: 'not_member' });
    expect(await c.closed).toBe(4403);
    const bad = client(`${urlA}/rooms/${code}/ws`);
    await bad.opened;
    bad.send({ t: 'auth', token: 'nope' });
    expect(await bad.waitFor((m) => m.t === 'error')).toEqual({ t: 'error', code: 'unauthorized' });
  });
});
