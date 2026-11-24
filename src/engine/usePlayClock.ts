import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing } from 'react-native';

import type { Pose } from '@/figures/pose';

import { transitionBeats } from './cue';

export type ClockBlock = { at: number; beats: number; pose: Pose };

/**
 * 플레이 박 시계. 한 박은 60000 / BPM ms.
 * - beat: 무브 줄을 움직이는 Animated 값 (0에서 total까지 곧게, 반복)
 * - idx: 지금 무브, fresh: 무브가 막 바뀌어 앞 무브 판정을 보여 주는 동안, left: 지금 무브의 남은 박, hold: 옮겨 가기를 마치고 유지하는 중
 * 3단계에서 음원 재생 위치를 시계로 쓰도록 바꾼다.
 */
export function usePlayClock(blocks: readonly ClockBlock[], bpm: number) {
  const beatMs = 60000 / bpm;
  const total = blocks.reduce((n, b) => Math.max(n, b.at + b.beats), 0);
  const [beat] = useState(() => new Animated.Value(0));
  const [t0] = useState(() => Date.now());
  const [s, setS] = useState({ idx: 0, fresh: false, left: blocks[0]?.beats ?? 1, hold: false });

  useEffect(() => {
    const anim = Animated.loop(Animated.timing(beat, { toValue: total, duration: total * beatMs, easing: Easing.linear, useNativeDriver: true }));
    anim.start();
    return () => anim.stop();
  }, [beat, total, beatMs]);

  useEffect(() => {
    const id = setInterval(() => {
      const b = ((Date.now() - t0) / beatMs) % total;
      let i = 0;
      while (i < blocks.length - 1 && (blocks[i + 1]?.at ?? Infinity) <= b) i++;
      const bk = blocks[i];
      if (!bk) return;
      const next = {
        idx: i,
        fresh: i > 0 && b - bk.at < Math.min(1.3, bk.beats * 0.9),
        left: Math.max(1, Math.ceil(bk.at + bk.beats - b)),
        hold: b - bk.at >= transitionBeats(bk.pose, bk.beats),
      };
      setS((cur) => (cur.idx === next.idx && cur.fresh === next.fresh && cur.left === next.left && cur.hold === next.hold ? cur : next));
    }, 80);
    return () => clearInterval(id);
  }, [blocks, beatMs, total, t0]);

  return useMemo(() => ({ ...s, beat, total, beatMs }), [s, beat, total, beatMs]);
}
