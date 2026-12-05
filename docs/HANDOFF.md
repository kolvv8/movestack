# 작업 이어받기 (2026-12-02 기준, 영어판 전체와 화면 비율 조정 반영)

다른 컴퓨터에서 이어서 작업할 때 이 파일부터 읽는다. 규칙은 루트의 CLAUDE.md, 명세는 design/README.md, 서버 운영은 docs/server.md가 원본이다.
여기에는 그 문서들에 없는 진행 상태와, 지금까지 정한 것, 남은 일을 적는다.

## 1. 새 컴퓨터 준비

```sh
git clone https://github.com/kolvv8/movestack.git
cd movestack
# Node 26 (.node-version). Expo SDK 58은 Node ^22.13 || ^24.3 || ^26
npm ci
npm test && npm run typecheck && npm run lint && npm run check:transitions
npx expo start --web              # 웹에서 보기 (API는 기본으로 실제 서버 api.movestackapp.xyz)
```

서버를 로컬에서 고칠 때만 Docker가 필요하다 (docs/server.md "로컬 개발").

```sh
docker compose up -d
cd server && cp .env.example .env && npm ci && npm test
```

- `.env`와 비밀 값은 저장소에 없다. 로컬 값은 server/.env.example을 복사해 쓰고, 실제 값은 Render 대시보드(환경 그룹 movestack-server)에만 있다
- 글꼴(assets/fonts/MoveStack-Regular.ttf)과 임시 음원(assets/audio)은 커밋되어 있어 다시 만들 필요가 없다
- Claude Code로 이어 갈 때 첫 지시: "CLAUDE.md와 docs/HANDOFF.md 읽고 지금까지 한 것과 남은 것부터 정리해"

## 2. 단계 진행

| 단계 | 상태 |
|---|---|
| 1 기초 | 끝 |
| 2 화면 70장 | 끝 |
| 3 플레이 엔진, 웹 데모 배포 | 끝 |
| 5-1 서버 (해커톤) | 끝. 실제 주소에서 확인까지 끝 |
| 4 카메라 판정 | **시작 안 함. 방향 결정 대기 (아래 4절)** |
| 5-2, 6, 7 | 시작 안 함 |

마지막 커밋 무렵에 한 일 (git log 참고)
- 배틀 데모 점수를 사람마다 조금씩 다르게 (`varyDemo`, src/engine/timeline.ts)
- 버튼 전수 점검과 흐름 점검: 뒤로 규칙, 거쳐 가는 화면, 배틀 결과 뒤로, 아직 없는 기능은 "준비 중" 안내 (src/nav/system.ts), 웹에서도 44px 터치 영역 (src/components/touch.ts)
- 영어판 화면 70장 전부 (src/i18n/en.ts, english.test가 화면 70장을 영어로 그려 한글이 남지 않는지 지킨다)
- 화면 비율 조정: 모든 화면을 폭 402로 그려 실제 폭에 맞춰 통째로 줄이거나 키운다 (src/theme/stage.tsx, README "화면 크기"). 13px, 44px 규칙은 402 기준 값. 안전 영역과 빠르기 슬라이더의 손가락 좌표는 비율로 나눈다. 웹은 폭 500 넘으면(PC) 비율 1
- 웹에서 가로로 눕히면 세로로 돌려 달라는 안내 (src/app/_layout.tsx)
- 확인: 웹에서 화면 70장 x 한국어, 영어 x 폭 320, 360, 402, 430 UI 점검 통과. iOS 시뮬레이터(Expo Go, iPhone 17e 폭 390, iPhone 18 Pro 폭 402)에서 비율 조정, 터치, 화면 전환, 안전 영역 확인. **Android는 아직 안 봄**
- iOS 글자 잘림 고침: 이 글꼴의 본래 줄 높이는 1.505배인데 iOS는 그보다 작은 줄 높이에서 글자를 줄 상자 아래에 붙여 윗부분이 잘렸다 (큰 숫자 4,700). Txt가 iOS에서만 웹처럼 가운데로 내린다 (`font.natural`)
- 언어를 바꾸면 이미 그려진 화면의 읽어 주는 이름(하단바, 뒤로, 버튼, 입력칸)도 바뀌게 공통 컴포넌트가 useTr를 쓴다
- 설정 줄(ListRow)은 누를 동작이 없으면 버튼이 아닌 칸으로 그린다 (비활성 버튼 안의 바꾸기, 신청 버튼이 웹 접근성에서 비활성으로 읽히던 것)
- tools/web-audit flows.js를 지금 명세에 맞춤 (곡 고르기에는 하단바 없음, 시작 전 확인은 파워 무브가 있을 때만, 곡을 마친 뒤 뒤로는 무브 차트로, 영어 화면의 Korean 칸). 11개 흐름 문제 0건 (오류는 로컬 주소에서 실제 API를 부르는 CORS뿐)
- iOS 시뮬레이터로 보기: `npx expo start --go` 후 시뮬레이터에서 Expo Go로 연다. 특정 화면은 `exp://<맥 IP>:8081/--/result` 처럼 연다. 처음 한 번 Expo Go 내려받기(156MB)가 오래 걸린다

