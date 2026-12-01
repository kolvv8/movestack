import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';

import { back, go, press } from './actions';
import type { ScreenKey } from './screenKeys';

/**
 * 화면마다 쓰는 훅.
 * - Android 뒤로 키는 화면의 < 버튼과 같이 들어온 화면으로 돌아간다 (돌아갈 곳이 없으면 기본 동작)
 * - 자동으로 넘어가는 화면: 스플래시 1.8초 뒤 소개, 스택 배틀 다른 사람 차례 5초 뒤 결과
 *   (플레이와 배틀 플레이는 박 시계가 곡 끝을 알린다: engine/usePlayback.ts)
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
