// 무브 전환 검사를 돌리고, 무리한 연결이 한 곳이라도 있으면 실패한다 (CI용).
// 원본 검사기 design/design/tools/transition-check.mjs는 결과만 출력하고 종료 코드를 바꾸지 않는다.
import { spawnSync } from 'node:child_process';

const r = spawnSync(process.execPath, ['design/design/tools/transition-check.mjs', 'design/design/tools/move-stack-build.js'], { encoding: 'utf8' });
process.stdout.write(r.stdout);
process.stderr.write(r.stderr);

const counts = [...r.stdout.matchAll(/무리한 연결 (\d+)곳/g)].map((m) => Number(m[1]));
if (r.status !== 0 || counts.length !== 5 || counts.some((n) => n > 0)) {
  console.error(`전환 검사 실패: 레벨 ${counts.length}개, 무리한 연결 ${counts.join(', ')}`);
  process.exit(1);
}
console.log('전환 검사 통과: Lv 1~5 무리한 연결 0곳');
