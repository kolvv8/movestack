/**
 * 환경 변수. 비밀 값은 저장소에 두지 않는다: Render에서는 환경 그룹과 대시보드, 로컬에서는 server/.env(커밋 금지).
 */
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  /** Render가 정해 준다 (기본 10000) */
  PORT: z.coerce.number().int().default(10000),
  DATABASE_URL: z.string().min(1),
  /** Key Value(Valkey, Redis 호환) 연결 주소 */
  KV_URL: z.string().min(1),
  /** 토큰 서명용. Render는 generateValue로 만든다 */
  JWT_SECRET: z.string().min(32),
  /** Workflows 작업을 시작할 때 쓴다 (API, Cron). 없으면 작업을 시작하지 않고 정리 작업이 나중에 다시 시도한다 */
  RENDER_API_KEY: z.string().optional(),
  /** Workflows 서비스 이름. 작업 이름은 `${WORKFLOW_SLUG}/작업` */
  WORKFLOW_SLUG: z.string().default('movestack-jobs'),
  /** 웹에서 API를 부를 수 있는 주소들 (쉼표로) */
  CORS_ORIGINS: z.string().default('https://play.movestackapp.xyz,https://movestackapp.xyz,http://localhost:8081'),
  /** Render가 넣어 주는 배포 커밋 */
  RENDER_GIT_COMMIT: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const r = schema.safeParse(source);
  if (!r.success) {
    const keys = r.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`환경 변수가 없거나 잘못됐습니다: ${keys}`);
  }
  return r.data;
}
