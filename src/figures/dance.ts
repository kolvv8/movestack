/**
 * 움직이는 아바타의 자세 (README "플레이": 끝 자세 사이를 코사인 이징으로 잇는다).
 * 프로토타입 Component의 Dancer를 옮겼다. 시간 대신 박으로 계산하므로 일시정지와 느린 빠르기에서도 박에 맞는다.
 * - 다리는 조금 먼저, 아래팔(손끝)은 조금 늦게 따라온다
 * - 회전 무브는 옮겨 가는 동안 실제로 몸이 돈다
 * - 점프는 굽혔다가 뜨고, 내려오며 눌린다
 * - 서 있는 동안 박마다 살짝 튀고, 팔과 다리 흔들기(armSwing, legSwing, bodyRoll)를 박에 맞춰 한다
 */
import { IDLE, mix, type Pose } from './pose';

const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
const at = (p: Pose, i: number) => p[i] ?? 0;
const LEGS = new Set([4, 5, 6, 7, 19, 20, 21, 22]);
const FOREARMS = new Set([1, 3, 16, 18]);

/** 다음 무브가 시작하는 자세: 앞 무브의 끝 자세에서 점프 높이와 회전 수는 뺀다 */
export function restingPose(target: Pose | undefined): Pose {
  if (!target) return IDLE;
  const p = target.slice();
  p[10] = 0;
  p[11] = 0;
  return p;
}

/**
 * from에서 to로 옮겨 가는 중의 자세.
 * @param u 옮겨 가기 진행 (0~1, 옮겨 가는 박 수로 나눈 값. 1이 넘으면 유지)
 * @param inMove 이 무브가 시작한 뒤 지난 박
 * @param beat 곡 전체에서 지금 박 (몸 흔들기)
 */
export function livePose(from: Pose, to: Pose, u: number, inMove: number, beat: number): Pose {
  const lead = ease(u * 1.25);
  const body = ease(u);
  const foll = ease(u * 1.18 - 0.18);
  const pose = from.map((v, i) => v + (at(to, i) - v) * (LEGS.has(i) ? lead : FOREARMS.has(i) ? foll : body));
  pose[10] = 0;
  pose[11] = 0;
  const L = at(to, 10);
  const turns = at(to, 11);
  const arc = L && u > 0.22 && u < 0.9 ? Math.sin((Math.PI * (u - 0.22)) / 0.68) : 0;
  const dip = !L ? 0 : u < 0.22 ? 24 * Math.sin((Math.PI * u) / 0.22) : u >= 0.9 && u < 1.15 ? 18 * Math.sin((Math.PI * (u - 0.9)) / 0.25) : 0;
  const s1 = Math.sin(2 * Math.PI * inMove);
  const still = 1 - Math.min(1, Math.abs(at(pose, 14)) / 50);
  const ground = (1 - arc) * still;
  pose[9] = at(pose, 9) + 12 * (0.5 + 0.5 * Math.cos(2 * Math.PI * inMove)) * ground + dip;
  pose[8] = at(pose, 8) + 2.2 * Math.sin(Math.PI * beat) * ground;
  pose[12] = at(pose, 12) + 7 * Math.sin((Math.PI * beat) / 2) * ground + 360 * turns * ease(u / 0.9);
  pose[0] = at(pose, 0) + 3 * s1 * still;
  pose[2] = at(pose, 2) + 3 * s1 * still;
  const A = at(pose, 23);
  const B = at(pose, 24);
  const C = at(pose, 25);
  if (A) {
    pose[0] = at(pose, 0) + A * s1;
    pose[1] = at(pose, 1) + A * s1;
    pose[2] = at(pose, 2) - A * s1;
    pose[3] = at(pose, 3) - A * s1;
  }
  if (B > 0) {
    pose[19] = at(pose, 19) + B * Math.max(0, s1);
    pose[21] = at(pose, 21) + B * Math.max(0, -s1);
  }
  if (B < 0) {
    pose[6] = at(pose, 6) - B * s1;
    pose[7] = at(pose, 7) - B * s1;
  }
  if (C) {
    pose[13] = at(pose, 13) + C * Math.sin(Math.PI * inMove);
    pose[9] = at(pose, 9) + C * 0.3 * (1 - Math.cos(2 * Math.PI * inMove));
  }
  pose[10] = L * arc;
  return pose;
}

/** 내 아바타의 목표 자세: 판정이 나쁠수록 끝 자세를 덜 따라간다. 회전 수는 그대로 */
export const MINE_AMOUNT = { a: 1, b: 0.8, c: 0.55, d: 0.15, u: 0.55 } as const;

export function minePose(target: Pose, grade: keyof typeof MINE_AMOUNT): Pose {
  const p = mix(IDLE, target, MINE_AMOUNT[grade]);
  p[11] = at(target, 11);
  return p;
}
