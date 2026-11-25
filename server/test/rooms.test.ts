import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { rooms, users } from '../src/db/schema';
import { closeStaleRooms, deleteOldRooms } from '../src/tasks/rooms';

import { setup } from './helpers';

const H = 60 * 60 * 1000;

describe('끝난 방 정리 (maintenance)', () => {
  let t: Awaited<ReturnType<typeof setup>>;
  beforeAll(async () => {
    t = await setup();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  it('끝난 지 30분 지난 방과 2시간 넘게 멈춘 방만 닫는다', async () => {
    const now = new Date('2026-11-25T12:00:00Z');
    const ago = (ms: number) => new Date(now.getTime() - ms);
    const [u] = await t.db.insert(users).values({ name: '게스트 1' }).returning();
    await t.db.insert(rooms).values([
      { code: 'AAAAAA', hostId: u!.id, songId: 'a', level: 2, status: 'finished', createdAt: ago(H), finishedAt: ago(H / 2 + 60_000) },
      { code: 'BBBBBB', hostId: u!.id, songId: 'a', level: 2, status: 'finished', createdAt: ago(H), finishedAt: ago(10 * 60_000) },
      { code: 'CCCCCC', hostId: u!.id, songId: 'a', level: 2, status: 'open', createdAt: ago(3 * H) },
      { code: 'DDDDDD', hostId: u!.id, songId: 'a', level: 2, status: 'open', createdAt: ago(H) },
    ]);
    expect((await closeStaleRooms(t.db, now)).sort()).toEqual(['AAAAAA', 'CCCCCC']);
    const left = await t.db.select({ code: rooms.code, status: rooms.status }).from(rooms);
    expect(Object.fromEntries(left.map((r) => [r.code, r.status]))).toEqual({ AAAAAA: 'closed', BBBBBB: 'finished', CCCCCC: 'closed', DDDDDD: 'open' });
    // 닫힌 방의 코드는 새 방이 다시 쓸 수 있다
    await t.db.insert(rooms).values({ code: 'AAAAAA', hostId: u!.id, songId: 'b', level: 1 });
  });

  it('닫힌 지 30일 지난 방은 지운다', async () => {
    const now = new Date('2026-11-25T12:00:00Z');
    const [u] = await t.db.insert(users).values({ name: '게스트 2' }).returning();
    await t.db.insert(rooms).values([
      { code: 'EEEEEE', hostId: u!.id, songId: 'a', level: 2, status: 'closed', closedAt: new Date(now.getTime() - 31 * 24 * H) },
      { code: 'FFFFFF', hostId: u!.id, songId: 'a', level: 2, status: 'closed', closedAt: new Date(now.getTime() - 2 * 24 * H) },
    ]);
    expect(await deleteOldRooms(t.db, now)).toBe(1);
  });
});
