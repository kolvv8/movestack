import fs from 'fs';
import path from 'path';

const ROOT = path.join(__dirname, '../..');

function walk(dir: string, exts: string[]): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(p, exts);
    return exts.some((x) => e.name.endsWith(x)) ? [p] : [];
  });
}

const MIDDOT = String.fromCharCode(0xb7);
const SOURCES = walk(path.join(ROOT, 'src'), ['.ts', '.tsx']);
const rel = (p: string) => path.relative(ROOT, p).replace(/\\/g, '/');

describe('디자인 규칙', () => {
  it('가운뎃점(U+00B7)이 소스, 데이터, 문서에 없다', () => {
    const files = [...SOURCES, ...walk(path.join(ROOT, 'design/data'), ['.json']), path.join(ROOT, 'design/README.md'), ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.md')).map((f) => path.join(ROOT, f))];
    const bad = files.filter((f) => fs.readFileSync(f, 'utf8').includes(MIDDOT)).map(rel);
    expect(bad).toEqual([]);
  });

  it('색 리터럴은 src/theme 밖에 없다', () => {
    const literal = /['"`](?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|oklch\()/;
    const bad = SOURCES.filter((f) => !rel(f).startsWith('src/theme/') && !rel(f).includes('__tests__') && literal.test(fs.readFileSync(f, 'utf8'))).map(rel);
    expect(bad).toEqual([]);
  });

  it('13px 미만 fontSize 숫자가 없다', () => {
    const bad = SOURCES.filter((f) => /fontSize:\s*(?:[0-9]|1[0-2])(?:\.\d+)?\s*[,}]/.test(fs.readFileSync(f, 'utf8'))).map(rel);
    expect(bad).toEqual([]);
  });

  it('오른쪽 위 닫기 X 글자 버튼을 만들지 않는다', () => {
    const bad = SOURCES.filter((f) => /accessibilityLabel=["']닫기["'][^>]*>\s*<Txt[^>]*>\s*[X×✕]/.test(fs.readFileSync(f, 'utf8'))).map(rel);
    expect(bad).toEqual([]);
  });
});
