# MOVE STACK 앱

곡의 BPM 위에 무브를 쌓아 한 곡을 끝까지 추는 댄스 게임. Expo(React Native) + TypeScript 모바일 앱.

## 기준 문서
- design/README.md가 명세다. 화면, 문구, 색, 크기, 점수 규칙은 여기를 따른다
- design/data/screens.json이 화면 70장의 키, 버튼 이동, 문구다. 화면 키를 라우트 이름으로 쓴다
- design/data/moves.json, charts.json을 앱 데이터로 쓴다
- 모양이 애매하면 design/design/Move Stack Prototype.dc.html을 본다. HTML을 옮기지 말고 네이티브 컴포넌트로 다시 만든다
- 문구는 키 표로 관리한다. 한국어가 원문(screens.json)이고, 해커톤 파트너의 팬을 위해 핵심 흐름은 영어판도 둔다. 영어 문구에도 디자인 규칙(가운뎃점 금지, 용어)을 똑같이 지킨다

## 디자인 규칙
- 글꼴은 Anton과 Black Han Sans 하나의 스택, 굵기 400. 13px 미만 금지
- 색은 README의 토큰만 쓴다. 하드코딩한 색 금지
- 뒤로, 닫기, 나가기는 왼쪽 위 44px 동그라미 안의 < 하나. 오른쪽 위 X 금지
- 가운뎃점(U+00B7) 금지. 용어는 무브, 무브 차트, 구간(인트로, 벌스, 후렴, 아웃트로)
- 터치 영역 최소 44px, 주 버튼은 화면 아래 하나

## 개인정보와 카메라
- 자세 인식과 판정은 기기에서만. 플레이 영상은 서버에 올리지 않는다
- 연습 영상은 기본으로 기기에만, 얼굴 가리기 기본 켬

## 서버와 배포
- 서버와 배포는 Render 하나에 둔다. 루트의 render.yaml(Blueprint)로 관리한다
  - API: Web Service(Node, TypeScript), REST와 WebSocket(로비, 배틀 동시 시작), 헬스 체크
  - Postgres(사용자, 기록, 랭킹, 방, 챌린지), Key Value(방 코드, 로비 출석, 랭킹 정렬, 요청 제한)
  - Workflows(Render Workflows, TypeScript SDK `@renderinc/sdk`): 다시 시도와 단계 기록이 필요한 백그라운드 일. 기록 검증과 랭킹 반영, 챌린지 마감(최종 순위, 결승 8명, 배지, 알림), 주간 랭킹 정리, 알림 보내기, 끝난 방 정리. 영상은 다루지 않는다 (판정과 분석은 기기에서)
  - Cron Job: Workflows는 예약 실행이 없으므로 Cron Job이 정해진 시각에 Workflows 실행을 부른다
  - 정적 사이트 둘: 웹 데모(Expo 웹 빌드), 웹(랜딩, 방 링크 대체 페이지, 딥링크 연결 파일, 약관, 개인정보 처리방침)
- 도메인은 movestackapp.xyz. 루트는 웹, play.는 웹 데모, api.는 API. 앱 안의 링크 도메인은 설정 상수 하나로 둔다
- 저장소는 하나(github.com/kolvv8/movestack): 루트에 Expo 앱, server/에 API, web/에 웹
- 핵심 흐름(시작, 홈, 곡 고르기, 무브 차트, 플레이, 결과, 로비, 랭킹)은 Expo 웹에서도 돌아가야 한다. 카메라는 앱 전용
- CI(GitHub Actions)는 푸시와 PR마다 테스트, 타입 검사, 린트, 전환 검사, 웹 빌드를 돌린다
- 비밀 값은 저장소에 넣지 않는다. Render 환경 그룹과 로컬 .env(커밋 금지)에 둔다

## 해커톤
- Extriver Creator-to-CEO Hackathon, 마감 2026-12-05. 파트너 크리에이터는 Tushar Shetty(디자인 예시의 Tushar)
- 혜택: Render 크레딧(Workflows 포함해 활용), .xyz 도메인, Tin Computer(랜딩 페이지용). 웹까지 모두 Render에 두고 Netlify 크레딧은 쓰지 않는다. Best Use of Render와 Stable DevOps 가산점(확장, CI/CD, 모니터링, 복원력, 유지보수)을 노린다

## 작업 단계 (한 번에 하나씩)
순서: 1 → 2 → 3 → 5-1 → 4 → 5-2 → 6 → 7. 5-1까지가 해커톤 판이다.
1. 기초: 토큰, 글꼴, 공통 컴포넌트, 컴포넌트 모음 화면, CI, render.yaml 뼈대
2. 화면 70장: screens.json의 모든 화면과 버튼 이동 (예시 데이터, 서버 일은 알림 띠). 이동을 먼저 모두 잇고, 핵심 흐름 화면부터 완성한다
3. 플레이 엔진: BPM 박 계산, 무브 줄, 가이드 아바타, 데모 판정, 점수, 콤보, 별, 판정 불가, 결과. 웹 데모 배포
4. 카메라 판정: 전면 카메라, 자세 인식, 자리 잡기, 끝 자세 비교로 무브 판정
5. 서버
   - 5-1 (해커톤): 게스트 로그인, 기록 올리기(Workflows로 검증과 랭킹 반영), 랭킹, 방 코드와 로비, 방 링크 딥링크, 끝난 방 정리(Cron Job → Workflows)
   - 5-2: Apple, Google, 카카오, 이메일 로그인, 챌린지와 클립, 알림, 신고
6. 크리에이터: 영상 올리기, 영상에서 무브 읽기, 무브 확인, 공개, 무브 팩, 인증
7. 실시간과 운영: 스테이지, 배틀 실시간 동기화, 스택 배틀 중계, 무브 리액션, 분석 이벤트

## 일하는 방식
- 시작 전에 계획을 보여 주고 승인을 받는다
- 단계가 끝나면 테스트, 타입 검사, 린트를 돌리고 커밋한다
- 점수, 차트 규칙, 무브 전환 검사(design/design/tools/transition-check.mjs)는 테스트로 옮긴다
- 예시 곡 A Lv 2 점수는 4,700점, 별 4개여야 한다 (프로토타입과 같음)
- 프로토타입은 모든 플레이를 Lv 2로 재생하지만, 앱의 첫 실행 첫 곡은 Lv 1 차트로 시작한다
- 라이브러리는 설치 전에 Expo와 맞는 버전인지 확인한다
- README와 다르게 만들어야 하면 이유를 말하고 먼저 묻는다
- GitHub에 올리는 커밋, PR, 이슈에 AI 도구 이름이나 서명 줄(Co-Authored-By, 생성 도구 문구)을 넣지 않는다. 작성자는 kolvv8
