import fs from 'fs';
import path from 'path';

import { alpha, color, fontSizes, gaps, leadings, radius } from '@/theme/tokens';

const README = fs.readFileSync(path.join(__dirname, '../../design/README.md'), 'utf8');

/** README 색 표의 `이름` | oklch | `hex` 줄 */
const readmeColors = Object.fromEntries([...README.matchAll(/^\| `([A-Z0-9_]+)` \|[^|]*\| `(#[0-9a-f]{6})` \|/gm)].map((m) => [m[1], m[2]]));

describe('색 토큰은 README와 같다', () => {
  it('README 색 표의 모든 색이 토큰에 같은 값으로 있다', () => {
    expect(Object.keys(readmeColors).length).toBeGreaterThanOrEqual(30);
    for (const [name, hex] of Object.entries(readmeColors)) {
      expect([name, color[name as keyof typeof color]]).toEqual([name, hex]);
    }
  });

  it('토큰의 모든 색이 README에 있다 (보드 바탕은 이름 없이 적혀 있음)', () => {
    for (const name of Object.keys(color)) {
      if (name === 'BOARD') expect(README).toContain(`\`${color.BOARD}\``);
      else expect(readmeColors).toHaveProperty(name);
    }
  });

  it('투명도는 토큰 색에 알파만 준다', () => {
    expect(alpha('INK', 0.5)).toBe('rgba(23,27,34,0.5)');
    expect(alpha('DK', 0.5)).toBe('rgba(18,22,29,0.5)');
  });
});

describe('크기 토큰', () => {
  it('13px 미만 글자는 없다', () => {
    expect(Math.min(...fontSizes)).toBe(13);
  });

  it('README에 적힌 글자 크기를 모두 포함한다', () => {
    const line = README.match(/쓰인 크기: (.+)\. 13px/)?.[1] ?? '';
    const sizes = [...line.matchAll(/(\d+)px/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(10);
    for (const s of sizes) expect(fontSizes).toContain(s);
  });

  it('README에 적힌 모서리와 간격을 모두 포함한다', () => {
    const radii = [...(README.match(/둥근 모서리: (.+)\. 칩과/)?.[1] ?? '').matchAll(/(\d+)px/g)].map((m) => Number(m[1]));
    const r = Object.values(radius) as number[];
    for (const v of radii) expect(r).toContain(v);
    const gapLine = [...(README.match(/간격\(gap\): (.+?)\. 화면/)?.[1] ?? '').matchAll(/(\d+)px/g)].map((m) => Number(m[1]));
    for (const g of gapLine) expect(gaps).toContain(g);
  });

  it('줄 간격은 제목 1.1~1.3, 본문 1.4~1.6 범위와 숫자용 1이다', () => {
    for (const l of leadings) expect(l === 1 || (l >= 1.1 && l <= 1.6)).toBe(true);
  });
});
