import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { charts } from '../../shared/data';
import { checkRecord, type RecordInput } from '../../shared/records';
import { scoreBlocks, type Grade } from '../../shared/score';
import { songBlocks } from '../../shared/songs';
import { prevWeek, weekKey } from '../../shared/week';
import { records, users, weeklyBests } from '../src/db/schema';
import { keys } from '../src/keys';
import { applyRanking, overallRanking } from '../src/ranking';
import { pendingRecordIds, verifyRecordInDb } from '../src/tasks/records';

import { setup } from './helpers';

const NOW = new Date('2026-11-25T03:00:00Z'); // 한국 시간 수요일 정오, 2026-W48

/** 예시 곡 A Lv 2를 데모 판정대로 춘 기록 (4,700점, 최고 콤보 5) */
function demoRecord(over: Partial<RecordInput> = {}, grades = charts.levels['Lv 2'].map((b) => b.demoGrade ?? 'a').join('')): RecordInput {
  const blocks = songBlocks('a', 2, { noPower: over.noPower });
  const r = scoreBlocks(blocks.map((b, i) => ({ difficulty: b.difficulty, section: b.section, grade: grades[i] as Grade })));
  return {
    clientKey: `k-${Math.random().toString(36).slice(2, 12)}`,
    songId: 'a',
    level: 2,
    grades,
    score: r.score,
    bestCombo: r.best,
    startedAt: new Date(NOW.getTime() - 26_000).toISOString(),
    endedAt: NOW.toISOString(),
    ...over,
  };
}

describe('기록 검증 규칙 (shared/records.ts)', () => {
  it('데모 판정 그대로면 통과: 4,700점 / 만점 6,000', () => {
    const r = demoRecord();
    expect([r.score, r.bestCombo]).toEqual([4700, 5]);
    expect(checkRecord(r, NOW)).toMatchObject({ ok: true, score: 4700, max: 6000, rankable: true });
  });

  it('점수나 콤보가 판정과 다르면, 판정 수가 다르면, 너무 짧으면, Lv 4면 거절', () => {
    expect(checkRecord({ ...demoRecord(), score: 6000 }, NOW)).toEqual({ ok: false, reason: 'score_mismatch' });
    expect(checkRecord({ ...demoRecord(), bestCombo: 25 }, NOW)).toEqual({ ok: false, reason: 'score_mismatch' });
    expect(checkRecord({ ...demoRecord(), grades: 'aaa' }, NOW)).toEqual({ ok: false, reason: 'bad_grades' });
    expect(checkRecord({ ...demoRecord(), startedAt: new Date(NOW.getTime() - 10_000).toISOString() }, NOW)).toEqual({ ok: false, reason: 'too_short' });
    expect(checkRecord({ ...demoRecord(), level: 4 }, NOW)).toEqual({ ok: false, reason: 'locked_level' });
    expect(checkRecord({ ...demoRecord(), endedAt: new Date(NOW.getTime() + 3_600_000).toISOString() }, NOW)).toEqual({ ok: false, reason: 'future' });
  });

  it('파워 무브 빼고 춘 판은 바뀐 차트로 다시 계산한다', () => {
    // 모두 정확이면 파워 무브(후렴 점프 턴 3배 x 2배)가 어려움 무브(2배 x 2배)로 바뀐 만큼 점수가 다르다
    const perfect = 'a'.repeat(charts.levels['Lv 2'].length);
    const r = demoRecord({ noPower: true }, perfect);
    expect(r.score).toBe(demoRecord({}, perfect).score - 200);
    expect(checkRecord(r, NOW).ok).toBe(true);
    expect(checkRecord({ ...r, noPower: false }, NOW)).toEqual({ ok: false, reason: 'score_mismatch' });
  });

  it('판정 불가는 점수와 만점에서 뺀다 (뒤돌기 판정 불가 4,550 / 5,850)', () => {
    const grades = charts.levels['Lv 2'].map((b) => (b.move === 'tback' ? 'u' : (b.demoGrade ?? 'a'))).join('');
    expect(checkRecord(demoRecord({}, grades), NOW)).toMatchObject({ ok: true, score: 4550, max: 5850, judged: 24 });
  });
});

