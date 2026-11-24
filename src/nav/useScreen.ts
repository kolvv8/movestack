import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';

import { charts } from '@/data/design';
import { app } from '@/state/app';

import { back, finishPlay, go, press } from './actions';
import type { ScreenKey } from './screenKeys';

/** 예시 곡 A의 빠르기. 3단계에서 곡 데이터로 옮긴다 */
const DEMO_BPM = 118;
const TOTAL_BEATS = charts.sections.reduce((n, s) => n + s.beats, 0);

/**
 * 화면마다 쓰는 훅.
 * - Android 뒤로 키는 화면의 < 버튼과 같은 곳으로 간다 (< 버튼이 없는 화면은 기본 동작)
 * - 자동으로 넘어가는 화면: 스플래시 1.8초 뒤 소개, 스택 배틀 다른 사람 차례 5초 뒤 결과,
 *   플레이와 배틀 플레이는 48박(개발용 빠르게는 16박)이 끝나면 결과
 */
export function useScreen(k: ScreenKey) {
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => back(k));
      return () => sub.remove();
    }, [k]),
  );

  useEffect(() => {
    let ms = 0;
    let next: (() => void) | null = null;
    if (k === 'spl') {
      ms = 1800;
      next = () => go('nob', 'replace');
    } else if (k === 'msw') {
      ms = 5000;
      next = () => go('mso', 'replace');
    } else if (k === 'play' || k === 'bpl') {
      ms = ((app().quick ? 16 : TOTAL_BEATS) * 60000) / DEMO_BPM;
      next = () => finishPlay(k);
    }
    if (!next) return;
    const id = setTimeout(next, ms);
    return () => clearTimeout(id);
  }, [k]);

  return {
    /** screens.json 버튼의 to를 누른다. 화면 안 상태(시트, 탭)라면 false */
    press: (to: string) => press(to),
    back: () => back(k),
  };
}
