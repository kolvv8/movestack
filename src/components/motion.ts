/**
 * 결과 화면의 움직임 (점수 올라가기, 막대 자라기). 기기의 "동작 줄이기"가 켜져 있거나 테스트에서는 바로 끝 값을 보여 준다
 */
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/** 테스트(jest)에서는 움직이지 않는다 */
export const STILL = typeof process !== 'undefined' && !!process.env.JEST_WORKER_ID;

/** 동작 줄이기 또는 테스트면 true */
export function useStill() {
  return useReducedMotion() || STILL;
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** 0에서 target까지 숫자를 올린다 (처음에 빠르고 끝에서 느리게) */
export function useCountUp(target: number, ms = 900, delay = 150) {
  const still = useStill();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (still) return;
    let raf = 0;
    const t0 = now() + delay;
    const step = () => {
      const p = Math.min(1, Math.max(0, (now() - t0) / ms));
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, delay, still]);
  return still ? target : v;
}
