import { randomInt } from 'node:crypto';

import { and, asc, eq, ne } from 'drizzle-orm';

import { makeRoomCode, MAX_PLAYERS, START_DELAY_MS, type RoomState, type ServerMessage } from '../../shared/room';
import { stars } from '../../shared/score';

import type { Db } from './db';
import { roomMembers, rooms } from './db/schema';
import type { Kv } from './kv';

/** 방 하나의 Key Value 키: 출석(사용자별 연결 수), 알림 채널 */
export const roomKeys = {
  online: (code: string) => `room:${code}:online`,
  events: (code: string) => `room:${code}:events`,
};
const ONLINE_TTL_S = 6 * 3600;

export class RoomError extends Error {
  constructor(
    readonly status: number,
    readonly code: 'room_not_found' | 'room_full' | 'not_member' | 'not_host' | 'not_in_round' | 'bad_state',
  ) {
    super(code);
  }
}

type Room = typeof rooms.$inferSelect;

/** 열린 방 (닫힌 방은 없는 것으로 친다) */
export async function findRoom(db: Db, code: string): Promise<Room | null> {
  const [r] = await db
    .select()
    .from(rooms)
    .where(and(eq(rooms.code, code), ne(rooms.status, 'closed')));
  return r ?? null;
}

async function requireRoom(db: Db, code: string) {
  const r = await findRoom(db, code);
  if (!r) throw new RoomError(404, 'room_not_found');
  return r;
}

/** 방 상태: Postgres의 방과 멤버에 Key Value의 출석을 더한다 (Key Value가 없으면 모두 오프라인으로) */
export async function roomState(db: Db, kv: Kv, room: Room): Promise<RoomState> {
  const members = await db.select().from(roomMembers).where(eq(roomMembers.roomId, room.id)).orderBy(asc(roomMembers.joinedAt));
  const online = await kv.hgetall(roomKeys.online(room.code)).catch(() => ({}) as Record<string, string>);
  return {
    code: room.code,
    songId: room.songId,
    level: room.level,
    mode: room.mode,
    status: room.status,
    maxPlayers: room.maxPlayers,
    startAt: room.status === 'open' ? null : (room.startedAt?.getTime() ?? null),
    members: members.map((m) => ({
      userId: m.userId,
      name: m.name,
      host: m.userId === room.hostId,
      ready: m.userId === room.hostId || m.ready,
      online: Number(online[m.userId] ?? 0) > 0,
      inRound: m.inRound,
      score: m.score,
      bestCombo: m.bestCombo,
      stars: m.stars,
      grades: m.grades,
    })),
  };
}

/** 방의 모든 연결에 알린다 (Key Value 발행: API 인스턴스가 여럿이어도 모두 받는다) */
export async function publish(kv: Kv, code: string, msg: ServerMessage) {
  await kv.publish(roomKeys.events(code), JSON.stringify(msg)).catch(() => 0);
}

async function publishState(db: Db, kv: Kv, code: string) {
  const room = await findRoom(db, code);
  if (room) await publish(kv, code, { t: 'state', state: await roomState(db, kv, room) });
}

/** 방 만들기: 열린 방과 겹치지 않는 코드를 고르고 방장을 첫 멤버로 넣는다 */
export async function createRoom(db: Db, kv: Kv, { hostId, name, songId, level, maxPlayers }: { hostId: string; name: string; songId: string; level: number; maxPlayers: number }): Promise<RoomState> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = makeRoomCode(() => randomInt(0, 1 << 30) / (1 << 30));
    try {
      const room = await db.transaction(async (tx) => {
        const [r] = await tx.insert(rooms).values({ code, hostId, songId, level, maxPlayers: Math.min(MAX_PLAYERS, Math.max(2, maxPlayers)) }).returning();
        await tx.insert(roomMembers).values({ roomId: r!.id, userId: hostId, name, ready: true });
        return r!;
      });
      return roomState(db, kv, room);
    } catch (err) {
      // 코드가 겹치면(열린 방 고유 색인) 다시 뽑는다
      if ((err as { cause?: { code?: string }; code?: string }).cause?.code === '23505' || (err as { code?: string }).code === '23505') continue;
      throw err;
    }
  }
  throw new Error('방 코드를 고르지 못했습니다');
}

/** 방에 들어간다. 이미 멤버면 이름만 바꾼다. 꽉 찬 방은 거절한다 */
export async function joinRoom(db: Db, kv: Kv, { code, userId, name }: { code: string; userId: string; name: string }): Promise<RoomState> {
  const room = await requireRoom(db, code);
  const members = await db.select({ userId: roomMembers.userId }).from(roomMembers).where(eq(roomMembers.roomId, room.id));
  const already = members.some((m) => m.userId === userId);
  if (!already && members.length >= room.maxPlayers) throw new RoomError(409, 'room_full');
  await db
    .insert(roomMembers)
    .values({ roomId: room.id, userId, name })
    .onConflictDoUpdate({ target: [roomMembers.roomId, roomMembers.userId], set: { name } });
  await publishState(db, kv, code);
  return roomState(db, kv, room);
}

async function requireMember(db: Db, room: Room, userId: string) {
  const [m] = await db
    .select()
    .from(roomMembers)
    .where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, userId)));
  if (!m) throw new RoomError(403, 'not_member');
  return m;
}

/** 방 정보 (방 초대 화면: 들어가기 전에도 보인다) */
export async function getRoom(db: Db, kv: Kv, code: string): Promise<RoomState> {
  return roomState(db, kv, await requireRoom(db, code));
}

