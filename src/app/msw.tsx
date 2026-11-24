import { View } from 'react-native';

import { Badge } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { DarkCard, TipBox } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { STACK, StackPlayers, StackTile } from '@/components/Stack';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

const NOW = 3;
const ALL = [...STACK, 'shuffle'];

/** 3-7 스택 배틀, 다른 사람 차례. 다른 사람이 추는 모습을 아바타로 본다. 5초 뒤 결과로 */
export default function StackOtherTurn() {
  const nav = useScreen('msw');
  return (
    <Screen>
      <TopBar title="스택 배틀" onBack={nav.back} right={DEMO_ROOM} />
      <View style={{ gap: 3 }}>
        <Txt size={13} color="MUT">
          지우 차례
        </Txt>
        <Txt size={24} lh={1.2}>
          지우가 쌓인 무브를 추는 중
        </Txt>
      </View>
      <VideoPlaceholder tone="dark" style={{ height: 230, borderRadius: radius.r20, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{ position: 'absolute', left: 12, top: 12, zIndex: 5, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 3, paddingLeft: 4, paddingRight: 10, borderRadius: radius.pill, backgroundColor: color.DK }}>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: color.AV1 }} />
          <Txt size={13} color="WHITE">
            지우의 아바타
          </Txt>
        </View>
        <View style={{ position: 'absolute', right: 12, top: 12, zIndex: 5 }}>
          <Badge label="정확" bg="ACL" fg="DK" />
        </View>
        <PoseFigure move={ALL[NOW]} height={190} tone="WHITE" />
      </VideoPlaceholder>
      <DarkCard r={18} padding={12} style={{ gap: 8 }}>
        <Txt size={13} color="DMU">{`${ALL.length}개 중 ${NOW + 1}번째`}</Txt>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {ALL.map((m, i) => (
            <StackTile key={m} move={m} height={70} figure={60} ring={i === NOW} dim={i > NOW} />
          ))}
        </View>
      </DarkCard>
      <StackPlayers />
      <TipBox style={{ borderRadius: radius.r16 }}>
        <Txt size={14} lh={1.5}>{`다음은 내 차례입니다. 지우가 쌓는 무브까지 ${ALL.length + 1}개를 이어 춥니다`}</Txt>
      </TipBox>
      <BottomCTA secondary={[{ label: '무브 리액션 보내기', onPress: () => nav.press('t7') }]} />
    </Screen>
  );
}
