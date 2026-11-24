import { View } from 'react-native';

import { Bullet } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { DifficultyFill } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

const TILES = [
  { move: 'sway', power: false },
  { move: 'tback', power: false },
  { move: 'jturn', power: true },
];

/** 0-2 소개. 한 장으로 줄였고, 시작하기를 누르면 로그인으로 간다 */
export default function Intro() {
  const nav = useScreen('nob');
  return (
    <Screen gap={16}>
      <DarkCard r={24} padding={20} style={{ height: 380, borderRadius: radius.r28, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', width: '100%' }}>
          {TILES.map((t) =>
            t.power ? (
              <DifficultyFill key={t.move} difficulty={4} tone="dark" style={{ flex: 1, height: 170, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                <PoseFigure move={t.move} height={120} tone="DK" />
              </DifficultyFill>
            ) : (
              <View key={t.move} style={{ flex: 1, height: 170, borderRadius: radius.r12, backgroundColor: color.WHITE, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                <PoseFigure move={t.move} height={120} tone="DK" />
              </View>
            ),
          )}
        </View>
        <View style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color.ACC }}>
          <Txt size={15} color="WHITE">
            118 BPM
          </Txt>
        </View>
      </DarkCard>
      <Txt size={30} lh={1.25} style={{ paddingTop: 4 }}>
        곡에 맞춰 무브를 쌓아 끝까지 춰요
      </Txt>
      <View style={{ gap: 10 }}>
        <Bullet>곡의 빠르기에 맞춰 무브 차트를 만듭니다</Bullet>
        <Bullet>내 영상으로 챌린지를 엽니다</Bullet>
        <Bullet>친구와 같이 추고 겨룹니다</Bullet>
      </View>
      <BottomCTA primary={{ label: '시작하기', onPress: () => nav.press('nlg') }} />
    </Screen>
  );
}
