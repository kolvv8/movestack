import { Pressable, View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { Badge, Link, Row } from '@/components/Bits';
import { CardButton, MidButton, SmallButton } from '@/components/Buttons';
import { Card, DarkCard } from '@/components/Card';
import { ChartLine } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { StarRow } from '@/components/Score';
import { Txt } from '@/components/Txt';
import { levelBlocks } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

const TODAY = levelBlocks('Lv 2');

/** 1-1 홈. 바로 추기는 무브 차트로, 받기는 받은 도전으로, 내 곡 넣기는 곡 가져오기로 */
export default function Home() {
  const nav = useScreen('home');
  return (
    <Screen tabBar overlay={<AppTabBar k="home" />}>
      <Row justify="space-between">
        <View style={{ height: 44, justifyContent: 'center' }}>
          <Txt size={24} track={0.03}>
            MOVE STACK
          </Txt>
        </View>
        <Link label="알림" onPress={() => nav.press('nnt')} />
      </Row>

      <DarkCard r={24} style={{ gap: 12 }}>
        <Row justify="space-between">
          <Badge label="오늘의 곡" />
          <Link label="TUSHAR 스타일 팩" size={13} tone="DMU" track={0.06} onPress={() => nav.press('npk')} />
        </Row>
        <Row justify="space-between" align="flex-end">
          <View style={{ gap: 2 }}>
            <Txt size={30} lh={1.1} color="WHITE">
              예시 곡 A
            </Txt>
            <Txt size={13} color="DMU">
              118 BPM, 약 1분, 무브 24종
            </Txt>
          </View>
          <StarRow count={3} size={14} />
        </Row>
        <ChartLine blocks={TODAY} />
        <CardButton label="바로 추기" onPress={() => nav.press('chart')} />
      </DarkCard>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingRight: 8, paddingLeft: 14, borderRadius: radius.r18, backgroundColor: color.SOFT }}>
        <Txt size={15} lh={1.35} style={{ flex: 1 }}>
          지우가 이 곡으로 도전했어요
        </Txt>
        <SmallButton label="받기" onPress={() => nav.press('nrc')} />
      </View>

      {/* 배틀은 홈에서 바로 찾을 수 있게 제목과 설명을 붙인다 (방 만들기, 코드 입력) */}
      <View style={{ gap: 8, paddingTop: 4 }}>
        <Txt size={22}>배틀</Txt>
        <Txt size={13} lh={1.4} color="MUT">
          친구와 같은 곡을 동시에 추고 점수를 겨룹니다
        </Txt>
        <Row>
          <MidButton fill label="방 만들기" onPress={() => nav.press('bmk')} />
          <MidButton label="코드 입력" onPress={() => nav.press('nci')} />
        </Row>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => nav.press('import')}
        style={({ pressed }) => ({ height: 52, borderRadius: radius.r16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.INK, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: pressed ? 0.7 : 1 })}
      >
        <Txt size={16}>내 곡 넣기</Txt>
        <Txt size={24} color="ACC">
          +
        </Txt>
      </Pressable>

      <Txt size={22} style={{ paddingTop: 4 }}>
        피드
      </Txt>
      <Card r={16} padding={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 64, height: 72, borderRadius: radius.r12, backgroundColor: color.DK2, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <PoseFigure move="dturn" height={62} tone="WHITE" />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Txt size={13} color="ACC">
            무브 팁, 더블 턴
          </Txt>
          <Txt size={15} lh={1.35}>
            시선을 한 점에 두고 머리를 마지막에 돌리세요
          </Txt>
        </View>
      </Card>
      <Card r={16} padding={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={15}>하린이 예시 곡 C를 별 4개로 마쳤어요</Txt>
          <Txt size={13} color="MUT">
            140 BPM, Lv 3
          </Txt>
        </View>
        <SmallButton label="도전" variant="outline" onPress={() => nav.press('bmk')} />
      </Card>
    </Screen>
  );
}
