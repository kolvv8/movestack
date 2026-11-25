// Cron Job(10분마다): Workflows에는 예약 실행이 없으므로 여기서 maintenance 작업을 시작한다.
// 같은 10분 칸에 두 번 돌아도 작업은 한 번만 시작되게 고유 키를 붙인다.
import { Render } from '@renderinc/sdk';

const token = process.env.RENDER_API_KEY;
const slug = process.env.WORKFLOW_SLUG ?? 'movestack-jobs';
if (!token && process.env.RENDER_USE_LOCAL_DEV !== 'true') {
  console.error(JSON.stringify({ level: 'error', msg: 'RENDER_API_KEY가 없습니다' }));
  process.exit(1);
}
const slot = new Date(Math.floor(Date.now() / 600_000) * 600_000).toISOString();
const render = new Render(token ? { token } : undefined);
const run = await render.workflows.startTask(`${slug}/maintenance`, [], { idempotencyKey: `maintenance-${slot}` });
console.log(JSON.stringify({ level: 'info', msg: 'maintenance 시작', taskRunId: run.taskRunId, slot }));
