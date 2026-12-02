// 화면 사진을 한 장에 8개씩 모아 찍는다 (눈으로 보기)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright-core');
const [, , dir, suffix, outDir] = process.argv;
(async () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(suffix)).sort();
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await b.newPage({ viewport: { width: 1640, height: 1000 } });
  for (let i = 0; i < files.length; i += 8) {
    const group = files.slice(i, i + 8);
    const cells = group
      .map((f) => `<div style="width:196px"><div style="font:bold 14px sans-serif;color:#fff">${f.replace(suffix, '')}</div><img style="width:196px" src="${pathToFileURL(path.join(dir, f)).href}"></div>`)
      .join('');
    const tmp = path.join(outDir, 'tmp.html');
    fs.writeFileSync(tmp, `<html><body style="margin:0;background:#888;display:flex;gap:8px;padding:8px;align-items:flex-start">${cells}</body></html>`);
    await p.goto(pathToFileURL(tmp).href);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(outDir, `sheet${suffix.replace('.png', '')}-${String(i / 8).padStart(2, '0')}.png`), fullPage: true });
  }
  await b.close();
})();
