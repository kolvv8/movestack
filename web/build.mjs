// 웹 사이트(movestackapp.xyz) 빌드: web/public을 web/dist로 복사하고 앱 글꼴을 함께 둔다.
// 딥링크 연결 파일(.well-known)은 공개 값 두 개가 환경 변수에 있을 때만 만든다 (Render 대시보드 movestack-web의 Environment):
// - APPLE_TEAM_ID: Apple 개발자 팀 ID 10자리 → apple-app-site-association (iOS 유니버설 링크)
// - ANDROID_CERT_SHA256: 앱 서명 인증서의 SHA-256 지문 (여럿이면 쉼표로) → assetlinks.json (Android 앱 링크)
// 둘 다 비밀 값이 아니다. 없으면 방 링크는 브라우저의 대체 페이지(room.html)로 열린다.
import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const out = path.join(root, 'dist');
const APP_ID = 'xyz.movestackapp.app';

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(root, '..', 'assets', 'fonts', 'MoveStack-Regular.ttf'), path.join(out, 'fonts', 'MoveStack-Regular.ttf'));

const wellKnown = path.join(out, '.well-known');
fs.mkdirSync(wellKnown, { recursive: true });

const team = (process.env.APPLE_TEAM_ID ?? '').trim();
if (/^[A-Z0-9]{10}$/.test(team)) {
  const aasa = { applinks: { details: [{ appIDs: [`${team}.${APP_ID}`], components: [{ '/': '/room/*', comment: '방 링크' }] }] } };
  fs.writeFileSync(path.join(wellKnown, 'apple-app-site-association'), JSON.stringify(aasa));
  console.log('apple-app-site-association 만듦');
} else if (team) {
  throw new Error('APPLE_TEAM_ID는 영문 대문자와 숫자 10자리입니다');
}

const prints = (process.env.ANDROID_CERT_SHA256 ?? '')
  .split(',')
  .map((s) => s.trim().toUpperCase())
  .filter(Boolean);
if (prints.length) {
  if (!prints.every((p) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(p))) throw new Error('ANDROID_CERT_SHA256 형식은 AA:BB:...(32바이트)입니다');
  const links = [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: APP_ID, sha256_cert_fingerprints: prints } }];
  fs.writeFileSync(path.join(wellKnown, 'assetlinks.json'), JSON.stringify(links));
  console.log('assetlinks.json 만듦');
}

console.log(`웹 빌드 완료: ${path.relative(process.cwd(), out)}`);
