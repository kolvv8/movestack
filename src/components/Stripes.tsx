import { useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

import { color, type ColorName } from '@/theme/tokens';
import { toast } from '@/components/Overlay';
import { Tap } from '@/components/Tap';
import { useTr } from '@/i18n';
import { NO_VIDEO } from '@/nav/system';

type Props = {
  a: ColorName;
  b: ColorName;
  /** 줄 하나의 두께(px). CSS repeating-linear-gradient(135deg, a 0 band, b band 2band)와 같다 */
  band: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** 영상과 썸네일 자리 (사선 줄무늬 상자). 밝은 판은 GRY와 STRIPE_L 8px, 어두운 판은 STRIPE_D1과 D2 10px */
export function VideoPlaceholder({ tone = 'light', style, children }: { tone?: 'light' | 'dark'; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return tone === 'dark' ? (
    <Stripes a="STRIPE_D1" b="STRIPE_D2" band={10} style={style}>
      {children}
    </Stripes>
  ) : (
    <Stripes a="GRY" b="STRIPE_L" band={8} style={style}>
      {children}
    </Stripes>
  );
}

/** 사선 줄무늬 바탕. 파워 무브 칸과 영상 자리에 쓴다 */
export function Stripes({ a, b, band, style, children }: Props) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (w !== box.w || h !== box.h) setBox({ w, h });
  };
  const d = Math.ceil(Math.hypot(box.w, box.h)) + band * 2;
  const n = Math.ceil(d / band);
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: color[a] }, style]} onLayout={onLayout}>
      {box.w > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: d,
            height: d,
            left: (box.w - d) / 2,
            top: (box.h - d) / 2,
            flexDirection: 'row',
            transform: [{ rotate: '45deg' }],
          }}
        >
          {Array.from({ length: n }, (_, i) => (
            <View key={i} style={{ width: band, height: d, backgroundColor: color[i % 2 ? b : a] }} />
          ))}
        </View>
      )}
      {children}
    </View>
  );
}

/** 재생 단추가 가운데 있는 영상 자리 (어두운 줄무늬), 위쪽 양옆에 꼬리표를 붙인다 */
export function VideoBox({ height, left, right, style, radiusSize = 20 }: { height: number; left?: ReactNode; right?: ReactNode; style?: StyleProp<ViewStyle>; radiusSize?: number }) {
  const tr = useTr();
  return (
    <VideoPlaceholder tone="dark" style={[{ height, borderRadius: radiusSize, alignItems: 'center', justifyContent: 'center' }, style]}>
      {left ? <View style={{ position: 'absolute', left: 12, top: 12, zIndex: 5 }}>{left}</View> : null}
      {right ? <View style={{ position: 'absolute', right: 12, top: 12, zIndex: 5 }}>{right}</View> : null}
      {/* 영상은 6단계(크리에이터 영상)에 들어온다. 그 전에는 준비 중이라고 알린다 */}
      <Tap accessibilityRole="button" accessibilityLabel={tr('재생')} onPress={() => toast(NO_VIDEO)} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: color.CARD, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 0, height: 0, borderLeftWidth: 17, borderTopWidth: 11, borderBottomWidth: 11, borderLeftColor: color.INK, borderTopColor: 'transparent', borderBottomColor: 'transparent', marginLeft: 4 }} />
      </Tap>
    </VideoPlaceholder>
  );
}
