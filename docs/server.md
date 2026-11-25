# 서버 운영 안내

MOVE STACK 서버는 Render 하나에 있다. 구성은 루트의 `render.yaml`(Blueprint)이 원본이다.

## 구성 (리전 싱가포르)

| 이름 | 종류 | 하는 일 |
|---|---|---|
| movestack-api | Web Service (Node) | REST, WebSocket(로비), `/healthz`. `api.movestackapp.xyz` |
| movestack-jobs | Workflow | 다시 시도가 필요한 백그라운드 일 (`server/src/workflows.ts`) |
| movestack-cron | Cron Job (10분마다, UTC) | Workflows `maintenance` 작업을 시작한다 |
| movestack-db | Postgres 17 | 사용자, 기록, 주간 최고 점수, 방. 데이터 원본 |
| movestack-kv | Key Value (무료) | 방 코드, 출석, 랭킹 정렬, 요청 제한. 비워져도 Postgres에서 다시 만든다 |
| movestack-play | 정적 사이트 | 웹 데모 `play.movestackapp.xyz` |
| movestack-web | 정적 사이트 | 랜딩, 방 링크 대체 페이지 `movestackapp.xyz` |

코드: `server/`(API, 작업, Cron), `shared/`(앱과 서버가 같이 쓰는 점수 규칙과 차트), `web/`(웹 사이트).
서버 빌드는 `shared/`와 `design/data/`를 묶어 넣는다 (Render 서비스는 자기 폴더 밖 파일을 읽지 못하므로 rootDir을 두지 않고 루트에서 빌드한다).

## 로컬 개발

```sh
docker compose up -d              # Postgres(55432), Valkey(56379)
cd server
cp .env.example .env              # 값은 로컬용. .env는 커밋하지 않는다
npm ci
npm test                          # 실제 DB와 Key Value로 통합 테스트
npm run build && npm run migrate  # DB 변경 적용
npm run dev                       # API (http://localhost:10000)
```

Workflows 작업을 로컬에서 돌릴 때는 Render CLI(2.35 이상)로 `render workflows dev -- npm run dev:workflows`, API에는 `RENDER_USE_LOCAL_DEV=true`.

## DB 바꾸기

1. `server/src/db/schema.ts`를 고친다
2. `cd server && npm run db:generate` 로 변경 파일(`server/drizzle/`)을 만들어 함께 커밋한다
3. 배포할 때 `preDeployCommand`(`node server/dist/migrate.js`)가 적용한다. 실패하면 배포가 멈추고 이전 버전이 계속 돈다

CI는 schema.ts만 바꾸고 변경 파일을 빠뜨리면 실패한다.

## 배포

- `main`에 푸시하면 GitHub Actions(앱, 서버)가 돈다. 모두 통과해야 Render가 배포한다 (`autoDeployTrigger: checksPass`)
- API는 새 인스턴스가 `/healthz`를 통과한 뒤 바뀐다 (무중단). 이전 인스턴스는 SIGTERM을 받고 진행 중인 요청을 마친 뒤 꺼진다
- 커밋 메시지에 `[skip render]`를 넣으면 배포하지 않는다

## 환경 변수와 비밀 값

| 키 | 어디서 | 쓰는 곳 |
|---|---|---|
| DATABASE_URL | Postgres 연결 (자동) | API, Workflows |
| KV_URL | Key Value 연결 (자동) | API, Workflows |
| JWT_SECRET | 환경 그룹 movestack-server, Render가 만든다 | API |
| WORKFLOW_SLUG | 환경 그룹 (movestack-jobs) | API, Cron |
| RENDER_API_KEY | 처음 적용할 때 대시보드에서 직접 넣는다 | API, Cron |

비밀 값은 저장소에 넣지 않는다. 바꿀 때는 Render 대시보드에서 값을 바꾸고 서비스를 다시 배포한다. JWT_SECRET을 바꾸면 기존 게스트 토큰이 모두 무효가 된다.

## 방 링크와 딥링크

- 방 링크는 `https://movestackapp.xyz/room/코드`. 앱이 깔려 있으면 앱이 바로 열리고(iOS 유니버설 링크, Android 앱 링크), 아니면 웹의 대체 페이지(`web/public/room.html`)가 웹 데모로 이어 준다
- 앱 쪽 설정은 `app.json`의 `ios.associatedDomains`와 `android.intentFilters`. 직접 빌드한 앱(EAS)에서만 동작한다 (Expo Go 아님)
- 웹 쪽 연결 파일은 movestack-web 빌드가 만든다. Render 대시보드 movestack-web의 Environment에 공개 값 두 개를 넣고 다시 배포한다
  - `APPLE_TEAM_ID`: Apple 개발자 팀 ID 10자리
  - `ANDROID_CERT_SHA256`: 앱 서명 인증서의 SHA-256 지문 (`eas credentials`에서 볼 수 있다. 여럿이면 쉼표로)
- 개발 빌드: `eas login` 다음 `eas build --profile development --platform ios` (처음 한 번 Apple 계정 로그인). 프로필은 `eas.json`

## 장애 대응

| 증상 | 확인 | 조치 |
|---|---|---|
| `/healthz`가 503 | `db: down` | Render 대시보드에서 Postgres 상태 확인. API는 Render가 자동으로 다시 띄운다 |
| `/healthz`의 `kv: down` | Key Value 상태 | 방과 로비만 멈춘다. 기록과 랭킹 원본은 Postgres에 있다. Key Value가 돌아오면 다시 채워진다 |
| 기록이 검증 대기에 머묾 | Workflows 실행 기록, API 로그의 "Workflows 작업 시작 실패" | 분당 시작 수 제한이나 일시 장애. 10분마다 maintenance가 다시 시작한다 |
| 방이 닫히지 않음 | movestack-cron 실행 기록, Workflows의 maintenance 실행 기록 | Cron 로그의 RENDER_API_KEY 오류 확인 |
