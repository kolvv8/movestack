import { Pressable, View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { Badge, Link, Row } from '@/components/Bits';
import { CardButton } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { ActionCard } from '@/components/People';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 1-4 크리에이터 홈. 참여 수, 확인할 클립, 팬의 부탁이 모인다 */
export default function CreatorHome() {
  const nav = useScreen('nch');
  return (
    <Screen tabBar overlay={<AppTabBar k="nch" />}>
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
          <Badge label="내 챌린지" />
          <Txt size={13} color="DMU">
            5일 남음
          </Txt>
        </Row>
        <Txt size={28} lh={1.1} color="WHITE">
          예시 곡 A 챌린지
        </Txt>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.DLINE, paddingTop: 10 }}>
          <StatTile tone="dark" size={22} value="248" label="참여" />
          <StatTile tone="dark" size={22} value="14" label="팬 클립" />
          <StatTile tone="dark" size={22} value="3" label="확인할 클립" accent />
        </View>
        <CardButton label="확인할 클립 보기" onPress={() => nav.press('smg')} />
      </DarkCard>

      <Txt size={13} color="MUT">
        오늘 할 일
      </Txt>
      <ActionCard letter="지" tone="AV1" title="지우가 코멘트를 부탁했어요" sub="예시 곡 A, 더블 턴" action="답하기" onPress={() => nav.press('scm')} />
      <ActionCard letter="서" tone="GRY" title="서아가 답 클립을 올렸어요" sub="Lv 2, 별 4개" action="확인" fill={false} onPress={() => nav.press('smg')} />
      <ActionCard letter="팬" tone="SOFT" letterColor="ACC" title="팬이 만든 챌린지 2개" sub="크리에이터 확인을 기다리는 중" action="검토" onPress={() => nav.press('ncr')} />
      <Txt size={13} color="MUT">
        무브 팩
      </Txt>
      <ActionCard letter="T" tone="INK" title="Tushar 스타일 팩" sub="관심 등록 132명" action="수익" fill={false} onPress={() => nav.press('nrv')} />
      <Row>
        <Pressable accessibilityRole="button" onPress={() => nav.press('cup')} style={({ pressed }) => ({ flex: 1.4, height: 52, borderRadius: 16, backgroundColor: color.INK, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
          <Txt size={16} color="WHITE">
            챌린지 올리기
          </Txt>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => nav.press('msg')} style={({ pressed }) => ({ flex: 1, height: 52, borderRadius: 16, borderWidth: 1.5, borderColor: color.INK, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
          <Txt size={16}>스테이지 열기</Txt>
        </Pressable>
      </Row>
    </Screen>
  );
}
