/**
 * 기록 올리기 대기열과 전체 랭킹 보드 테스트.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { toGlobalBoard } from '@/api/rankings';
import { flushRecords, newClientKey, pendingRecords, submitRecord } from '@/api/records';
import { resetSession } from '@/api/session';
import { API_URL } from '@/config';
import type { RecordInput } from '@shared/records';

type Reply = { status: number; body?: unknown } | 'offline';

function fakeServer(handler: (method: string, path: string, body: unknown) => Reply) {
  const calls: { method: string; path: string; body: unknown }[] = [];
  (global.fetch as jest.Mock).mockImplementation(async (url: string, init: RequestInit = {}) => {
    const method = init.method ?? 'GET';
    const path = url.replace(API_URL, '');
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    const r = handler(method, path, body);
    if (r === 'offline') throw new TypeError('Network request failed');
    return { ok: r.status < 400, status: r.status, json: async () => r.body };
  });
  return calls;
}

const guest = (method: string, path: string): Reply | null => (path === '/auth/guest' ? { status: 201, body: { token: 't1', me: { id: 'u1', name: '게스트 1', rankOptIn: true } } } : null);

const rec = (over: Partial<RecordInput> = {}): RecordInput => ({
  clientKey: newClientKey(),
  songId: 'a',
  level: 2,
  grades: 'a'.repeat(25),
  score: 6000,
  bestCombo: 25,
  startedAt: '2026-11-25T03:00:00.000Z',
  endedAt: '2026-11-25T03:00:26.000Z',
  ...over,
});

beforeEach(async () => {
  await resetSession();
  await AsyncStorage.clear();
});

describe('기록 올리기 대기열', () => {
  it('보내면 대기열이 빈다', async () => {
    const calls = fakeServer((m, p) => guest(m, p) ?? { status: 202, body: { id: 'r1', status: 'pending' } });
    expect(await submitRecord(rec())).toBe(true);
    expect(calls.map((c) => `${c.method} ${c.path}`)).toEqual(['POST /auth/guest', 'POST /records']);
    expect(await pendingRecords()).toEqual([]);
  });

  it('연결이 없으면 기기에 남겨 두고, 나중에 보낸다', async () => {
    fakeServer(() => 'offline');
    const r = rec();
    expect(await submitRecord(r)).toBe(false);
    expect(await pendingRecords()).toEqual([r]);
    const calls = fakeServer((m, p) => guest(m, p) ?? { status: 202, body: { id: 'r1', status: 'pending' } });
    expect(await flushRecords()).toBe(0);
    expect(calls.find((c) => c.path === '/records')?.body).toEqual(r);
  });

  it('서버가 모양이 틀렸다고 거절한 기록(400)은 버리고, 서버 오류(500)는 남긴다', async () => {
    fakeServer((m, p, body) => guest(m, p) ?? ((body as RecordInput).score === 1 ? { status: 400, body: { error: 'bad_request' } } : { status: 500 }));
    await submitRecord(rec({ score: 1 }));
    expect(await pendingRecords()).toEqual([]);
    const keep = rec();
    expect(await submitRecord(keep)).toBe(false);
    expect(await pendingRecords()).toEqual([keep]);
  });
});

describe('전체 랭킹 보드', () => {
  it('서버 랭킹을 예시 보드 모양으로 바꾼다', () => {
    const b = toGlobalBoard({
      week: '2026-W48',
      total: 40,
      rows: [
        { rank: 1, userId: 'x', name: '하린', score: 9400, songs: 2, change: 'new', me: false },
        { rank: 2, userId: 'u1', name: '게스트 4268', score: 4700, songs: 1, change: 1, me: true },
        { rank: 3, userId: 'y', name: '도윤', score: 4100, songs: 1, change: -2, me: false },
      ],
      me: { rank: 2, score: 4700, songs: 1 },
    });
    expect(b.rows.map((r) => [r.r, r.ch, r.name, r.sub, r.val, r.chg, r.me])).toEqual([
      [1, '하', '하린', '이번 주 2곡', '9,400', '새로', false],
      [2, '게', '게스트 4268', '이번 주 1곡', '4,700', '+1', true],
      [3, '도', '도윤', '이번 주 1곡', '4,100', '-2', false],
    ]);
    expect([b.headRight, b.me]).toEqual(['이번 주, 40명', { rank: '2위', text: '상위 5%, 이번 주 4,700점' }]);
    expect(toGlobalBoard({ week: '2026-W48', total: 0, rows: [], me: { rank: null, score: 0, songs: 0 } }).me).toEqual({ rank: '-', text: '이번 주 0점' });
  });
});
