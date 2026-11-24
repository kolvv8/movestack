// screens.json의 화면 키로 라우트 파일과 키 목록을 만든다.
// 이미 있는 라우트 파일(디자인을 입힌 화면)은 건드리지 않는다.
// 실행: node tools/gen-routes.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const screens = JSON.parse(fs.readFileSync(path.join(root, 'design/data/screens.json'), 'utf8'));
const keys = screens.map((s) => s.key);

const keyFile = path.join(root, 'src/nav/screenKeys.ts');
fs.mkdirSync(path.dirname(keyFile), { recursive: true });
fs.writeFileSync(
  keyFile,
  `// tools/gen-routes.mjs가 design/data/screens.json으로 만든다. 직접 고치지 않는다.\n` +
    `export const SCREEN_KEYS = [\n${keys.map((k) => `  '${k}',`).join('\n')}\n] as const;\n\n` +
    `export type ScreenKey = (typeof SCREEN_KEYS)[number];\n\n` +
    `export const isScreenKey = (k: string): k is ScreenKey => (SCREEN_KEYS as readonly string[]).includes(k);\n`,
);

let made = 0;
for (const k of keys) {
  const file = path.join(root, 'src/app', `${k}.tsx`);
  if (fs.existsSync(file)) continue;
  fs.writeFileSync(file, `import { ScreenStub } from '@/components/ScreenStub';\n\nexport default function Screen() {\n  return <ScreenStub k="${k}" />;\n}\n`);
  made++;
}
console.log(`화면 키 ${keys.length}개, 새 라우트 ${made}개`);
