import { randomInt } from 'node:crypto';

import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { cleanName, guestName, type Me } from '../../../shared/user';
import { weekKey } from '../../../shared/week';
import type { Deps } from '../app';
import { requireUser, type Tokens } from '../auth';
import { users } from '../db/schema';
import { applyRanking } from '../ranking';

const toMe = (u: typeof users.$inferSelect): Me => ({ id: u.id, name: u.name, rankOptIn: u.rankOptIn });

const nameField = z.string().transform((s, ctx) => {
  const name = cleanName(s);
  if (!name) ctx.addIssue({ code: 'custom', message: 'bad_name' });
  return name ?? '';
});

/** 게스트 로그인과 내 정보 */
export async function meRoutes(app: FastifyInstance, { deps, tokens }: { deps: Deps; tokens: Tokens }) {
  const auth = requireUser(tokens);

  // 게스트 만들기: 기기마다 한 번. 같은 주소에서 1분에 10번까지
  app.post('/auth/guest', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req, reply) => {
    const body = z.object({ name: nameField.optional(), rankOptIn: z.boolean().optional() }).safeParse(req.body ?? {});
    if (!body.success) return reply.code(400).send({ error: 'bad_request' });
    const [u] = await deps.db
      .insert(users)
      .values({ name: body.data.name ?? guestName(randomInt(1000, 10000)), rankOptIn: body.data.rankOptIn ?? true })
      .returning();
    return reply.code(201).send({ token: await tokens.sign(u!.id), me: toMe(u!) });
  });

  app.get('/me', { preHandler: auth }, async (req, reply) => {
    const [u] = await deps.db.update(users).set({ lastSeenAt: new Date() }).where(eq(users.id, req.userId)).returning();
    if (!u) return reply.code(401).send({ error: 'unknown_user' });
    return toMe(u);
  });

  app.patch('/me', { preHandler: auth }, async (req, reply) => {
    const body = z.object({ name: nameField.optional(), rankOptIn: z.boolean().optional() }).strict().safeParse(req.body ?? {});
    if (!body.success) return reply.code(400).send({ error: body.error.issues.some((i) => i.message === 'bad_name') ? 'bad_name' : 'bad_request' });
    const [u] = await deps.db.update(users).set(body.data).where(eq(users.id, req.userId)).returning();
    if (!u) return reply.code(401).send({ error: 'unknown_user' });
    // 전체 랭킹 참여를 바꾸면 이번 주 랭킹에 바로 넣거나 뺀다 (Key Value가 없으면 다음에 다시 만들 때 맞춰진다)
    if (body.data.rankOptIn !== undefined) await applyRanking(deps.db, deps.kv, u.id, weekKey()).catch(() => null);
    return toMe(u);
  });
}
