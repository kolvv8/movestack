import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Card, DarkCard } from '@/components/Card';
import { Toggle } from '@/components/Controls';
import { ListCard, ListRow } from '@/components/Lists';
import { ChartLine } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks } from '@/data/design';
import { levelKey } from '@/data/songs';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

const LEVELS = [
  { lv: 3, note: '원본' },
  { lv: 2, note: '자동' },
  { lv: 1, note: '자동' },
];

/** 7-5 공개 설정 (4/4). 공개하면 챌린지 탭과 챌린지 페이지에 나타난다. Lv 1과 Lv 2는 원본에서 자동으로 만든다 */
export default function Publish() {
  const nav = useScreen('cpb');
  const [rank, setRank] = useState(true);
  const [clips, setClips] = useState(true);
  const [review, setReview] = useState(true);
  return (
    <Screen>
      <TopBar title="공개 설정" onBack={nav.back} right="4/4" />
      <DarkCard r={22} style={{ gap: 10 }}>
        <Row justify="space-between">
          <Badge label="챌린지" />
          <Txt size={13} track={0.06} color="DMU">
            TUSHAR
          </Txt>
        </Row>
        <Txt size={28} lh={1.1} color="WHITE">
          예시 곡 A 챌린지
        </Txt>
        <Txt size={13} color="DMU">
          118 BPM, 24초, 무브 26개
        </Txt>
        <ChartLine blocks={levelBlocks('Lv 3')} />
      </DarkCard>
      <Txt size={13} color="MUT">
        레벨
      </Txt>
      <Card padding={2} style={{ paddingHorizontal: 14 }}>
        {LEVELS.map((l, i) => {
          const blocks = levelBlocks(levelKey(l.lv));
          return (
            <View key={l.lv} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
              <Txt size={16} style={{ width: 44 }}>{`Lv ${l.lv}`}</Txt>
              <View style={{ flex: 1, minWidth: 0 }}>
                <ChartLine blocks={blocks} tone="light" />
              </View>
              <Txt size={13} color="MUT" align="right" style={{ width: 76 }}>{`${l.note}, ${blocks.length}개`}</Txt>
            </View>
          );
        })}
      </Card>
      <Txt size={13} lh={1.5} color="MUT">
        Lv 1과 Lv 2는 자동으로 만듭니다. Lv 4와 Lv 5는 준비 중입니다
      </Txt>
      <ListCard>
        <ListRow first label="기간" right="1주일" />
        <ListRow label="챌린지 랭킹" right={<Toggle value={rank} onChange={setRank} label="챌린지 랭킹" />} />
        <ListRow label="팬 클립 받기" right={<Toggle value={clips} onChange={setClips} label="팬 클립 받기" />} />
        <ListRow label="클립은 확인한 뒤 공개" right={<Toggle value={review} onChange={setReview} label="클립은 확인한 뒤 공개" />} />
      </ListCard>
      <BottomCTA primary={{ label: '챌린지 공개', onPress: () => nav.press('cpg') }} secondary={[{ label: '내가 먼저 춰 보기', onPress: () => nav.press('start') }]} />
    </Screen>
  );
}