describe('주간 랭킹의 주 (한국 시간 월요일 0시)', () => {
  it.each([
    ['2026-11-25T03:00:00Z', '2026-W48'],
    ['2026-11-29T14:59:59Z', '2026-W48'], // 한국 일요일 23:59
    ['2026-11-29T15:00:00Z', '2026-W49'], // 한국 월요일 0시
    ['2027-01-01T03:00:00Z', '2026-W53'],
    ['2026-01-01T03:00:00Z', '2026-W01'],
  ])('%s → %s', (at, w) => expect(weekKey(new Date(at))).toBe(w));

  it('앞 주', () => {
    expect([prevWeek('2026-W48'), prevWeek('2027-W01'), prevWeek('2026-W01')]).toEqual(['2026-W47', '2026-W53', '2025-W52']);
  });
});

describe('기록 올리기, 검증, 주간 전체 랭킹', () => {
  let t: Awaited<ReturnType<typeof setup>>;
  beforeAll(async () => {
    t = await setup();
  });
  beforeEach(async () => {
    await t.reset();
    t.started.length = 0;
  });
  afterAll(() => t.close());

  const guest = async (name?: string) => {
    const r = await t.app.inject({ method: 'POST', url: '/auth/guest', payload: name ? { name } : {} });
    const body = r.json() as { token: string; me: { id: string } };
    return { token: body.token, id: body.me.id };
  };
  const post = (token: string, payload: object) => t.app.inject({ method: 'POST', url: '/records', headers: { authorization: `Bearer ${token}` }, payload });
  /** 기록을 바로 DB에 넣는다 (검증 단계 시험용) */
  const insert = async (userId: string, rec: RecordInput) => {
    const [r] = await t.db
      .insert(records)
      .values({ ...rec, userId, startedAt: new Date(rec.startedAt), endedAt: new Date(rec.endedAt), noPower: rec.noPower ?? false })
      .returning();
    return r!.id;
  };

  it('올리면 검증 대기로 저장하고 Workflows verifyRecord를 시작한다. 같은 고유 키는 한 번만 저장한다', async () => {
    const g = await guest();
    const rec = demoRecord();
    const first = await post(g.token, rec);
    expect(first.statusCode).toBe(202);
    expect(first.json()).toMatchObject({ status: 'pending' });
    const id = first.json().id as string;
    expect(t.started).toEqual([{ task: 'verifyRecord', args: [id], key: `verify-${id}` }]);
    const again = await post(g.token, rec);
    expect([again.statusCode, again.json().id]).toEqual([200, id]);
    expect(await t.db.select().from(records)).toHaveLength(1);
    const status = await t.app.inject({ method: 'GET', url: `/records/${id}`, headers: { authorization: `Bearer ${g.token}` } });
    expect(status.json()).toEqual({ id, status: 'pending', rejectReason: null });
  });

  it('토큰이 없으면 401, 모양이 틀리면 400', async () => {
    expect((await t.app.inject({ method: 'POST', url: '/records', payload: demoRecord() })).statusCode).toBe(401);
    const g = await guest();
    expect((await post(g.token, { ...demoRecord(), grades: 'xyz' })).statusCode).toBe(400);
    expect((await post(g.token, { ...demoRecord(), songId: 'z' })).statusCode).toBe(400);
  });

  it('검증을 통과하면 그 주 곡별 최고 점수를 남기고, 낮은 점수는 덮어쓰지 않는다', async () => {
    const g = await guest();
    const high = await insert(g.id, demoRecord());
    expect(await verifyRecordInDb(t.db, high, NOW)).toMatchObject({ status: 'verified', week: '2026-W48' });
    const lowGrades = charts.levels['Lv 2'].map((b) => (b.demoGrade === 'a' ? 'b' : (b.demoGrade ?? 'b'))).join('');
    const low = await insert(g.id, demoRecord({}, lowGrades));
    await verifyRecordInDb(t.db, low, NOW);
    const [best] = await t.db.select().from(weeklyBests).where(eq(weeklyBests.userId, g.id));
    expect([best!.score, best!.recordId]).toEqual([4700, high]);
    // 이미 끝난 기록은 다시 검증하지 않는다 (작업을 다시 시도해도 안전)
    expect(await verifyRecordInDb(t.db, high, NOW)).toEqual({ status: 'done' });
  });

  it('점수가 판정과 맞지 않으면 거절하고 이유를 남긴다', async () => {
    const g = await guest();
    const id = await insert(g.id, { ...demoRecord(), score: 6000 });
    expect(await verifyRecordInDb(t.db, id, NOW)).toEqual({ status: 'rejected', reason: 'score_mismatch', roomId: null });
    const [r] = await t.db.select().from(records).where(eq(records.id, id));
    expect([r!.status, r!.rejectReason]).toEqual(['rejected', 'score_mismatch']);
  });

  it('주간 전체 랭킹: 곡별 최고 점수의 합 순서, 내 순위, 참여를 끈 사람은 빠진다', async () => {
    const a = await guest('하린');
    const b = await guest('도윤');
    const c = await guest('숨은 사람');
    const week = weekKey(NOW);
    // 하린: 곡 A 4,700 + 곡 B, 도윤: 곡 A 4,700, 숨은 사람: 참여 끔
    const bGrades = songBlocks('b', 1).map(() => 'a').join('');
    const bBlocks = songBlocks('b', 1);
    const bScore = scoreBlocks(bBlocks.map((x) => ({ difficulty: x.difficulty, section: x.section, grade: 'a' as Grade })));
    for (const [u, rec] of [
      [a.id, demoRecord()],
      [a.id, { ...demoRecord(), songId: 'b' as const, level: 1, grades: bGrades, score: bScore.score, bestCombo: bScore.best, startedAt: new Date(NOW.getTime() - 32_000).toISOString() }],
      [b.id, demoRecord()],
      [c.id, demoRecord()],
    ] as const) {
      const r = await verifyRecordInDb(t.db, await insert(u, rec), NOW);
      if (r.status === 'verified') await applyRanking(t.db, t.kv, r.userId, r.week);
    }
    await t.db.update(users).set({ rankOptIn: false }).where(eq(users.id, c.id));
    await applyRanking(t.db, t.kv, c.id, week);

    const r = await overallRanking(t.db, t.kv, { week, meId: b.id });
    expect(r.rows.map((x) => [x.rank, x.name, x.score, x.songs, x.change])).toEqual([
      [1, '하린', 4700 + bScore.score, 2, 'new'],
      [2, '도윤', 4700, 1, 'new'],
    ]);
    expect([r.total, r.me]).toEqual([2, { rank: 2, score: 4700, songs: 1 }]);

    // Key Value가 비워져도 Postgres에서 다시 만든다
    await t.kv.flushdb();
    const rebuilt = await overallRanking(t.db, t.kv, { week, meId: b.id });
    expect(rebuilt.rows.map((x) => x.name)).toEqual(['하린', '도윤']);
    expect(await t.kv.exists(keys.weekBuilt(week))).toBe(1);
  });

  it('API: 로그인 없이도 보이고, 토큰이 있으면 내 순위. 참여를 끄면 바로 빠진다', async () => {
    const g = await guest('하린');
    const r0 = await verifyRecordInDb(t.db, await insert(g.id, demoRecord({ endedAt: new Date().toISOString(), startedAt: new Date(Date.now() - 26_000).toISOString() })));
    if (r0.status === 'verified') await applyRanking(t.db, t.kv, r0.userId, r0.week);
    const anon = (await t.app.inject({ method: 'GET', url: '/rankings/overall' })).json();
    expect([anon.rows.length, anon.me]).toEqual([1, null]);
    const mine = (await t.app.inject({ method: 'GET', url: '/rankings/overall', headers: { authorization: `Bearer ${g.token}` } })).json();
    expect(mine.me).toEqual({ rank: 1, score: 4700, songs: 1 });
    expect(mine.rows[0].me).toBe(true);
    await t.app.inject({ method: 'PATCH', url: '/me', headers: { authorization: `Bearer ${g.token}` }, payload: { rankOptIn: false } });
    expect((await t.app.inject({ method: 'GET', url: '/rankings/overall' })).json().rows).toEqual([]);
  });

  it('검증 대기에 2분 넘게 머문 기록만 다시 검증할 대상', async () => {
    const g = await guest();
    const old = await insert(g.id, demoRecord());
    await t.db.update(records).set({ createdAt: new Date(Date.now() - 5 * 60_000) }).where(eq(records.id, old));
    await insert(g.id, demoRecord());
    expect(await pendingRecordIds(t.db)).toEqual([old]);
  });
});
