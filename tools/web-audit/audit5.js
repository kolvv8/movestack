// 버튼 정밀 점검: 누르기 전후 화면을 픽셀로 비교하고(눌림 모양이 사라지도록 마우스를 치운 뒤),
// 시트나 탭처럼 화면 안이 바뀌면 그 상태의 버튼도 두 단계까지 눌러 본다.
// 결과: go <화면>, link, toast "<문구>", changed, selected(이미 선택된 칸), disabled, NOTHING
// 사용: node audit5.js <screens.json> <출력> <base>
const fs = require('fs');
const crypto = require('crypto');
const { chromium } = require('playwright-core');
// 화면 크기: VIEW='[360,640]' (기본 402x874, 비율 1)
const VIEW = process.env.VIEW ? (([width, height]) => ({ width, height }))(JSON.parse(process.env.VIEW)) : { width: 402, height: 874 };
const [, , screensPath, outPath, BASE] = process.argv;
const screens = JSON.parse(fs.readFileSync(screensPath, 'utf8'));
const WAIT = 900;
const MAX_STATES = 8;
const SEL = '[role="button"],[role="tab"],[role="checkbox"],[role="switch"],[role="radio"],[role="link"],a[href]';
const hash = (b) => crypto.createHash('md5').update(b).digest('hex');

async function visibleButtons(page) {
  const hs = await page.$$(SEL);
  const out = [];
  for (const h of hs) {
    const box = await h.boundingBox();
    if (!box || box.width < 2 || box.height < 2) continue;
    const info = await h.evaluate((el) => ({
      label: (el.getAttribute('aria-label') || el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60),
      role: el.getAttribute('role') || el.tagName.toLowerCase(),
      selected: el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-checked') === 'true',
      disabled: el.getAttribute('aria-disabled') === 'true',
    }));
    out.push({ h, ...info });
  }
  // 같은 이름이 여럿이면 순서로 구별
  const seen = {};
  for (const b of out) b.id = `${b.label}#${(seen[b.label] = (seen[b.label] ?? -1) + 1)}`;
  return out;
}

async function clickButton(page, b) {
  await b.h.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  const box = await b.h.boundingBox();
  if (!box) return false;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(WAIT);
  return true;
}

async function replay(page, key, path) {
  // 버튼 이름은 screens.json의 한국어라 한국어 화면으로 연다 (앱 기본은 영어)
  await page.goto(`${BASE}/${key}?lang=ko`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(WAIT);
  for (const id of path) {
    const bs = await visibleButtons(page);
    const b = bs.find((x) => x.id === id);
    if (!b) return false;
    await clickButton(page, b);
  }
  return true;
}

const toastText = (page) => page.evaluate(() => [...document.querySelectorAll('[aria-live]')].map((e) => e.innerText.trim()).filter(Boolean).join(' / '));

async function auditScreen(browser, key) {
  const ctx = await browser.newContext({ viewport: VIEW });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  const res = { key, states: [], errors };
  const queue = [[]];
  const seenStates = new Set();
  while (queue.length && res.states.length < MAX_STATES) {
    const path = queue.shift();
    if (!(await replay(page, key, path))) continue;
    await page.mouse.move(1, 1);
    const stateShot = hash(await page.screenshot({ fullPage: true }));
    if (seenStates.has(stateShot)) continue;
    seenStates.add(stateShot);
    const state = { path, buttons: [] };
    res.states.push(state);
    const ids = (await visibleButtons(page)).map((b) => ({ id: b.id, label: b.label, role: b.role, selected: b.selected, disabled: b.disabled }));
    for (const info of ids) {
      if (path.length && path.includes(info.id) && info.role === 'button') continue;
      if (!(await replay(page, key, path))) break;
      const bs = await visibleButtons(page);
      const b = bs.find((x) => x.id === info.id);
      if (!b) {
        state.buttons.push({ ...info, result: 'missing' });
        continue;
      }
      if (info.disabled) {
        state.buttons.push({ ...info, result: 'disabled' });
        continue;
      }
      await b.h.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await page.mouse.move(1, 1);
      await page.waitForTimeout(250);
      const before = await page.screenshot();
      const t0 = await toastText(page);
      let popup = false;
      const onPopup = () => (popup = true);
      ctx.on('page', onPopup);
      await clickButton(page, b);
      ctx.off('page', onPopup);
      const url = new URL(page.url()).pathname.slice(1);
      const t1 = await toastText(page);
      const after = await page.screenshot();
      let result;
      if (popup) result = 'link';
      else if (url !== key) result = `go ${url}`;
      else if (t1 && t1 !== t0) result = `toast "${t1}"`;
      else if (!before.equals(after)) {
        result = 'changed';
        if (path.length < 2) queue.push([...path, info.id]);
      } else if (info.selected) result = 'selected';
      else result = 'NOTHING';
      state.buttons.push({ ...info, result });
    }
  }
  await ctx.close();
  return res;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const keys = screens.map((s) => s.key);
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (i < keys.length) {
        const k = keys[i++];
        try {
          out.push(await auditScreen(browser, k));
        } catch (e) {
          out.push({ key: k, fatal: String(e).slice(0, 200), states: [], errors: [] });
        }
      }
    }),
  );
  fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
  console.log('screens', out.length);
  await browser.close();
})();
