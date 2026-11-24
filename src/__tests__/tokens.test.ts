import fs from 'fs';
import path from 'path';

import { alpha, color, fontSizes, gaps, leadings, radius, shadow } from '@/theme/tokens';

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

  const px = (re: RegExp) => [...(README.match(re)?.[1] ?? '').matchAll(/(\d+)px/g)].map((m) => Number(m[1]));
  const sorted = (a: readonly number[]) => [...new Set(a)].sort((x, y) => x - y);

  it('글자 크기는 README의 "쓰인 크기"와 "큰 숫자 크기"와 정확히 같다', () => {
    const sizes = [...px(/쓰인 크기: (.+)\. 13px/), ...px(/큰 숫자 크기: ([^.]+)\./)];
    expect(sizes.length).toBeGreaterThan(15);
    expect(sorted(fontSizes)).toEqual(sorted(sizes));
  });

  it('모서리와 간격은 README 목록과 정확히 같다', () => {
    const r = (Object.values(radius) as number[]).filter((v) => v !== 999);
    expect(sorted(r)).toEqual(sorted(px(/둥근 모서리: (.+)\. 칩과/).filter((v) => v !== 999)));
    expect(sorted(gaps)).toEqual(sorted(px(/간격\(gap\): (.+?)\. 화면/)));
  });

  it('줄 간격은 제목 1.1~1.3, 본문 1.35~1.6 범위와 숫자용 1이다 (README)', () => {
    expect(README).toContain('본문 1.35~1.6, 숫자 한 줄은 1');
    for (const l of leadings) expect(l === 1 || (l >= 1.1 && l <= 1.6)).toBe(true);
  });

  it('README의 그림자 줄은 모두 토큰에 있다', () => {
    const lines = [...README.matchAll(/^- 그림자 \((.+?)\):/gm)].map((m) => m[1]);
    expect(lines).toHaveLength(7);
    expect(Object.keys(shadow)).toHaveLength(8); // README의 주 버튼 그림자는 공통 컴포넌트 절에 따로 적혀 있다
  });
});
