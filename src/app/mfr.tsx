import { View } from 'react-native';

import { Badge } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { ChecklistRow, ListCard } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius } from '@/theme/tokens';

const CHECKS = ['카메라 사용을 허용했어요', '머리부터 발까지 화면에 들어와요', '사방 2m 안에 부딪힐 것이 없어요'];

/** 1-2 첫 실행. 처음 열었을 때 한 번 나온다. 첫 판은 Lv 1로 바로 시작한다 */
export default function FirstRun() {
  const nav = useScreen('mfr');
  const start = () => {
    useApp.getState().set({ level: 1 });
    nav.press('start');
  };
  return (
    <Screen>
      <TopBar title="시작하기" />
      <Txt size={26} lh={1.25}>
        폰을 세워 두고 2m 뒤로 가세요
      </Txt>
      <VideoPlaceholder tone="dark" style={{ height: 300, borderRadius: radius.r20, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{ position: 'absolute', left: 96, right: 96, top: 28, bottom: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: color.DMU, borderRadius: radius.r24 }} />
        <View style={{ position: 'absolute', left: 12, top: 12, zIndex: 5 }}>
          <Badge label="전신이 보이면 시작됩니다" bg="WHITE" fg="INK" />
        </View>
        <View style={{ paddingBottom: 22 }}>
          <PoseFigure move="vfront" height={220} tone="WHITE" />
        </View>
      </VideoPlaceholder>
      <ListCard>
        {CHECKS.map((c, i) => (
          <ChecklistRow key={c} first={i === 0} label={c} checked borderless mark="dot" />
        ))}
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        가입 없이 시작합니다. 영상은 이 기기에만 남습니다
      </Txt>
      <BottomCTA primary={{ label: '첫 곡 바로 추기', onPress: start }} note="첫 판은 Lv 1로 시작합니다. 레벨은 다음 판부터 고릅니다" />
    </Screen>
  );
}
