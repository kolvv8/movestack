import { router } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 0-1 스플래시. 1.8초 뒤 소개로 넘어가고, 누르면 바로 넘어간다. 길게 누르면 개발 메뉴 */
export default function Splash() {
  const nav = useScreen('spl');
  return (
    <Screen dark bg="INK" scroll={false} gap={14} contentStyle={{ alignItems: 'center', justifyContent: 'center' }}>
      <Tap accessibilityRole="button" accessibilityLabel="MOVE STACK" onPress={() => nav.press('nob')} onLongPress={() => router.push('/dev')} style={{ alignItems: 'center', gap: 14 }}>
        <View style={{ width: 240, height: 240, borderRadius: 120, backgroundColor: color.DK2, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <PoseFigure move="star" height={190} tone="WHITE" />
        </View>
        <Txt size={56} lh={1} track={0.02} color="WHITE" style={{ paddingTop: 10 }}>
          MOVE STACK
        </Txt>
        <Txt size={15} color="DMU">
          곡에 맞춰 무브를 쌓아 끝까지 추기
        </Txt>
      </Tap>
      <Txt size={13} color="DMU" style={{ position: 'absolute', bottom: 48 }}>
        1.0.0
      </Txt>
    </Screen>
  );
}
