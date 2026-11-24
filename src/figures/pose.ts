/**
 * 무브 자세 계산과 그림 배치. design/design/tools/move-stack-build.js의 CORE(P, solve, tree, mix)를 옮겼다.
 * 원본과 같은 결과가 나오는지 src/__tests__/pose.test.ts가 비교한다.
 *
 * 자세 배열(26칸): 팔다리 8마디 각도, lean, bob, lift, spin, yaw, pitch, roll, 팔다리 8마디 앞쪽 각도, armSwing, legSwing, bodyRoll.
 * 순서는 moves.json endPose의 키 순서와 같다.
 */
import type { EndPose, Move } from '@/data/design';

export type Pose = number[];

const POSE_KEYS: (keyof EndPose)[] = [
  'leftUpperArm', 'leftForearm', 'rightUpperArm', 'rightForearm', 'leftThigh', 'leftShin', 'rightThigh', 'rightShin',
  'lean', 'bob', 'lift', 'spin', 'yaw', 'pitch', 'roll',
  'leftUpperArmFwd', 'leftForearmFwd', 'rightUpperArmFwd', 'rightForearmFwd', 'leftThighFwd', 'leftShinFwd', 'rightThighFwd', 'rightShinFwd',
  'armSwing', 'legSwing', 'bodyRoll',
];

export const poseOf = (m: Pick<Move, 'endPose'>): Pose => POSE_KEYS.map((k) => m.endPose[k]);

/** 서 있는 기본 자세 */
export const IDLE: Pose = [12, 8, 12, 8, 6, 4, 6, 4, ...Array<number>(18).fill(0)];

