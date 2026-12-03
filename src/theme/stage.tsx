/**
 * 화면 비율 조정. 모든 화면은 디자인 기준 폭 402(프로토타입, iPhone 16 Pro)로 그리고,
 * 실제 화면 폭에 맞춰 통째로 줄이거나 키운다. 글자, 여백, 아이콘, 버튼이 같은 비율로 바뀌어
 * 어느 폰에서나 402 디자인과 같은 모양이 된다. 글자 13 이상, 터치 영역 44 이상은 402 기준 값이다.
 * 웹 데모를 넓은 화면(PC)에서 열면 비율 1로 폭 402 폰 화면을 가운데에 둔다.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Platform, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, layout } from './tokens';

export type Stage = {
  /** 실제 화면 폭 / 402 */
  scale: number;
  /** 화면을 그리는 폭 (늘 402) */
  width: number;
  /** 화면을 그리는 높이 (실제 높이 / scale) */
  height: number;
};

/**
 * 바깥 크기로 비율을 정한다. 앱은 폰 세로 전용이라 늘 폭에 맞춘다.
 * 웹은 폰처럼 좁은 화면에서만 폭을 채우고, 넓은 화면에서는 비율 1로 둔다
 */
export function stageFor(outerW: number, outerH: number, web = Platform.OS === 'web'): Stage {
  const W = layout.designWidth;
  const scale = web && outerW > layout.webPhoneMax ? 1 : outerW > 0 ? outerW / W : 1;
  return { scale, width: W, height: outerH / scale };
}

const StageContext = createContext<Stage | null>(null);

/** 지금 화면의 비율과 그리는 크기. 비율 조정 밖(테스트)에서는 비율 1과 창 크기 */
export function useStage(): Stage {
  const s = useContext(StageContext);
  const win = useWindowDimensions();
  return s ?? { scale: 1, width: win.width, height: win.height };
}

/** 안전 영역을 그리는 단위(402 기준)로. 실제 기기의 안전 영역 크기는 그대로 유지된다 */
export function useStageInsets() {
  const insets = useSafeAreaInsets();
  const { scale } = useStage();
  return { top: insets.top / scale, bottom: insets.bottom / scale, left: insets.left / scale, right: insets.right / scale };
}

/**
 * 앱 전체를 402 폭으로 그려 실제 폭에 맞춘다. 남는 양옆(넓은 웹 화면)은 보드 바탕.
 * 변환은 왼쪽 위를 기준으로 줄이도록 이동을 먼저 준다 (transformOrigin 없이 모든 플랫폼에서 같게)
 */
export function StageRoot({ children }: { children: ReactNode }) {
  const win = useWindowDimensions();
  const [outer, setOuter] = useState<{ w: number; h: number } | null>(null);
  const w = outer?.w ?? win.width;
  const h = outer?.h ?? win.height;
  const stage = stageFor(w, h);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (!outer || outer.w !== width || outer.h !== height) setOuter({ w: width, h: height });
  };
  const { scale, width, height } = stage;
  return (
    <View onLayout={onLayout} style={{ flex: 1, backgroundColor: color.BOARD, alignItems: 'center' }}>
      <View style={{ width: width * scale, height: height * scale, overflow: 'hidden', backgroundColor: color.BG }}>
        <View
          style={{
            width,
            height,
            // 늘 배열로 둔다 (배율이 1이 되어 transform이 빠지면 네이티브에서 null이 되어 멈춘다). 배율 1이면 이동 0, 크기 1
            transform: [{ translateX: ((scale - 1) * width) / 2 }, { translateY: ((scale - 1) * height) / 2 }, { scale }],
          }}
        >
          <StageContext.Provider value={stage}>{children}</StageContext.Provider>
        </View>
      </View>
    </View>
  );
}
