import { View } from 'react-native';

import { JIWOO, ME, type Player } from '@/components/Battle';
import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Card, DarkCard } from '@/components/Card';
import { DifficultyFill } from '@/components/Move';
import { Avatar } from '@/components/People';
import { StarRow } from '@/components/Score';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, radius, type Difficulty } from '@/theme/tokens';

function Side({ p, score, combo, win }: { p: Player; score: string; combo: number; win?: boolean }) {
  return (
    <View style={{ flex: 1, minWidth: 0, borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: win ? 2 : 1, borderColor: color[win ? 'INK' : 'LINE'], padding: win ? 13 : 14, gap: 8 }}>
      <Row gap={8}>
        <Avatar letter={p.letter} tone={p.tone} size={32} />
        <Txt size={17} style={{ flex: 1 }}>
          {p.name}
        </Txt>
        {win ? <Badge label="승" /> : null}
      </Row>
      <Txt size={30} lh={1}>
        {score}
      </Txt>
      <StarRow count={4} tone="light" />
      <Txt size={13} color="MUT">{`최고 콤보 ${combo}`}</Txt>
    </View>
  );
}

const SPLIT: { move: string; name: string; difficulty: Difficulty; me: string; rival: string }[] = [
  { move: 'jturn', name: '점프 턴', difficulty: 4, me: '나 놓침', rival: '지우 정확' },
  { move: 'shuffle', name: '셔플 스텝', difficulty: 3, me: '나 어긋남', rival: '지우 근접' },
];

/** 3-5 도전 결과. 받은 도전을 추고 나면 나온다. 같은 곡, 같은 레벨에서 점수로 가린다 */
export default function DuelResult() {
  const nav = useScreen('mdu');
  return (
    <Screen>
      <TopBar title="도전 결과" onBack={nav.back} right="Lv 2" />
      <DarkCard r={22} padding={16} style={{ paddingHorizontal: 18, gap: 3 }}>
        <Txt size={13} color="DMU">
          예시 곡 A, 지우의 도전
        </Txt>
        <Txt size={34} lh={1.1} color="WHITE">
          지우 승리
        </Txt>
      </DarkCard>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Side p={ME} score="4,700" combo={5} />
        <Side p={JIWOO} score="5,080" combo={7} win />
      </View>
      <Txt size={13} color="MUT">
        승부가 갈린 무브
      </Txt>
      <Card padding={2} style={{ paddingHorizontal: 14 }}>
        {SPLIT.map((m, i) => (
          <View key={m.move} style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
            <DifficultyFill difficulty={m.difficulty} style={{ width: 48, height: 52, borderRadius: radius.r10, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <PoseFigure move={m.move} height={46} tone="WHITE" />
            </DifficultyFill>
            <Txt size={16} style={{ flex: 1 }}>
              {m.name}
            </Txt>
            <Txt size={13} color="ACC">
              {m.me}
            </Txt>
            <Txt size={13} color="MUT">
              {m.rival}
            </Txt>
          </View>
        ))}
      </Card>
      <Txt size={13} lh={1.5} color="MUT">
        같은 곡, 같은 레벨에서 점수로 가립니다. 영상은 서로에게 보이지 않습니다
      </Txt>
      <BottomCTA
        primary={{ label: '리매치 보내기', onPress: () => nav.press('bmk') }}
        secondary={[
          { label: '무브 비교', onPress: () => nav.press('compare') },
          { label: '클립 만들기', onPress: () => nav.press('mup') },
        ]}
      />
    </Screen>
  );
}