/** 무브가 아닌 보기용 자세: 정면, 옆, 뒤 (무브 배우기의 보는 방향, 첫 실행의 자리 잡기) */
export const SPECIAL_POSES: Record<string, Pose> = {
  vfront: IDLE,
  vside: [12, 8, 12, 8, 6, 4, 6, 4, 0, 0, 0, 0, 90, 0, 0, -20, -10, 25, 35, 15, 5, -10, -15, 0, 0, 0],
  vback: [12, 8, 12, 8, 6, 4, 6, 4, 0, 0, 0, 0, 180, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

export const mix = (a: Pose, b: Pose, t: number): Pose => a.map((v, i) => v + ((b[i] ?? 0) - v) * t);

type V3 = [number, number, number];
type Joints = Record<'head' | 'neck' | 'hip' | 'sL' | 'sR' | 'eL' | 'eR' | 'wL' | 'wR' | 'hL' | 'hR' | 'kL' | 'kR' | 'fL' | 'fR' | 'rt' | 'fw' | 'dz', V3> & { ground: number };

const rad = (d: number) => (d * Math.PI) / 180;
const at = (p: Pose, i: number) => p[i] ?? 0;

/** 3D 뼈대: x 오른쪽, y 아래, z 보는 사람 쪽. z축 뒤집힘(roll) 다음 세로축 회전(yaw) */
export function solve(p: Pose): Joints {
  const dir = (sg: number, a: number, f: number): V3 => {
    const cf = Math.cos(rad(f));
    return [sg * Math.sin(rad(a)) * cf, Math.cos(rad(a)) * cf, Math.sin(rad(f))];
  };
  const add = (o: V3, d: V3, l: number): V3 => [o[0] + d[0] * l, o[1] + d[1] * l, o[2] + d[2] * l];
  const off = at(p, 9) * 0.5;
  const ln = rad(at(p, 8));
  const pt = rad(at(p, 13));
  const up: V3 = [Math.sin(ln) * Math.cos(pt), -Math.cos(ln) * Math.cos(pt), Math.sin(pt)];
  const rt: V3 = [Math.cos(ln), Math.sin(ln), 0];
  const fw: V3 = [0, Math.sin(pt), Math.cos(pt)];
  const hip: V3 = [0, off, 0];
  const neck = add(hip, up, 110);
  const head = add(neck, up, 42);
  const sR = add(neck, rt, 36);
  const sL = add(neck, rt, -36);
  sR[1] += 4;
  sL[1] += 4;
  const eR = add(sR, dir(1, at(p, 2), at(p, 17)), 62);
  const wR = add(eR, dir(1, at(p, 3), at(p, 18)), 58);
  const eL = add(sL, dir(-1, at(p, 0), at(p, 15)), 62);
  const wL = add(eL, dir(-1, at(p, 1), at(p, 16)), 58);
  const kR = add([19, 0, 0], dir(1, at(p, 6), at(p, 21)), 78);
  const fR = add(kR, dir(1, at(p, 7), at(p, 22)), 76);
  const kL = add([-19, 0, 0], dir(-1, at(p, 4), at(p, 19)), 78);
  const fL = add(kL, dir(-1, at(p, 5), at(p, 20)), 76);
  const J: Record<string, V3> = {
    head, neck, hip, sL, sR, eL, eR, wL, wR,
    hL: [-19, off, 0], hR: [19, off, 0],
    kL: [kL[0], kL[1] + off * 0.5, kL[2]], kR: [kR[0], kR[1] + off * 0.5, kR[2]],
    fL, fR,
  };
  const ro = rad(at(p, 14));
  const ya = rad(at(p, 12));
  const cr = Math.cos(ro), sr = Math.sin(ro), cy = Math.cos(ya), sy = Math.sin(ya);
  const T = (v: V3): V3 => {
    const x = v[0] * cr - v[1] * sr;
    const y = v[0] * sr + v[1] * cr;
    return [x * cy + v[2] * sy, y, -x * sy + v[2] * cy];
  };
  const out = {} as Joints;
  for (const n in J) (out as unknown as Record<string, V3>)[n] = T(J[n] as V3);
  out.rt = T(rt);
  out.fw = T(fw);
  out.dz = T([0, 0, 1]);
  let g = out.head[1] + 17;
  (['fL', 'fR', 'kL', 'kR', 'wL', 'wR', 'eL', 'eR', 'hip', 'neck'] as const).forEach((n) => {
    g = Math.max(g, out[n][1]);
  });
  out.ground = g;
  return out;
}

/** 그림 조각: 둥근 막대, 점, 점선 고리. 좌표와 크기는 px */
export type Piece = { l: number; t: number; w: number; h: number; r: number; rot?: number; to?: number; fill: 'body' | 'face' | 'mark'; ring?: number };
export type Group = { z: number; op: number; els: Piece[] };
export type Figure = { w: number; h: number; groups: Group[] };

/**
 * 자세를 그림 조각으로 배치한다. h는 그림 높이(px). 원본 tree()와 같다.
 * 색은 그리는 쪽(PoseFigure)이 정한다: body는 몸, face는 얼굴 띠, mark는 손목 표시.
 */
export function tree(p: Pose, h: number, o: { live?: boolean; mark?: boolean } = {}): Figure {
  const k = h / 410;
  const th = Math.max(3, 20 * k);
  const S = solve(p);
  const lift = at(p, 10);
  let cx = 0;
  if (!o.live) {
    let mn = 1e9, mx = -1e9;
    (['fL', 'fR', 'wL', 'wR', 'eL', 'eR', 'kL', 'kR', 'head', 'hip'] as const).forEach((n) => {
      mn = Math.min(mn, S[n][0]);
      mx = Math.max(mx, S[n][0]);
    });
    const mid = (mn + mx) / 2;
    if (Math.abs(mid) > 25) cx = -mid;
  }
  const ox = 170 * k, gy = 398 * k;
  const X = (v: number[]) => ox + ((v[0] ?? 0) + cx) * k;
  const Y = (v: number[]) => gy + ((v[1] ?? 0) - S.ground - lift) * k;
  const bar = (a: number[], b: number[], t = th, r?: number): Piece => {
    const dx = X(b) - X(a), dy = Y(b) - Y(a);
    return { l: X(a) - t / 2, t: Y(a) - t / 2, w: Math.hypot(dx, dy) + t, h: t, r: r || t / 2, rot: (Math.atan2(dy, dx) * 180) / Math.PI, to: t / 2, fill: 'body' };
  };
  const dot = (c: number[], r: number, fill: Piece['fill'] = 'body'): Piece => ({ l: X(c) - r, t: Y(c) - r, w: 2 * r, h: 2 * r, r, fill });
  const lp = (a: V3, b: V3, f: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0];
  const far = (v: V3, d: number) => Math.max(0, Math.min(1, (-v[2] - 6) / d));
  const limb = (a: V3, b: V3, c: V3, f: number): Group => ({ z: f > 0.02 ? 0 : 2, op: 1 - 0.5 * f, els: [bar(a, b), bar(b, c)] });
  const ax = [S.neck[0] - S.hip[0], S.neck[1] - S.hip[1]] as const;
  const al = Math.hypot(ax[0], ax[1]);
  const n = al < 8 ? [1, 0] : [-ax[1] / al, ax[0] / al];
  const tw = 2 * Math.sqrt(Math.pow(37 * (S.rt[0] * (n[0] ?? 0) + S.rt[1] * (n[1] ?? 0)), 2) + Math.pow(21 * (S.dz[0] * (n[0] ?? 0) + S.dz[1] * (n[1] ?? 0)), 2));
  const Tk = Math.max(th * 1.7, tw * k);
  const gs: Group[] = [];
  if (lift > 1) {
    const sc = Math.max(0.45, 1 - lift / 150);
    const w = 140 * k * sc, hh = 14 * k;
    gs.push({ z: 0, op: 0.25, els: [{ l: X(S.hip) - 70 * k * sc, t: gy - 7 * k, w, h: hh, r: hh / 2, fill: 'body' }] });
  }
  const turns = Math.abs(Math.round(at(p, 11)));
  if (!o.live && turns > 0) {
    const els: Piece[] = [];
    for (let i = 0; i < Math.min(2, turns); i++) {
      const rw = (160 + i * 50) * k, rh = (28 + i * 14) * k;
      els.push({ l: X(S.hip) - rw / 2, t: gy - rh / 2 - 2 * k, w: rw, h: rh, r: rh / 2, fill: 'body', ring: Math.max(1.5, 4 * k) });
    }
    gs.push({ z: 0, op: 0.7, els });
  }
  gs.push(limb(S.hL, S.kL, S.fL, far(S.hL, 14)));
  gs.push(limb(S.hR, S.kR, S.fR, far(S.hR, 14)));
  gs.push({ z: 1, op: 1, els: [bar(lp(S.neck, S.hip, 0.3), lp(S.neck, S.hip, 0.78), Tk, Math.min(24 * k, Tk / 2)), bar(S.neck, S.head)] });
  gs.push(limb(S.sL, S.eL, S.wL, far(S.sL, 28)));
  gs.push(limb(S.sR, S.eR, S.wR, far(S.sR, 28)));
  const hd: Piece[] = [dot(S.head, 27 * k)];
  if (S.fw[2] > -0.15) {
    const fz = Math.max(0.35, S.fw[2]);
    const vw = 36 * fz * k, vh = Math.max(2, 9 * k);
    const c = [S.head[0] + S.fw[0] * 20, S.head[1] + S.fw[1] * 20 - 2, 0];
    hd.push({ l: X(c) - vw / 2, t: Y(c) - vh / 2, w: vw, h: vh, r: vh / 2, rot: (Math.atan2(S.rt[1], S.rt[0]) * 180) / Math.PI, fill: 'face' });
  }
  gs.push({ z: 3, op: 1, els: hd });
  if (o.mark) {
    const mr = Math.max(3, 11 * k);
    gs.push({ z: 4, op: 1, els: [dot(S.wR, mr, 'mark'), dot(S.wL, mr, 'mark')] });
  }
  return { w: 340 * k, h: 410 * k, groups: gs };
}
