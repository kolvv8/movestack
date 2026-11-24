import { charts, moveByKey, moves, screens, type LevelKey } from '@/data/design';

/** screens.json의 화면이 아닌 이동 대상 (2단계에서 nav/actions.ts로 옮긴다) */
const ACTIONS = new Set(['start', 'startB', 'accept', 'fixStart', 'upl', 'my', 'pub', 'cre', 'lgN', 'lgX', 'sheet', 'sheetX', 'rkC', 'mchA', 'mchB', 'keypad']);
const isAction = (to: string) => ACTIONS.has(to) || /^(t\d+|rc\d+|rk\d+|st\d|cs\d|mt\d)$/.test(to);

describe('screens.json', () => {
  it('화면 70장, 키가 겹치지 않는다', () => {
    expect(screens).toHaveLength(70);
    expect(new Set(screens.map((s) => s.key)).size).toBe(70);
  });

  it('모든 버튼의 이동 대상이 화면 키이거나 알려진 동작이다', () => {
    const keys = new Set(screens.map((s) => s.key));
    const unknown = screens.flatMap((s) => s.buttons.filter((b) => !keys.has(b.to) && !isAction(b.to)).map((b) => `${s.key}:${b.label}->${b.to}`));
    expect(unknown).toEqual([]);
  });

  it('하단바 화면은 9장, 어두운 화면은 6장이다', () => {
    expect(screens.filter((s) => s.tabBar).map((s) => s.key).sort()).toEqual(['brk', 'home', 'mfm', 'nch', 'nec', 'nef', 'nem', 'sch', 'smy']);
    expect(screens.filter((s) => s.dark).map((s) => s.key).sort()).toEqual(['bpl', 'msg', 'nfb', 'play', 'scl', 'spl']);
  });

  it('방 링크 도메인은 movestackapp.xyz다', () => {
    const copy = screens.flatMap((s) => s.copy).filter((c) => c.includes('/room/'));
    expect(copy.length).toBeGreaterThan(0);
    for (const c of copy) expect(c.startsWith('movestackapp.xyz/room/')).toBe(true);
  });
});

describe('moves.json', () => {
  it('무브 52종, 키가 겹치지 않고 난이도는 1~4', () => {
    expect(moves).toHaveLength(52);
    expect(new Set(moves.map((m) => m.key)).size).toBe(52);
    for (const m of moves) expect([1, 2, 3, 4]).toContain(m.difficulty);
  });

  it('끝 자세는 숫자 26개', () => {
    for (const m of moves) {
      const v = Object.values(m.endPose);
      expect(v).toHaveLength(26);
      expect(v.every((x) => typeof x === 'number')).toBe(true);
    }
  });
});

describe('charts.json', () => {
  const levels = Object.keys(charts.levels) as LevelKey[];

  it('구간은 인트로 8, 벌스 16, 후렴 16(2배), 아웃트로 8', () => {
    expect(charts.sections.map((s) => [s.name, s.beats, s.scoreMultiplier])).toEqual([
      ['인트로', 8, 1],
      ['벌스', 16, 1],
      ['후렴', 16, 2],
      ['아웃트로', 8, 1],
    ]);
  });

  it.each(levels)('%s: 0박부터 48박까지 빈틈없이 잇고, 무브가 모두 있고, 구간이 맞다', (lv) => {
    const blocks = charts.levels[lv];
    let at = 0;
    for (const b of blocks) {
      expect(b.at).toBe(at);
      expect(moveByKey[b.move]).toBeDefined();
      const start = charts.sections.reduce((acc, s, i) => (i < charts.sections.findIndex((x) => x.name === b.section) ? acc + s.beats : acc), 0);
      const sec = charts.sections.find((s) => s.name === b.section);
      expect(b.at).toBeGreaterThanOrEqual(start);
      expect(b.at + b.beats).toBeLessThanOrEqual(start + (sec?.beats ?? 0));
      at += b.beats;
    }
    expect(at).toBe(48);
  });

  it('Lv 1~3은 데모 판정이 있고, 준비 중인 Lv 4와 Lv 5는 없다', () => {
    expect(charts.pending).toEqual(['Lv 4', 'Lv 5']);
    for (const lv of ['Lv 1', 'Lv 2', 'Lv 3'] as const) expect(charts.levels[lv].every((b) => b.demoGrade)).toBe(true);
    for (const lv of charts.pending) expect(charts.levels[lv].some((b) => b.demoGrade)).toBe(false);
  });

  it('Lv 1은 난이도 1과 2, 2박과 4박만 (README 레벨별 기준)', () => {
    for (const b of charts.levels['Lv 1']) {
      expect([1, 2]).toContain(moveByKey[b.move]?.difficulty);
      expect([2, 4]).toContain(b.beats);
    }
  });

  it('같은 무브를 바로 잇지 않는다', () => {
    for (const lv of levels) {
      const blocks = charts.levels[lv];
      for (let i = 1; i < blocks.length; i++) expect(blocks[i]?.move).not.toBe(blocks[i - 1]?.move);
    }
  });
});