## 3. 배포 상태

모두 Render 하나 (Blueprint movestack, 리전 싱가포르). `main`에 푸시하면 CI가 통과한 뒤 자동 배포된다.

| 주소 | 내용 |
|---|---|
| https://movestackapp.xyz | 웹 (랜딩, 방 링크 대체 페이지, 약관) |
| https://play.movestackapp.xyz | 웹 데모 (Expo 웹 빌드) |
| https://api.movestackapp.xyz/healthz | API 헬스 체크 |
| https://movestack-api-gzwt.onrender.com | API의 Render 기본 주소. `movestack-api.onrender.com`은 다른 사람 서버이니 쓰지 않는다 |

- 도메인: gen.xyz에서 등록 (자동 갱신 끔, 1년). 네임서버는 gen.xyz 기본
  - 루트 A 216.24.57.1
  - www CNAME movestack-web.onrender.com
  - api CNAME movestack-api-gzwt.onrender.com
  - play CNAME movestack-play.onrender.com
  - 네 주소 모두 https 인증서 발급 끝
- Render 크레딧: 해커톤 혜택 $50, 결제 카드 등록됨
- Render API 키 이름은 movestack-workflows (권한: Workflows 읽기, 작업 실행만). 값은 대시보드에만 있다
- 실제 주소에서 확인 끝: 게스트 로그인, 기록 올리기, Workflows 검증과 랭킹 반영, 주간 랭킹, 방 코드와 로비, 배틀 동시 시작, 방 링크로 친구 참가, Cron → Workflows 끝난 방 정리
- 다음 작업을 시작할 때 먼저 https://api.movestackapp.xyz/healthz 가 정상인지 본다

## 4. 결정 대기: 카메라 판정

지금 앱에는 카메라와 자세 인식 코드가 없다. 판정은 데모 판정(미리 정한 결과)이고, 플레이 화면의 "내 카메라" 칸은 예시 그림이다.
마감(2026-12-05)까지 시간이 짧아 아래 셋 중에서 고르기로 했고, 아직 답을 받지 않았다. 고르기 전에는 시작하지 않는다.

| 안 | 내용 | 비고 |
|---|---|---|
| 가. 웹 카메라 판정 (시험판) | 브라우저 안에서 MediaPipe Pose로 자세를 읽고 무브 끝 자세 각도를 비교. 영상은 기기 밖으로 나가지 않음. 실패하면 데모 판정으로 | 2~3일, 웹캠으로 직접 맞춰 봐야 함. CLAUDE.md의 "카메라는 앱 전용" 규칙을 바꿔야 함 |
| 나. 원래 계획대로 앱 카메라 | vision-camera와 기기 안 자세 모델 | EAS 개발 빌드와 Apple 계정이 필요해 마감 전에는 위험 |
| 다. 해커톤까지는 데모 판정 유지 | 제출 자료와 시연 준비에 집중, 카메라는 마감 뒤 4단계로 | 추천안 |

4단계를 시작하면 기준은 design/design/tools/camera-test.html (전신 프레임, 관절 신뢰도, 끝 자세 각도)이다.

## 5. 남은 일 (2026-12-05 기준)

### 제출 (2026-12-05)
- 끝: 시연 영상 https://youtu.be/m562sUtQ9us (실제 웹 데모를 가상 폰 두 대로 녹화, 영어 음성 합성 내레이션과 자막, 2분 10초). SUBMISSION.md의 Demo video 칸에 넣음
- 끝: 저장소 공개. 공개 전에 초기 커밋 39개의 작성자 메일을 GitHub 비공개 주소로 바꾸고 강제 푸시 (그래서 12-05 전 커밋 번호는 모두 바뀌었다)
- 끝: 제출 양식 답(영어판, 한국어판)과 YouTube 제목, 설명은 private/submission-form.md
- 남음 (직접): 양식의 최종 제출, 실제 폰 두 대로 배틀 한 판과 진동 확인, Render 대시보드에서 Workflows 실행 기록 확인
- 카메라 방향은 "다"안(해커톤까지 데모 판정 유지)으로 갔다 (4절)
- 시연 녹화로 운영 서버에 게스트 4명과 기록 몇 개가 생겼다 (이번 주 랭킹의 "Guest 숫자")

