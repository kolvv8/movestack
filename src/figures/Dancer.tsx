import { memo, useEffect, useState } from 'react';

import type { Playback } from '@/engine/usePlayback';
import { blockAt } from '@/engine/timeline';
import type { ColorName } from '@/theme/tokens';

import { livePose, restingPose } from './dance';
import { tree, type Pose } from './pose';
import { FigureView } from './PoseFigure';

type Props = {
  playback: Playback;
  /** 무브 칸의 시작 박과 길이 */
  blocks: readonly { at: number; beats: number }[];
  /** 무브마다 목표 끝 자세 */
  targets: readonly Pose[];
  /** 무브마다 옮겨 가는 박 수 (나머지는 유지) */
  trs: readonly number[];
  height: number;
  tone?: ColorName;
  mark?: ColorName;
};

/**
 * 움직이는 아바타 (가이드와 내 아바타). 박 시계를 구독해 매 프레임 자세를 다시 계산한다.
 * 무브가 시작하면 앞 무브의 끝 자세에서 이 무브의 끝 자세로 옮겨 가고, 남은 박은 유지하며 박에 맞춰 흔든다.
 * 박은 상태로 들고 있어야 한다: React Compiler가 렌더 중 계산을 기억하므로 함수로 읽기만 하면 다시 그려도 그림이 그대로다.
 */
export const Dancer = memo(function Dancer({ playback, blocks, targets, trs, height, tone = 'WHITE', mark }: Props) {
  const [beat, setBeat] = useState(() => playback.beat());
  useEffect(() => playback.subscribe(() => setBeat(playback.beat())), [playback]);
  const i = blockAt(blocks, beat);
  const b = blocks[i];
  const to = targets[i];
  if (!b || !to) return null;
  const inMove = Math.max(0, beat - b.at);
  const pose = livePose(restingPose(targets[i - 1]), to, inMove / (trs[i] ?? 1), inMove, beat);
  return <FigureView fig={tree(pose, height, { live: true, mark: !!mark })} tone={tone} mark={mark} />;
});
