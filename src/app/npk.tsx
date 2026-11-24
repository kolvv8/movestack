import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { DifficultyFill } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { radius } from '@/theme/tokens';

const PREVIEW = ['wave', 'cross', 'tut', 'thumka', 'lunge'];

/** 9-2 무브 팩. 추천 가격 3,300원을 보여 주고 판매 전까지 관심 등록을 받는다 */
export default function MovePack() {
  const nav = useScreen('npk');
  return (
    <Screen>
      <TopBar title="무브 팩" onBack={nav.back} />
      <DarkCard r={22} style={{ gap: 10 }}>
        <Row justify="space-between">
          <Txt size={13} track={0.06} color="DMU">
            TUSHAR
          </Txt>
          <Badge label="무브 17종" />
        </Row>
        <Txt size={28} lh={1.1} color="WHITE">
          Tushar 스타일 팩
        </Txt>
        <Txt size={13} color="DMU">
          힙합, 볼리우드, 컨템포러리, 커머셜
        </Txt>
      </DarkCard>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {PREVIEW.map((m) => (
          <DifficultyFill key={m} difficulty={moveByKey[m]?.difficulty ?? 2} style={{ flex: 1, minWidth: 0, height: 84, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <PoseFigure move={m} height={66} tone="WHITE" />
          </DifficultyFill>
        ))}
      </View>
      <Txt size={13} color="MUT">
        팩으로 할 수 있는 것
      </Txt>
      <ListCard>
        <ListRow first label="무브 17종 배우기" right="무브 배우기" />
        <ListRow label="이 무브로 내 곡 차트 만들기" right="곡 가져오기" />
        <ListRow label="리액션과 스택 배틀에 쓰기" right="챌린지" />
      </ListCard>
      <Txt size={13} color="MUT">
        받는 방법
      </Txt>
      <ListCard>
        <ListRow first label="가격" right="3,300원" />
        <ListRow label="먼저 써 보기" right="무브 3종" />
      </ListCard>
      <BottomCTA primary={{ label: '관심 등록', onPress: () => nav.press('t27') }} secondary={[{ label: '무브 3종 먼저 써 보기', onPress: () => nav.press('learn') }]} />
    </Screen>
  );
}
