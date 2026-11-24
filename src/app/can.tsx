import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Card, TipBox } from '@/components/Card';
import { ChartStrip } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { VideoBox } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks, levelSections } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

const READ = levelBlocks('Lv 3');

/** 7-3 분석 결과 (2/4). 영상에서 읽은 무브를 차트로 보여 주고 무브 확인으로 넘어간다 (2단계는 예시 곡 A Lv 3 차트) */
export default function Analysis() {
  const nav = useScreen('can');
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % READ.length), 700);
    return () => clearInterval(id);
  }, []);
  const now = READ[i]!;
  return (
    <Screen>
      <TopBar title="분석 결과" onBack={nav.back} right="2/4" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <VideoBox height={236} radiusSize={16} left={<Badge label="올린 영상" bg="CHIP" />} style={{ flex: 1 }} />
        <View style={{ flex: 1, height: 236, borderRadius: radius.r16, backgroundColor: color.DK, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 8, top: 8, zIndex: 5 }}>
            <Badge label="읽어낸 움직임" />
          </View>
          <PoseFigure move={now.move} height={190} tone="WHITE" />
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: color.GRY, overflow: 'hidden' }}>
          <View style={{ width: `${Math.round(((i + 1) / READ.length) * 100)}%`, height: 6, backgroundColor: color.ACC }} />
        </View>
        <Row justify="space-between" align="baseline">
          <Txt size={13} color="MUT">
            지금 읽는 무브
          </Txt>
          <Txt size={16}>{now.name}</Txt>
        </Row>
      </View>
      <Card r={16} padding={10} style={{ flexDirection: 'row', paddingHorizontal: 0 }}>
        <StatTile value="118" label="BPM" />
        <StatTile value="24초" label="길이" />
        <StatTile value={String(READ.length)} label="찾은 무브" />
      </Card>
      <Card padding={12} style={{ paddingHorizontal: 14 }}>
        <ChartStrip sections={levelSections('Lv 3')} />
      </Card>
      <TipBox style={{ borderRadius: radius.r16, paddingVertical: 12, gap: 3 }}>
        <Txt size={16}>확인이 필요한 무브 5종, 6개</Txt>
        <Txt size={13} lh={1.45} color="MUT">
          몸이 돌거나 뒤집히는 무브는 영상 한 편으로 읽기 어렵습니다
        </Txt>
      </TipBox>
      <BottomCTA primary={{ label: '무브 확인하기', onPress: () => nav.press('cfx') }} />
    </Screen>
  );
}
