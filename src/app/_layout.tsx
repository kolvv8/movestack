import { useFonts } from 'expo-font';
import { Stack, useNavigationContainerRef } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { flushRecords } from '@/api/records';
import { restoreSession } from '@/api/session';
import { ToastHost } from '@/components/Overlay';
import { setStackReader, stackNames } from '@/nav/actions';
import { color, font, layout } from '@/theme/tokens';
import { installWebInputStyles } from '@/theme/webInputs';

SplashScreen.preventAutoHideAsync();

/** 웹 데모에서는 폰 너비의 화면을 가운데에 두고 바깥은 보드 바탕으로 칠한다 */
function WebFrame({ children }: { children: ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: color.BOARD, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: layout.webPhoneWidth, overflow: 'hidden', backgroundColor: color.BG }}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ [font.family]: require('@/assets/fonts/MoveStack-Regular.ttf') });
  const navRef = useNavigationContainerRef();

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  // 웹: Chrome 자동완성이 입력칸 글꼴을 바꾸지 않게 한다
  useEffect(() => installWebInputStyles(), []);

  // 저장된 게스트가 있으면 이어 쓴다 (서버에 닿지 못해도 앱은 예시 데이터로 돈다)
  // 올리지 못한 기록이 있으면 다시 보낸다
  useEffect(() => {
    void restoreSession().then(() => flushRecords());
  }, []);

  // 화면 이동이 스택에 이미 있는 화면을 알 수 있게 한다 (같은 화면이 쌓이지 않도록)
  useEffect(() => {
    setStackReader(() => (navRef.isReady() ? stackNames(navRef.getRootState() as Parameters<typeof stackNames>[0]) : []));
  }, [navRef]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <WebFrame>
          <StatusBar style="dark" />
          {/* 뒤로는 화면마다 정해진 대상으로 간다. iOS 밀어서 뒤로 가기는 끈다 */}
          <Stack screenOptions={{ headerShown: false, gestureEnabled: false, contentStyle: { backgroundColor: color.BG } }} />
          <ToastHost />
        </WebFrame>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
