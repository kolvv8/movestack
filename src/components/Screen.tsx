import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Stripes } from '@/components/Stripes';
import { color, layout, type ColorName, type Gap } from '@/theme/tokens';

/** 화면 위아래 여백. README의 위 62px, 아래 44px는 iPhone 16 Pro 안전 영역 값이라 실제 기기의 안전 영역으로 바꾼다 */
export function useScreenInsets() {
  const insets = useSafeAreaInsets();
  return {
    top: insets.top > 0 ? insets.top : Platform.OS === 'web' ? layout.webTop : 0,
    bottom: Math.max(insets.bottom, layout.bottomExtra) + layout.bottomExtra,
    rawBottom: insets.bottom,
  };
}

type Props = {
  children: ReactNode;
  /** 어두운 화면 (카메라 또는 무대). 바탕은 영상 자리 줄무늬 */
  dark?: boolean;
  /** 하단바가 있는 화면. 아래 여백 100 */
  tabBar?: boolean;
  /** 내용이 길면 스크롤 */
  scroll?: boolean;
  gap?: Gap;
  /** 화면 위에 겹치는 것 (바닥 시트, 하단바) */
  overlay?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** 바탕색을 정할 때 (스플래시는 어두운 화면이지만 INK 바탕) */
  bg?: ColorName;
};

/**
 * 화면 틀. 좌우 20, 위는 안전 영역, 아래는 안전 영역 + 10 (하단바가 있으면 100).
 * 주 버튼은 BottomCTA를 마지막에 두면 marginTop auto로 화면 아래에 붙는다.
 */
export function Screen({ children, dark, tabBar, scroll = true, gap = 10, overlay, contentStyle, bg }: Props) {
  const { top, bottom } = useScreenInsets();
  const bar = <StatusBar style={dark ? 'light' : 'dark'} />;
  const pad: ViewStyle = {
    flexGrow: 1,
    paddingTop: top,
    paddingBottom: tabBar ? layout.tabBarSpace : bottom,
    paddingHorizontal: layout.padX,
    gap,
  };
  const body = scroll ? (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[pad, contentStyle]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[pad, { flex: 1 }, contentStyle]}>{children}</View>
  );
  return dark && !bg ? (
    <Stripes a="STRIPE_D1" b="STRIPE_D2" band={10} style={{ flex: 1 }}>
      {bar}
      {body}
      {overlay}
    </Stripes>
  ) : (
    <View style={{ flex: 1, backgroundColor: color[bg ?? 'BG'] }}>
      {bar}
      {body}
      {overlay}
    </View>
  );
}
