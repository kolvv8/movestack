import { Render } from '@renderinc/sdk';

import type { Env } from './env';

/** Workflows 작업 시작. 실패해도 요청은 성공시키고, 남은 일은 정리 작업(maintenance)이 다시 시도한다 */
export interface Jobs {
  start(task: string, args: unknown[], idempotencyKey?: string): Promise<string | null>;
}

export function renderJobs(env: Env, log: (msg: string, extra?: object) => void = defaultLog): Jobs {
  const local = process.env.RENDER_USE_LOCAL_DEV === 'true';
  if (!env.RENDER_API_KEY && !local) {
    log('RENDER_API_KEY가 없어 Workflows 작업을 시작하지 않습니다');
    return { start: async () => null };
  }
  const render = new Render(env.RENDER_API_KEY ? { token: env.RENDER_API_KEY } : undefined);
  return {
    async start(task, args, idempotencyKey) {
      try {
        const run = await render.workflows.startTask(`${env.WORKFLOW_SLUG}/${task}`, args, idempotencyKey ? { idempotencyKey } : undefined);
        return run.taskRunId;
      } catch (err) {
        // 분당 시작 수 제한(429)이나 일시 장애: 기록은 대기 상태로 남고 maintenance가 다시 시작한다
        log('Workflows 작업 시작 실패', { task, err: err instanceof Error ? err.message : String(err) });
        return null;
      }
    },
  };
}

function defaultLog(msg: string, extra?: object) {
  console.warn(JSON.stringify({ level: 'warn', msg, ...extra }));
}
