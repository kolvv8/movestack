// 흐름 점검: 실제 사용자처럼 처음부터 따라간다. 단계마다 도착한 화면, 알림 띠, 오류를 적고, 기대와 다르면 표시한다.
// 사용: node flows.js <base> <출력 json> <스크린샷 폴더>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
// 화면 크기: VIEW='[360,640]' (기본 402x874, 비율 1)
const VIEW = process.env.VIEW ? (([width, height]) => ({ width, height }))(JSON.parse(process.env.VIEW)) : { width: 402, height: 874 };
const [, , BASE, outPath, shots] = process.argv;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const results = [];

  async function flow(name, fn) {
    const ctx = await browser.newContext({ viewport: VIEW });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('console', (m) => m.type() === 'error' && !/Failed to load resource|127\.0\.0\.1:9|ERR_CONNECTION/.test(m.text()) && errors.push('console ' + m.text().slice(0, 160)));
    const steps = [];
    let n = 0;
    const where = () => new URL(page.url()).pathname.slice(1) || '(root)';
    const toast = () => page.evaluate(() => [...document.querySelectorAll('[aria-live]')].map((e) => e.innerText.trim()).filter(Boolean).join(' / '));
    const shot = async (tag) => page.screenshot({ path: path.join(shots, `${name}-${String(++n).padStart(2, '0')}-${tag}.png`) }).catch(() => null);
    const api = {
      page,
      async open(p) {
        // 흐름은 한국어 버튼 이름으로 따라간다 (앱 기본은 영어)
        await page.goto(BASE + '/' + p + (p.includes('?') ? '&' : '?') + 'lang=ko', { waitUntil: 'networkidle' });
        await page.waitForTimeout(900);
        steps.push({ do: `열기 /${p}`, at: where() });
      },
      async tap(text, expect, opts = {}) {
        const rec = { do: `"${text}"`, expect };
        try {
          const loc = opts.role ? page.getByRole(opts.role, { name: text, exact: true }) : page.getByText(text, { exact: !opts.loose });
          const c = await loc.count();
          if (!c) throw new Error('버튼 없음');
          await loc.nth(opts.nth ?? c - 1).scrollIntoViewIfNeeded();
          await loc.nth(opts.nth ?? c - 1).click({ timeout: 4000 });
          await page.waitForTimeout(opts.wait ?? 900);
          rec.at = where();
          const t = await toast();
          if (t) rec.toast = t;
          if (expect && rec.at !== expect) rec.problem = `기대 ${expect}, 실제 ${rec.at}`;
        } catch (e) {
          rec.at = where();
          rec.problem = String(e.message).split('\n')[0].slice(0, 100);
          await shot('problem');
        }
        steps.push(rec);
        return rec;
      },
      // 뒤로 버튼은 한국어 화면에서 "뒤로", 영어 화면에서 "Back"
      async back(expect) {
        return api.tap(/^(뒤로|Back)$/, expect, { role: 'button', nth: 0 });
      },
      async tab(name, expect) {
        return api.tap(name, expect, { role: 'tab', nth: 0 });
      },
      async waitFor(re, ms, label) {
        const rec = { do: label };
        try {
          await page.waitForURL((u) => re.test(u.pathname), { timeout: ms });
          await page.waitForTimeout(1200);
          rec.at = where();
          const t = await toast();
          if (t) rec.toast = t;
        } catch {
          rec.at = where();
          rec.problem = `${ms / 1000}초 안에 ${re} 로 가지 않음`;
          await shot('problem');
        }
        steps.push(rec);
      },
      async text(re, label) {
        const body = await page.evaluate(() => document.body.innerText);
        const ok = re.test(body);
        steps.push({ do: `확인: ${label}`, at: where(), ...(ok ? {} : { problem: `화면에 ${re} 없음` }) });
        if (!ok) await shot('check');
        return ok;
      },
      shot,
    };
    try {
      await fn(api);
    } catch (e) {
      steps.push({ do: '흐름 중단', problem: String(e.message).slice(0, 160) });
    }
    results.push({ name, steps, errors });
    console.log(`${name}: ${steps.filter((s) => s.problem).length} problems, ${errors.length} errors`);
    await ctx.close();
  }

  // 1. 첫 실행: 스플래시 → 소개 → 로그인 → 가입 없이 → 첫 실행 → 첫 판(Lv 1) → 결과
  await flow('1-first-run', async (f) => {
    await f.open('');
    await f.page.waitForTimeout(2500);
    f.page.url();
    await f.tap('시작하기', 'nlg');
    await f.tap('가입 없이 둘러보기', 'mfr');
    await f.tap('첫 곡 바로 추기', 'play');
    await f.text(/Lv 1/, '첫 판은 Lv 1');
    await f.waitFor(/result/, 70000, '곡 끝까지 → 결과');
    await f.text(/Lv 1/, '결과도 Lv 1');
    await f.shot('result');
    await f.back('home');
    await f.tab('챌린지', 'sch');
    await f.tab('랭킹', 'brk');
    await f.tab('MY', 'mfm');
    await f.tab('춤추기', 'song');
    // 곡 고르기에는 하단바가 없다 (screens.json tabBar: false)
    await f.back('home');
  });

  // 2. 곡 고르기 → 곡 B → 차트 → 안전 확인 → 플레이 → 결과 → 다시 추기 → 플레이 나가기
  await flow('2-song-b', async (f) => {
    await f.open('home');
    await f.tab('춤추기', 'song');
    await f.tap('예시 곡 B', 'song', { loose: true });
    await f.tap('차트 보기', 'chart');
    await f.text(/예시 곡 B/, '차트가 곡 B');
    // 시작 전 확인은 파워 무브가 있는 차트에서만 나온다
    const s = await f.tap('시작하기');
    if (s.at === 'safe') await f.tap('시작하기', 'play');
    else if (s.at !== 'play') s.problem = `기대 safe 또는 play, 실제 ${s.at}`;
    await f.waitFor(/result/, 80000, '곡 B 끝까지 → 결과');
    await f.text(/예시 곡 B/, '결과가 곡 B');
    await f.tap('다시 추기', 'play');
    await f.back();
    await f.shot('after-exit-play');
  });

  // 3. 차트 → 먼저 보기(무브 배우기) → 다음 무브 → 카메라로 따라 해 보기 → 뒤로 → 뒤로
  await flow('3-learn', async (f) => {
    await f.open('home');
    await f.tap('바로 추기', 'chart');
    await f.tap('먼저 보기', 'learn');
    const before = await f.page.evaluate(() => document.body.innerText.split('\n').slice(0, 6).join(' '));
    await f.tap('다음 무브', 'learn');
    const after = await f.page.evaluate(() => document.body.innerText.split('\n').slice(0, 6).join(' '));
    if (before === after) f.page && (await f.text(/^$/, '다음 무브로 무브 이름이 바뀜'));
    await f.tap('카메라로 따라 해 보기', 'prac');
    await f.back('learn');
    await f.back('chart');
    await f.back('home');
  });

  // 4. 구간 연습: 차트 → 구간 연습 → 이 무브 4번 반복 → 연습 플레이 → 끝
  await flow('4-practice', async (f) => {
    await f.open('home');
    await f.tap('바로 추기', 'chart');
    await f.tap('구간 연습', 'prac');
    await f.shot('prac');
    await f.tap('이 무브 4번 반복', 'play');
    await f.waitFor(/prac|result|chart/, 60000, '연습 끝 → ?');
  });

  // 5. 받은 도전: 홈 받기 → 이 도전 받기 → 차트 → 시작 → 플레이 → 1대1 결과
  await flow('5-duel', async (f) => {
    await f.open('home');
    await f.tap('받기', 'nrc');
    await f.tap('이 도전 받기', 'chart');
    await f.tap('시작하기', 'safe');
    await f.tap('시작하기', 'play');
    await f.waitFor(/mdu/, 70000, '끝 → 1대1 결과');
    await f.tap('무브 비교', 'compare');
    await f.back('mdu');
    // 곡을 마친 뒤 뒤로는 들어온 기록을 따라 무브 차트로 (시작 전 확인과 플레이는 건너뛴다)
    await f.back('chart');
  });

  // 6. 배틀 (서버 없이): 홈 방 만들기 → 방 만들기 → 로비 → 시작 → 배틀 → 결과 → 뒤로
  await flow('6-battle-offline', async (f) => {
    await f.open('home');
    await f.tap('방 만들기', 'bmk');
    await f.tap('Lv 1', 'bmk', { loose: true });
    await f.tap('방 만들기', 'blb');
    await f.shot('lobby');
    await f.tap('링크 복사', 'blb');
    await f.tap('시작하기', 'bpl');
    await f.waitFor(/brs|brg/, 70000, '배틀 끝 → 결과');
    await f.shot('battle-result');
    await f.tap('내 결과 보기', 'result');
    await f.back();
    await f.back();
  });

  // 7. 코드 입력: 자판으로 코드 넣기 → 들어가기
  await flow('7-code', async (f) => {
    await f.open('home');
    await f.tap('코드 입력', 'nci');
    for (const ch of 'K7Q2MX') await f.tap(ch, 'nci', { wait: 150 });
    await f.shot('typed');
    await f.tap('들어가기', 'blb', { nth: 0 });
    await f.back();
  });

  // 8. 랭킹과 더보기, 프로필
  await flow('8-ranking', async (f) => {
    await f.open('brk');
    for (const t of ['챌린지', '스택 배틀', '친구', '전체']) await f.tap(t, 'brk', { nth: 0 });
    await f.tap('챌린지', 'brk', { nth: 0 });
    const more = await f.page.getByText(/더보기$/).count();
    if (more) await f.tap((await f.page.getByText(/더보기$/).first().innerText()).trim(), 'brm');
    await f.back('brk');
  });

  // 9. MY와 설정, 언어 바꾸기
  await flow('9-my-settings', async (f) => {
    await f.open('mfm');
    for (const t of ['무브', '클립', '기록']) await f.tap(t, 'mfm', { nth: 0 });
    await f.tap('설정', 'mst');
    await f.tap('English', 'mst');
    await f.back();
    await f.tab('Home', 'home');
    await f.text(/Battle|Quick dance|Dance now/i, '영어로 바뀐 홈');
    await f.shot('home-en');
    // 다시 열 때 주소의 lang=ko가 저장한 영어보다 앞선다
    await f.open('mst');
    await f.tap('한국어', 'mst');
    await f.tap('바꾸기', 'nch');
    await f.shot('creator-home');
    await f.tab('MY', 'smy');
    await f.tap('설정', 'mst');
    await f.tap('바꾸기', 'home');
  });

  // 10. 챌린지 탭: 챌린지 페이지 → 내 영상 올리기 → 다음
  await flow('10-challenge', async (f) => {
    await f.open('sch');
    await f.tap('예시 곡 A 챌린지', 'cpg', { loose: true });
    await f.tap('내 영상 올리기', 'nup');
    await f.tap('다음', 'ngc');
    await f.back('nup');
    await f.back('cpg');
    await f.back('sch');
  });

  // 11. 결과 → 클립 만들기 → 저장만 하기
  await flow('11-clip', async (f) => {
    await f.open('result');
    await f.tap('클립 만들기', 'mup');
    await f.tap('저장만 하기', 'ncl');
    await f.back();
  });

  fs.writeFileSync(outPath, JSON.stringify(results, null, 1));
  await browser.close();
})();