/** 준비됐어요 (게스트). 방장은 늘 준비 */
export async function setReady(db: Db, kv: Kv, { code, userId, ready }: { code: string; userId: string; ready: boolean }) {
  const room = await requireRoom(db, code);
  await requireMember(db, room, userId);
  await db
    .update(roomMembers)
    .set({ ready })
    .where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, userId)));
  await publishState(db, kv, code);
}

/**
 * 시작 (방장만). 방장과 준비한 사람이 이번 판 참가자가 되고, 3초 뒤의 서버 시각을 시작 시각으로 알린다.
 * 앱은 서버와의 시계 차이를 재 두었다가 같은 순간에 곡을 튼다.
 */
export async function startRound(db: Db, kv: Kv, { code, userId, now = Date.now() }: { code: string; userId: string; now?: number }) {
  const room = await requireRoom(db, code);
  if (room.hostId !== userId) throw new RoomError(403, 'not_host');
  if (room.status !== 'open') throw new RoomError(409, 'bad_state');
  const startAt = now + START_DELAY_MS;
  const members = await db.select().from(roomMembers).where(eq(roomMembers.roomId, room.id));
  const players = members.filter((m) => m.userId === room.hostId || m.ready).map((m) => m.userId);
  await db.transaction(async (tx) => {
    await tx.update(rooms).set({ status: 'playing', startedAt: new Date(startAt), finishedAt: null }).where(eq(rooms.id, room.id));
    for (const m of members) {
      await tx
        .update(roomMembers)
        .set({ inRound: players.includes(m.userId), score: null, bestCombo: null, stars: null, grades: null, recordId: null })
        .where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, m.userId)));
    }
  });
  await publish(kv, code, { t: 'start', startAt, players });
  await publishState(db, kv, code);
  return { startAt, players };
}

/**
 * 이번 판 결과 (기록을 올릴 때 API가 부른다). 바로 보여 주려고 먼저 넣고, 검증에서 거절되면 clearResult로 뺀다.
 * 참가자가 모두 결과를 내면 방을 끝남으로 바꾼다.
 */
export async function submitResult(
  db: Db,
  kv: Kv,
  { code, userId, recordId, score, bestCombo, maxScore, grades }: { code: string; userId: string; recordId: string; score: number; bestCombo: number; maxScore: number; grades: string },
): Promise<string> {
  const room = await requireRoom(db, code);
  const m = await requireMember(db, room, userId);
  if (!m.inRound || room.status === 'open') throw new RoomError(409, 'not_in_round');
  await db
    .update(roomMembers)
    .set({ recordId, score, bestCombo, grades, stars: stars(maxScore ? score / maxScore : 0) })
    .where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, userId)));
  const round = await db.select({ score: roomMembers.score }).from(roomMembers).where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.inRound, true)));
  if (round.length && round.every((r) => r.score != null)) await db.update(rooms).set({ status: 'finished', finishedAt: new Date() }).where(eq(rooms.id, room.id));
  await publishState(db, kv, code);
  return room.id;
}

/** 검증에서 거절된 결과를 뺀다 (Workflows verifyRecord가 부른다) */
export async function clearResult(db: Db, kv: Kv, { roomId, recordId }: { roomId: string; recordId: string }) {
  const [room] = await db.select().from(rooms).where(eq(rooms.id, roomId));
  if (!room) return;
  await db
    .update(roomMembers)
    .set({ score: null, bestCombo: null, stars: null, grades: null })
    .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.recordId, recordId)));
  await publishState(db, kv, room.code);
}

/** 한 판 더 (방장): 로비로 돌아가 준비부터 다시 */
export async function againRound(db: Db, kv: Kv, { code, userId }: { code: string; userId: string }) {
  const room = await requireRoom(db, code);
  if (room.hostId !== userId) throw new RoomError(403, 'not_host');
  await db.transaction(async (tx) => {
    await tx.update(rooms).set({ status: 'open', startedAt: null, finishedAt: null }).where(eq(rooms.id, room.id));
    await tx.update(roomMembers).set({ ready: false, inRound: false, score: null, bestCombo: null, stars: null, grades: null, recordId: null }).where(eq(roomMembers.roomId, room.id));
  });
  await publishState(db, kv, code);
}

/** 방에서 나간다. 방장이 나가면 다음으로 먼저 들어온 사람이 방장, 아무도 없으면 방을 닫는다 */
export async function leaveRoom(db: Db, kv: Kv, { code, userId }: { code: string; userId: string }) {
  const room = await findRoom(db, code);
  if (!room) return;
  await db.delete(roomMembers).where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, userId)));
  const [next] = await db.select().from(roomMembers).where(eq(roomMembers.roomId, room.id)).orderBy(asc(roomMembers.joinedAt)).limit(1);
  if (!next) {
    await db.update(rooms).set({ status: 'closed', closedAt: new Date() }).where(eq(rooms.id, room.id));
    await kv.del(roomKeys.online(code)).catch(() => 0);
    return;
  }
  if (room.hostId === userId) await db.update(rooms).set({ hostId: next.userId }).where(eq(rooms.id, room.id));
  await publishState(db, kv, code);
}

/** 출석: 연결이 생기고 끊길 때 사용자별 연결 수를 센다 */
export async function markOnline(db: Db, kv: Kv, code: string, userId: string, delta: 1 | -1) {
  const key = roomKeys.online(code);
  const n = await kv.hincrby(key, userId, delta).catch(() => 0);
  if (n <= 0) await kv.hdel(key, userId).catch(() => 0);
  await kv.expire(key, ONLINE_TTL_S).catch(() => 0);
  await publishState(db, kv, code);
}
