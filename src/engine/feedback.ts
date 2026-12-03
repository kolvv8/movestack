/**
 * 판정 진동 (설정 "소리와 진동"이 켜져 있을 때). 정확은 또렷하게, 근접은 가볍게, 어긋남과 놓침은 울리지 않는다
 * (틀릴 때마다 울리면 춤을 방해한다). 웹은 진동을 지원하는 브라우저에서만 울린다
 */
import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { Platform } from 'react-native';

import type { Grade } from '@shared/score';

export function judgeHaptic(grade: Grade) {
  const style = grade === 'a' ? ImpactFeedbackStyle.Medium : grade === 'b' ? ImpactFeedbackStyle.Light : null;
  if (style == null) return;
  // 웹 브라우저는 사용자가 한 번 누르기 전에는 진동을 막고 콘솔에 오류를 남긴다 (주소로 바로 연 플레이)
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && (navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive === false) return;
  try {
    void impactAsync(style).catch(() => undefined);
  } catch {
    // 진동을 낼 수 없는 기기
  }
}
