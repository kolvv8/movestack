import { eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyReply } from 'fastify';
import { z } from 'zod';

import { isRoomCode, type ClientMessage, type ServerMessage } from '../../../shared/room';
import { cleanName } from '../../../shared/user';
import type { Deps } from '../app';
import { requireUser, type Tokens } from '../auth';
import { users } from '../db/schema';
import type { Hub } from '../hub';
import { againRound, createRoom, findRoom, getRoom, joinRoom, leaveRoom, markOnline, RoomError, roomState, setReady, startRound } from '../rooms';

const nameOpt = z
  .string()
  .optional()
  .transform((s) => (s === undefined ? undefined : (cleanName(s) ?? undefined)));

/** 방 오류를 응답으로 (404 room_not_found, 409 room_full 같은 것) */
async function run<T>(reply: FastifyReply, fn: () => Promise<T>) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof RoomError) return reply.code(err.status).send({ error: err.code });
    throw err;
  }
}

/**
 * 방과 로비 (README 3. 챌린지, 배틀). 방 동작은 REST로 하고, 로비 WebSocket은 방 상태를 받는 데와 시계 맞추기에만 쓴다.
 * 그래서 연결이 잠깐 끊겨도 동작은 잃지 않고, 다시 이으면 최신 상태를 받는다.
 */
export async function roomRoutes(app: FastifyInstance, { deps, tokens, hub }: { deps: Deps; tokens: Tokens; hub: Hub }) {
  const auth = requireUser(tokens);
  const { db, kv } = deps;
  const myName = async (userId: string, name?: string) => name ?? (await db.select({ name: users.name }).from(users).where(eq(users.id, userId)))[0]?.name ?? '';
  const codeOf = (params: unknown) => {
    const code = String((params as { code?: string }).code ?? '');
    return isRoomCode(code) ? code : null;
  };

  app.post('/rooms', { preHandler: auth, config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, reply) => {
    const body = z
      .object({ songId: z.enum(['a', 'b', 'c']), level: z.number().int().min(1).max(3), maxPlayers: z.number().int().min(2).max(4).default(4), name: nameOpt })
      .safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: 'bad_request' });
    const state = await createRoom(db, kv, { hostId: req.userId, name: await myName(req.userId, body.data.name), songId: body.data.songId, level: body.data.level, maxPlayers: body.data.maxPlayers });
    return reply.code(201).send(state);
  });

  // 방 초대 화면: 들어가기 전에도 방장과 곡을 보여 준다
  app.get('/rooms/:code', async (req, reply) => {
    const code = codeOf(req.params);
    if (!code) return reply.code(404).send({ error: 'room_not_found' });
    return run(reply, () => getRoom(db, kv, code));
  });

  app.post('/rooms/:code/join', { preHandler: auth, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (req, reply) => {
    const code = codeOf(req.params);
    if (!code) return reply.code(404).send({ error: 'room_not_found' });
    const body = z.object({ name: nameOpt }).safeParse(req.body ?? {});
    if (!body.success) return reply.code(400).send({ error: 'bad_request' });
    return run(reply, async () => joinRoom(db, kv, { code, userId: req.userId, name: await myName(req.userId, body.data.name) }));
  });

  app.post('/rooms/:code/ready', { preHandler: auth }, async (req, reply) => {
    const code = codeOf(req.params);
    const body = z.object({ ready: z.boolean() }).safeParse(req.body);
    if (!code || !body.success) return reply.code(400).send({ error: 'bad_request' });
    return run(reply, async () => {
      await setReady(db, kv, { code, userId: req.userId, ready: body.data.ready });
      return reply.code(204).send();
    });
  });

  app.post('/rooms/:code/start', { preHandler: auth }, async (req, reply) => {
    const code = codeOf(req.params);
    if (!code) return reply.code(404).send({ error: 'room_not_found' });
    return run(reply, () => startRound(db, kv, { code, userId: req.userId }));
  });

  app.post('/rooms/:code/again', { preHandler: auth }, async (req, reply) => {
    const code = codeOf(req.params);
    if (!code) return reply.code(404).send({ error: 'room_not_found' });
    return run(reply, async () => {
      await againRound(db, kv, { code, userId: req.userId });
      return reply.code(204).send();
    });
  });

  app.post('/rooms/:code/leave', { preHandler: auth }, async (req, reply) => {
    const code = codeOf(req.params);
    if (!code) return reply.code(404).send({ error: 'room_not_found' });
    await leaveRoom(db, kv, { code, userId: req.userId });
    return reply.code(204).send();
  });

  /**
   * 로비 WebSocket. 처음 5초 안에 { t: 'auth', token }을 보내야 한다 (웹 브라우저는 머리글을 못 붙이고, 주소에 토큰을 두면 기록에 남는다).
   * 그 뒤로 방 상태와 시작 알림을 받고, ping에는 서버 시각으로 답한다 (앱이 시계 차이를 잰다).
   */
  app.get('/rooms/:code/ws', { websocket: true }, (socket, req) => {
    const code = codeOf(req.params);
    const send = (m: ServerMessage) => {
      if (socket.readyState === 1) socket.send(JSON.stringify(m));
    };
    let userId: string | null = null;
    let alive = true;
    const authTimer = setTimeout(() => {
      if (!userId) socket.close(4401, 'auth');
    }, 5000);
    const beat = setInterval(() => {
      if (!alive) return socket.terminate();
      alive = false;
      socket.ping();
    }, 25_000);
    socket.on('pong', () => {
      alive = true;
    });

    socket.on('message', async (raw) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(String(raw)) as ClientMessage;
      } catch {
        return;
      }
      if (msg.t === 'ping') return send({ t: 'pong', c: msg.c, s: Date.now() });
      if (msg.t !== 'auth' || userId || !code) return;
      const id = await tokens.verify(msg.token);
      const room = id ? await findRoom(db, code) : null;
      const state = room ? await roomState(db, kv, room) : null;
      if (!id || !state?.members.some((m) => m.userId === id)) {
        send({ t: 'error', code: !id ? 'unauthorized' : !room ? 'room_not_found' : 'not_member' });
        socket.close(4403, 'forbidden');
        return;
      }
      userId = id;
      clearTimeout(authTimer);
      hub.add(code, socket);
      await markOnline(db, kv, code, id, 1);
      // 출석이 반영된 최신 상태는 발행으로 오지만, 구독이 늦을 수 있어 직접도 한 번 보낸다
      const fresh = await findRoom(db, code);
      if (fresh) send({ t: 'state', state: await roomState(db, kv, fresh) });
    });

    socket.on('close', () => {
      clearTimeout(authTimer);
      clearInterval(beat);
      if (code && userId) {
        hub.remove(code, socket);
        void markOnline(db, kv, code, userId, -1).catch(() => undefined);
      }
    });
  });
}
