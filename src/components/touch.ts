/**
 * 터치 영역 넓히기. 작은 버튼(글자 버튼, 토글, 체크 상자, 칩)을 44px 이상 눌리게 한다 (프로젝트 규칙 "터치 영역 최소 44px").
 * hitSlop은 웹에서 동작하지 않으므로, 누르는 상자에 안쪽 여백을 주고 같은 만큼 바깥 여백을 빼서
 * 화면 배치는 그대로 두고 누르는 범위만 넓힌다. 보이는 모양은 상자 안쪽의 View가 그린다.
 */
import type { ViewStyle } from 'react-native';

export function touchArea(vertical: number, horizontal = vertical): ViewStyle {
  return { paddingVertical: vertical, paddingHorizontal: horizontal, marginVertical: -vertical, marginHorizontal: -horizontal };
}
