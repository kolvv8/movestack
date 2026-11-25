// 웹 사이트(movestackapp.xyz) 빌드: web/public을 web/dist로 복사하고 앱 글꼴을 함께 둔다.
// 방 링크 대체 페이지와 딥링크 연결 파일(.well-known)은 5-1 방 링크 묶음에서 더한다.
import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(root, '..', 'assets', 'fonts', 'MoveStack-Regular.ttf'), path.join(out, 'fonts', 'MoveStack-Regular.ttf'));
console.log(`웹 빌드 완료: ${path.relative(process.cwd(), out)}`);
