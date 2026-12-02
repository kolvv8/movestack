// UI 깨짐 점검: 화면마다 한국어와 영어, 폭 360과 402에서
// 1) 화면 밖으로 나간 요소 2) 칸에 다 안 들어가 잘린 글자 3) 버튼 밖으로 나간 글자 4) 서로 겹친 글자
// 5) 아래 고정 버튼이나 하단바에 가려 누를 수 없는 버튼을 찾고, 화면 사진을 남긴다.
// 사용: node ui-scan.js <screens.json> <출력 json> <사진 폴더> <base>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const [, , screensPath, outPath, shotDir, BASE] = process.argv;
const screens = JSON.parse(fs.readFileSync(screensPath, 'utf8'));
const LANE = new Set(['play', 'bpl']); // 무브 줄은 원래 화면 밖으로 흐른다

const CHECK = () => {
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const leaf = [...document.querySelectorAll('div,span')].filter((el) => {
    if (!el.innerText || !el.innerText.trim()) return false;
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  });
  const vis = (el) => {
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const out = { offscreen: [], clipped: [], outsideButton: [], overlap: [] };
  const texts = leaf.filter(vis);
  for (const el of texts) {
    const r = el.getBoundingClientRect();
    const t = el.innerText.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (r.right > W + 1 || r.left < -1) out.offscreen.push(t);
    // 잘린 글자: 한 줄 말줄임이나 줄 수 제한으로 넘친 것
    if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3) {
      const s = getComputedStyle(el);
      if (s.overflow === 'hidden' || s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') out.clipped.push(t);
    }
    const btn = el.closest('[role="button"],[role="tab"],[role="radio"],[role="checkbox"],[role="link"]');
    if (btn) {
      const b = btn.getBoundingClientRect();
      if (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 2 || r.bottom > b.bottom + 2) out.outsideButton.push(t);
    }
  }
  // 겹친 글자 (서로 조상이 아닌 두 글자 상자가 작은 쪽 넓이의 25% 넘게 겹침)
  for (let i = 0; i < texts.length; i++) {
    const a = texts[i].getBoundingClientRect();
    for (let j = i + 1; j < texts.length; j++) {
      if (texts[i].contains(texts[j]) || texts[j].contains(texts[i])) continue;
      const b = texts[j].getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w <= 0 || h <= 0) continue;
      const small = Math.min(a.width * a.height, b.width * b.height);
      if ((w * h) / small > 0.25) out.overlap.push(`${texts[i].innerText.trim().slice(0, 20)} / ${texts[j].innerText.trim().slice(0, 20)}`);
    }
  }
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])].slice(0, 12);
  return out;
};

// 가려진 버튼: 가운데로 스크롤해도 그 자리에서 맨 위에 다른 것이 있으면 누를 수 없다
async function covered(page) {
  const hs = await page.$$('[role="button"],[role="tab"],[role="checkbox"],[role="switch"],[role="radio"],[role="link"]');
  const bad = [];
  for (const h of hs) {
    const r = await h.boundingBox();
    if (!r || r.width < 2 || r.height < 2) continue;
    await h.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const res = await h.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (y < 0 || y > window.innerHeight || x < 0 || x > document.documentElement.clientWidth) return 'outside';
      const top = document.elementFromPoint(x, y);
      if (!top || el.contains(top) || top.contains(el)) return null;
      return (top.closest('[role]')?.getAttribute('aria-label') || top.innerText || top.tagName).trim().slice(0, 24) || 'overlay';
    });
    if (res) bad.push(`${(await h.evaluate((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 30)))} <- ${res}`);
  }
  return [...new Set(bad)].slice(0, 12);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const jobs = [];
  const VIEWS = process.env.VIEWS ? JSON.parse(process.env.VIEWS) : [[360, 800], [402, 800]];
  const LANGS = process.env.LANGS ? process.env.LANGS.split(',') : ['ko', 'en'];
  for (const s of screens) for (const lang of LANGS) for (const [w, h] of VIEWS) jobs.push({ key: s.key, lang, w, h });
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      const ctxs = {};
      while (i < jobs.length) {
        const j = jobs[i++];
        const id = `${j.w}x${j.h}`;
        ctxs[id] ??= await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 });
        const page = await ctxs[id].newPage();
        try {
          await page.goto(`${BASE}/${j.key}?lang=${j.lang}`, { waitUntil: 'networkidle', timeout: 30000 });
          await page.waitForTimeout(900);
          const r = await page.evaluate(CHECK);
          if (LANE.has(j.key)) r.offscreen = [];
          if (!process.env.SHOTS || process.env.SHOTS.split(',').includes(j.key)) await page.screenshot({ path: path.join(shotDir, `${j.key}-${j.lang}-${j.w}x${j.h}.png`) });
          r.covered = await covered(page);
          out.push({ ...j, ...r });
        } catch (e) {
          out.push({ ...j, fatal: String(e).slice(0, 160) });
        }
        await page.close();
      }
    }),
  );
  fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
  console.log('jobs', out.length);
  await browser.close();
})();
