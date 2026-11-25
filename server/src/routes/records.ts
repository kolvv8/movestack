import { and, eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { checkRecord } from '../../../shared/records';
import { weekKey } from '../../../shared/week';
import type { Deps } from '../app';
import { requireUser, type Tokens } from '../auth';
import { records } from '../db/schema';
import { overallRanking } from '../ranking';
import { RoomError, submitResult } from '../rooms';

const recordBody = z.object({
  clientKey: z.string().min(8).max(64),
  songId: z.enum(['a', 'b', 'c']),
  level: z.number().int().min(1).max(5),
  noPower: z.boolean().optional(),
  grades: z.string().regex(/^[abcdu]{1,200}$/),
  score: z.number().int().min(0).max(1_000_000),
  bestCombo: z.number().int().min(0).max(200),
  startedAt: z.iso.datetime(),
  endedAt: z.iso.datetime(),
  roomCode: z
    .string()
    .regex(/^[A-HJ-NP-Z2-9]{6}$/)
    .optional(),
});

/** 기록 올리기와 주간 전체 랭킹 */
export async function recordRoutes(app: FastifyInstance, { deps, tokens }: { deps: Deps; tokens: Tokens }) {
  const auth = requireUser(tokens);

  /**
   * 한 판을 올린다. 저장은 바로 하고(검증 대기), 검증과 랭킹 반영은 Workflows가 한다.
   * 같은 고유 키로 다시 보내면 처음 기록을 돌려준다 (앱의 다시 보내기가 두 번 저장되지 않게).
   */
  app.post('/records', { preHandler: auth, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (req, reply) => {
    const body = recordBody.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: 'bad_request' });
    const { roomCode, ...r } = body.data;
    const [inserted] = await deps.db
      .insert(records)
      .values({ ...r, noPower: r.noPower ?? false, userId: req.userId, startedAt: new Date(r.startedAt), endedAt: new Date(r.endedAt) })
      .onConflictDoNothing({ target: [records.userId, records.clientKey] })
      .returning({ id: records.id, status: records.status });
    const row = inserted ?? (await deps.db.select({ id: records.id, status: records.status }).from(records).where(and(eq(records.userId, req.userId), eq(records.clientKey, r.clientKey))))[0]!;
    // 방에서 춘 판이면 결과를 바로 방에 넣는다 (배틀 결과를 기다리지 않게). 검증에서 거절되면 Workflows가 뺀다
    if (inserted && roomCode) {
      const check = checkRecord(r);
      if (check.ok) {
        try {
          const roomId = await submitResult(deps.db, deps.kv, { code: roomCode, userId: req.userId, recordId: row.id, score: r.score, bestCombo: r.bestCombo, maxScore: check.max, grades: r.grades });
          await deps.db.update(records).set({ roomId }).where(eq(records.id, row.id));
        } catch (err) {
          if (!(err instanceof RoomError)) throw err;
        }
      }
    }
    if (row.status === 'pending') await deps.jobs.start('verifyRecord', [row.id], `verify-${row.id}`);
    return reply.code(inserted ? 202 : 200).send(row);
  });

  app.get<{ Params: { id: string } }>('/records/:id', { preHandler: auth }, async (req, reply) => {
    if (!z.uuid().safeParse(req.params.id).success) return reply.code(404).send({ error: 'not_found' });
    const [r] = await deps.db
      .select({ id: records.id, status: records.status, rejectReason: records.rejectReason })
      .from(records)
      .where(and(eq(records.id, req.params.id), eq(records.userId, req.userId)));
    if (!r) return reply.code(404).send({ error: 'not_found' });
    return r;
  });

  /** 주간 전체 랭킹. 로그인하지 않아도 보이고, 토큰이 있으면 내 순위를 함께 준다 */
  app.get('/rankings/overall', async (req) => {
    const header = req.headers.authorization ?? '';
    const meId = header.startsWith('Bearer ') ? await tokens.verify(header.slice(7)) : null;
    return overallRanking(deps.db, deps.kv, { week: weekKey(), meId: meId ?? undefined });
  });
}
