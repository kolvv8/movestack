/**
 * 무브 끝 자세를 숫자 배열로 다룬다. design/design/tools/move-stack-build.js의 CORE(P, IDLE, mix)를 옮겼다.
 *
 * 자세 배열(26칸): 팔다리 8마디 각도, lean, bob, lift, spin, yaw, pitch, roll, 팔다리 8마디 앞쪽 각도, armSwing, legSwing, bodyRoll.
 * 순서는 moves.json endPose의 키 순서와 같다.
 */
import type { EndPose, Move } from './data';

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

export const mix = (a: Pose, b: Pose, t: number): Pose => a.map((v, i) => v + ((b[i] ?? 0) - v) * t);
