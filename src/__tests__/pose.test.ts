/**
 * 옮긴 자세 계산이 원본 CORE(design/design/tools/move-stack-build.js)와 같은 결과를 내는지 비교한다.
 */
import fs from 'fs';
import path from 'path';

import { moves } from '@/data/design';
import { IDLE, poseOf, tree } from '@/figures/pose';

type CoreFigure = { w: number; h: number; groups: { z: number; op: number; els: { l: number; t: number; w: number; h: number; r: number | string; rot?: number }[] }[] };
type Core = { POSE: Record<string, number[]>; IDLE: number[]; tree: (p: number[], h: number, color: string, o?: object) => CoreFigure };

const src = fs.readFileSync(path.join(__dirname, '../../design/design/tools/move-stack-build.js'), 'utf8');
const CORE = new Function(src + '\nreturn CORE;')()() as Core;

describe('자세 데이터', () => {
  it('moves.json의 끝 자세는 원본 CORE의 POSE와 같다', () => {
    for (const m of moves) expect([m.key, poseOf(m)]).toEqual([m.key, CORE.POSE[m.key]]);
  });
  it('기본 자세가 같다', () => {
    expect(IDLE).toEqual(CORE.IDLE);
  });
});

describe('그림 배치', () => {
  it.each(moves.map((m) => [m.key, m.name] as const))('%s %s: 원본 tree()와 같은 조각을 같은 자리에 놓는다', (key) => {
    const p = CORE.POSE[key] as number[];
    for (const h of [64, 190]) {
      const a = tree(p, h, { mark: true });
      const b = CORE.tree(p, h, '#fff', { mark: '#fff' });
      expect(a.w).toBeCloseTo(b.w, 6);
      expect(a.groups.map((g) => [g.z, g.op, g.els.length])).toEqual(b.groups.map((g) => [g.z, g.op, g.els.length]));
      a.groups.forEach((g, i) =>
        g.els.forEach((e, j) => {
          const o = b.groups[i]!.els[j]!;
          for (const k of ['l', 't', 'w', 'h'] as const) expect(e[k]).toBeCloseTo(o[k], 6);
          if (o.rot != null) expect(e.rot).toBeCloseTo(o.rot, 6);
          if (typeof o.r === 'number') expect(e.r).toBeCloseTo(o.r, 6);
        }),
      );
    }
  });
});
