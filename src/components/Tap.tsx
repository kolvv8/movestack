/**
 * 누르면 반응하는 Pressable. 누르는 동안 카드, 칩, 타일은 살짝 작아지고(scale), 넓은 줄과 탭은 흐려진다(fade).
 * 눌러도 아무 변화가 없으면 눌렸는지 알 수 없으므로, 따로 눌림 모양이 없는 누르는 것은 모두 이것을 쓴다.
 */
import { Pressable, type PressableProps, type PressableStateCallbackType, type StyleProp, type ViewStyle } from 'react-native';

export type TapFx = 'scale' | 'fade' | 'none';

const FX: Record<TapFx, ViewStyle | null> = {
  scale: { opacity: 0.85, transform: [{ scale: 0.96 }] },
  fade: { opacity: 0.6 },
  none: null,
};

export function pressFx(pressed: boolean, fx: TapFx = 'scale'): ViewStyle | null {
  return pressed ? FX[fx] : null;
}

type Style = StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);

export function Tap({ style, fx = 'scale', ...props }: Omit<PressableProps, 'style'> & { style?: Style; fx?: TapFx }) {
  return <Pressable {...props} style={(state) => [typeof style === 'function' ? style(state) : style, props.disabled ? null : pressFx(state.pressed, fx)]} />;
}
