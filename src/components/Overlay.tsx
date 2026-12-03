import { usePathname } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { create } from 'zustand';

import { useScreenInsets } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useTr } from '@/i18n';
import { alpha, color, radius, shadow } from '@/theme/tokens';

/**
 * 바닥 시트: 화면을 DK 50%로 덮고 위 모서리 28, 손잡이 44×5.
 * 화면(Screen)의 overlay 자리에 둔다. 덮개를 누르면 닫힌다.
 */
export function BottomSheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const tr = useTr();
  const { bottom } = useScreenInsets();
  if (!visible) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 20, justifyContent: 'flex-end' }]}>
      <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={StyleSheet.absoluteFill}>
        <Tap fx="none" accessibilityRole="button" accessibilityLabel={tr('닫기')} onPress={onClose} style={{ flex: 1, backgroundColor: alpha('DK', 0.5) }} />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(220)}
        exiting={SlideOutDown.duration(180)}
        accessibilityViewIsModal
        style={{
          borderTopLeftRadius: radius.r28,
          borderTopRightRadius: radius.r28,
          backgroundColor: color.BG,
          paddingTop: 10,
          paddingHorizontal: 20,
          paddingBottom: Math.max(34, bottom),
          gap: 12,
        }}
      >
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: radius.r3, backgroundColor: color.DASH }} />
        {children}
      </Animated.View>
    </View>
  );
}

type ToastOptions = {
  keepOnNavigate?: boolean;
  /** 누르면 할 일 (예: 구간 연습의 "빠르기를 70%로 낮춰 볼까요?"). 누를 수 있는 알림 띠는 누를 시간을 주려고 3초 둔다 */
  action?: () => void;
};
type ToastState = { message: string | null; action: (() => void) | null; show: (message: string, opts?: ToastOptions) => void; hide: () => void };

let timer: ReturnType<typeof setTimeout> | undefined;

/** 알림 띠 상태. 1.8초 뒤 사라진다. keep이면 바로 다음 화면 이동 한 번은 살아남는다 */
export const useToast = create<ToastState & { keep: boolean }>((set) => ({
  message: null,
  action: null,
  keep: false,
  show: (message, opts) => {
    clearTimeout(timer);
    set({ message, action: opts?.action ?? null, keep: !!opts?.keepOnNavigate });
    timer = setTimeout(() => set({ message: null, action: null, keep: false }), opts?.action ? 3000 : 1800);
  },
  hide: () => {
    clearTimeout(timer);
    set({ message: null, action: null, keep: false });
  },
}));

/** 아무 곳에서나 알림 띠를 띄운다. 화면을 옮기면서 띄울 때는 keepOnNavigate, 누르게 하려면 action */
export const toast = (message: string, opts?: ToastOptions) => useToast.getState().show(message, opts);

/**
 * 알림 띠: 폰 화면 아래 120, 좌우 40, 최소 높이 48, 모서리 16, INK 바탕 흰 글 15, 가운데 정렬.
 * 1.8초 뒤 사라지고 화면을 옮기면 바로 사라진다. 루트 레이아웃에 하나만 둔다.
 */
export function ToastHost() {
  const tr = useTr();
  const message = useToast((s) => s.message);
  const action = useToast((s) => s.action);
  const pathname = usePathname();
  useEffect(() => {
    const s = useToast.getState();
    if (s.keep) useToast.setState({ keep: false });
    else s.hide();
  }, [pathname]);
  if (!message) return null;
  return (
    <Animated.View
      entering={FadeIn.duration(140)}
      exiting={FadeOut.duration(140)}
      pointerEvents={action ? 'auto' : 'none'}
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        bottom: 120,
        zIndex: 50,
        minHeight: 48,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: radius.r16,
        backgroundColor: color.INK,
        boxShadow: shadow.float,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {action ? (
        <Tap fx="fade"
          accessibilityRole="button"
          accessibilityLabel={tr(message)}
          onPress={() => {
            action();
            useToast.getState().hide();
          }}
          style={{ minHeight: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}
        >
          <Txt size={15} lh={1.4} color="WHITE" align="center">
            {message}
          </Txt>
        </Tap>
      ) : (
        <Txt size={15} lh={1.4} color="WHITE" align="center">
          {message}
        </Txt>
      )}
    </Animated.View>
  );
}

/** 빈 상태 상자: 점선 테두리 상자에 제목과 설명. 다음 행동 버튼은 화면의 BottomCTA로 둔다 */
export function EmptyState({ title, description, height = 160 }: { title: string; description?: string; height?: number }) {
  return (
    <View
      style={{
        minHeight: height,
        borderRadius: radius.r22,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: color.DASH,
        padding: 18,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <Txt size={18} align="center">
        {title}
      </Txt>
      {description ? (
        <Txt size={13} lh={1.5} color="MUT" align="center">
          {description}
        </Txt>
      ) : null}
    </View>
  );
}
