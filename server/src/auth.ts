import type { FastifyReply, FastifyRequest } from 'fastify';
import { jwtVerify, SignJWT } from 'jose';

/** 게스트 토큰: HS256, 1년. 기기에 저장되고 요청마다 Authorization: Bearer로 온다 */
export function createTokens(secret: string) {
  const key = new TextEncoder().encode(secret);
  return {
    sign: (userId: string) =>
      new SignJWT({ kind: 'guest' }).setProtectedHeader({ alg: 'HS256' }).setSubject(userId).setIssuer('movestack').setIssuedAt().setExpirationTime('365d').sign(key),
    verify: async (token: string): Promise<string | null> => {
      try {
        const { payload } = await jwtVerify(token, key, { issuer: 'movestack', algorithms: ['HS256'] });
        return typeof payload.sub === 'string' ? payload.sub : null;
      } catch {
        return null;
      }
    },
  };
}

export type Tokens = ReturnType<typeof createTokens>;

declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
  }
}

/** 로그인이 필요한 라우트의 preHandler */
export const requireUser = (tokens: Tokens) => async (req: FastifyRequest, reply: FastifyReply) => {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const userId = token ? await tokens.verify(token) : null;
  if (!userId) return reply.code(401).send({ error: 'unauthorized' });
  req.userId = userId;
};
