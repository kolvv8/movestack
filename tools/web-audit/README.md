# 웹 점검 도구

웹 빌드를 설치된 Chrome으로 열어 점검한다. 앱 테스트(jest)와 따로 돌리는 수동 도구라 CI에는 넣지 않았다.

```sh
# 1. 웹 빌드 (저장소 루트에서)
npm run build:web
# 2. 이 폴더에서 한 번만
cd tools/web-audit && npm ci
# 3. 빌드를 로컬에서 띄운다 (다른 터미널)
node serve.js ../../dist 8790
```

| 스크립트 | 하는 일 | 사용 |
|---|---|---|
| serve.js | 빌드 폴더를 띄운다. 없는 주소는 index.html로 | `node serve.js <dist> <port>` |
| audit5.js | 화면 70장의 버튼을 모두 눌러 보고 결과를 적는다 (이동, 알림 띠, 화면 변화, 아무 일 없음). 시트나 탭이 열리면 두 단계까지 더 들어간다 | `node audit5.js ../../design/data/screens.json out.json http://localhost:8790` |
| flows.js | 처음 실행부터 사용자처럼 따라가며 도착 화면과 오류를 적는다 | `node flows.js http://localhost:8790 flows.json shots/` |
| ui-scan.js | 화면 밖으로 나간 요소, 잘린 글자, 버튼 밖 글자, 겹친 글자, 가려진 버튼을 찾고 사진을 남긴다 | `node ui-scan.js ../../design/data/screens.json ui.json shots/ http://localhost:8790` |
| sheet2.js | 사진을 8장씩 한 장에 모은다 | `node sheet2.js shots/ -ko-360x800.png sheets/` |

ui-scan.js 환경 변수
- `VIEWS='[[360,640],[402,874]]'`: 검사할 화면 크기 (기본 360x800, 402x800)
- `LANGS=ko,en`: 언어
- `SHOTS=play,result`: 이 화면만 사진

audit5.js, flows.js 환경 변수
- `VIEW='[360,640]'`: 화면 크기 (기본 402x874). 화면은 402 폭으로 그려 비율 조정되므로 402가 아닌 크기로도 한 번 돌려 본다

결과의 "NOTHING"은 실제 문제가 아닐 수도 있다. 이미 고른 칸을 다시 누른 것, 웹 공유 창, 화면 밖 버튼은 눈으로 확인한다.