### 마감 전, 맡기면 할 수 있는 것
7. 끝: 웹 랜딩, 방 링크 대체 페이지, 약관, 개인정보 처리방침을 영어 본문 + 한국어 보조로 (앱과 같이 영어 기본)
8. 끝 (12-05): 제출 양식에 맞춘 설명문, 시연 영상과 자막
9. 끝 (12-03 최종 검토): 음원을 폰 스피커에 맞게 다시 만듦, 구간 연습 빠르기에서 음높이 유지, 설정의 소리와 진동, 거울 모드, 가이드를 크게를 플레이에 반영하고 판정 진동, 누르는 것 모두 눌림 반응, 판정 튀어나오기와 콤보 튀기기, 결과 점수 올라가기와 별, 막대 차례로. 진동은 실제 폰에서 아직 확인 안 함
   - 12-04 점검: 로컬 Postgres와 Valkey로 서버 테스트 34개, 로컬 서버와 웹 데모로 두 사람 배틀(방 만들기, 링크로 들어가기, 준비, 동시 시작 20ms 차, 결과, 기록 검증과 랭킹), iOS 시뮬레이터 플레이, 무브 배우기, 구간 연습. 고친 것: iOS 플레이 중 멈춤(transform), 영어판 게스트 아바타 글자 "게" → "G", 내가 1위일 때 "Me is #1" → "You're #1"

### 마감 뒤
10. 4단계 카메라 판정 (기준: design/design/tools/camera-test.html)
11. EAS 개발 빌드, Apple Team ID와 Android 인증서 지문 (딥링크 연결 파일, docs/server.md)
12. Android: 12-04 에뮬레이터(Pixel 7, API 36) Expo Go에서 곡 고르기, 플레이, 결과의 비율 조정과 글자 잘림 없음 확인. 실제 Android 폰과 나머지 화면은 아직
13. 웹 체크 상자가 aria-checked를 내지 않는다 (스크린 리더가 체크 여부를 못 읽음)
14. npm audit 경고 21건(심각 1건) 검토. 강제 수정은 Expo 버전을 깰 수 있어 하지 않았다
15. 5-2, 6, 7단계

## 6. 지금까지 정한 것 (CLAUDE.md에 없는 것)

- 색: README 표에 없지만 프로토타입이 쓰는 색도 토큰으로 넣었다 (src/theme/tokens.ts, README에도 반영)
- 글꼴: Anton(라틴, 숫자)과 Black Han Sans(한글)를 합친 글꼴 하나, 이름 MoveStack. RN은 글꼴 사이 대체가 안 되기 때문 (tools/build-font.py)
- 뒤로: 기록이 있으면 이전 화면으로, 없으면 screens.json의 뒤로 대상으로. 규칙은 README "뒤로" 절
- 음원: 진짜 곡 대신 118 BPM 박 소리를 만들어 쓴다 (tools/build-audio.mjs, lame 또는 ffmpeg). 곡 B와 C는 만든 차트. 폰 스피커는 300Hz 아래를 거의 못 내므로 가운데 소리를 채우고 하이햇 쉿소리를 줄였다 (전에는 폰에서 들리는 소리의 70~88%가 쉿소리)
- 설정의 플레이 켜고 끄기: 소리와 진동을 끄면 음원 소리와 판정 진동을 끄고(박 시계는 그대로) 표시를 뺀다. 거울 모드를 끄면 가이드를 좌우로 뒤집는다. 가이드를 크게를 끄면 가이드를 0.8배로
- 판정 진동: 정확은 보통, 근접은 가볍게, 어긋남과 놓침은 울리지 않는다
- 스타일의 transform은 늘 배열로 둔다. `조건 ? [...] : undefined`처럼 빠졌다 생겼다 하면 네이티브 개발 모드(Expo Go)가 null 검사에서 멈춘다 (웹은 괜찮아 웹 점검으로는 안 보인다). 12-04 iOS에서 플레이 중 멈춤으로 찾음
- 서버는 Supabase 대신 Render 중심 (해커톤 혜택 때문). 해커톤 판 로그인은 게스트와 이메일
- 저장소는 하나, 공개 (12-05부터), 조직 없음. 작성자 kolvv8, 커밋 메일은 GitHub 비공개 주소
- 영어판: 인도와 영어권 팬을 위해 화면 70장 모두. 한국어가 원문이지만 **앱의 처음 언어는 영어** (기기 언어를 따르지 않음. 설정에서 한국어를 고르면 저장, 웹은 `?lang=ko`)
- 보고와 안내는 한국어로 한다
- 커밋, PR, 이슈에 AI 도구 이름이나 Co-Authored-By 줄을 넣지 않는다
- 저장소 루트의 개인 PDF(해커톤 안내문)는 커밋하지 않는다

## 7. 점검 도구

- `npm test`: 점수(예시 곡 A Lv 2 = 4,700점, 별 4개), 차트 규칙, 버튼 이동, 뒤로, 영어판, 디자인 규칙
- `npm run check:transitions`: 무브 전환 검사
- tools/web-audit/: 웹 빌드를 Chrome으로 열어 버튼 전수, 흐름, UI 깨짐을 점검하는 스크립트 (사용법은 그 폴더의 README.md)
