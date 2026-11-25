// 서버 빌드: TypeScript를 한 파일씩 묶는다. 같이 쓰는 코드(../shared)와 무브 데이터(../design/data)는 묶어 넣고,
// npm 패키지는 node_modules에서 읽게 둔다. Render는 저장소 루트에서 `node server/dist/<파일>.js`로 실행한다.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/index.ts', 'src/workflows.ts', 'src/cron.ts', 'src/migrate.ts'],
  outdir: 'dist',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  sourcemap: true,
  logLevel: 'info',
});
