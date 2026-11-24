import { Pressable, View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { Badge, Link, Row } from '@/components/Bits';
import { SmallButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ActionCard, Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

type Mine = { title: string; state: string; live?: boolean; action: string; to: string; fill?: boolean; stats?: [string, string][]; check?: string };

const MINE: Mine[] = [
  { title: '예시 곡 A 챌린지', state: '진행 중, 5일 남음', live: true, action: '관리', to: 'smg', fill: true, stats: [['참여', '248'], ['팬 클립', '14']], check: '확인할 클립 3' },
  { title: 'my_take2.mp4', state: '초안, 무브 확인 8개 남음', action: '이어서', to: 'cfx' },
  { title: '예시 곡 B 챌린지', state: '끝남', action: '결과', to: 'smg', stats: [['참여', '180'], ['팬 클립', '22']] },
];

/** 7-1 크리에이터 MY. 챌린지 올리기를 누르면 영상 올리기로 */
export default function CreatorMy() {
  const nav = useScreen('smy');
  return (
    <Screen tabBar overlay={<AppTabBar k="smy" />}>
      <Row justify="space-between">
        <View style={{ height: 44, justifyContent: 'center' }}>
          <Txt size={30}>MY</Txt>
        </View>
        <Row gap={18}>
          <Link label="수익" tone="MUT" onPress={() => nav.press('nrv')} />
          <Link label="설정" tone="MUT" onPress={() => nav.press('mst')} />
        </Row>
      </Row>
      <Card r={20} padding={12} style={{ paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar letter="T" tone="INK" size={52} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt size={22} track={0.03}>
            TUSHAR
          </Txt>
          <Badge label="크리에이터" />
        </View>
        <Row gap={14}>
          <View style={{ alignItems: 'center', gap: 1 }}>
            <Txt size={20}>1,240</Txt>
            <Txt size={13} color="MUT">
              팔로워
            </Txt>
          </View>
          <View style={{ alignItems: 'center', gap: 1 }}>
            <Txt size={20}>3</Txt>
            <Txt size={13} color="MUT">
              챌린지
            </Txt>
          </View>
        </Row>
      </Card>
      <Row>
        <Pressable accessibilityRole="button" onPress={() => nav.press('cup')} style={({ pressed }) => ({ flex: 1.4, height: 56, borderRadius: radius.r16, backgroundColor: color.ACC, boxShadow: `inset 0 -4px 0 ${color.ACD}`, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
          <Txt size={17} color="WHITE">
            챌린지 올리기
          </Txt>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => nav.press('msg')} style={({ pressed }) => ({ flex: 1, height: 56, borderRadius: radius.r16, borderWidth: 1.5, borderColor: color.INK, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
          <Txt size={16}>스테이지 열기</Txt>
        </Pressable>
      </Row>
      <Txt size={13} color="MUT">
        내 챌린지
      </Txt>
      {MINE.map((m) => (
        <View key={m.title} style={{ borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 12, paddingRight: 12, paddingLeft: 14, gap: 8 }}>
          <Row justify="space-between" gap={10}>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Txt size={17}>{m.title}</Txt>
              <Txt size={13} color={m.live ? 'ACC' : 'MUT'}>
                {m.state}
              </Txt>
            </View>
            <SmallButton label={m.action} variant={m.fill ? 'fill' : 'outline'} onPress={() => nav.press(m.to)} />
          </Row>
          {m.stats ? (
            <View style={{ flexDirection: 'row', gap: 14, borderTopWidth: 1, borderTopColor: color.LINE, paddingTop: 8 }}>
              {m.stats.map(([k, v]) => (
                <Txt key={k} size={13} color="MUT">
                  <Txt size={13} color="MUT">
                    {k}
                  </Txt>{' '}
                  <Txt size={13}>{v}</Txt>
                </Txt>
              ))}
              {m.check ? (
                <Txt size={13} color="ACC">
                  {m.check}
                </Txt>
              ) : null}
            </View>
          ) : null}
        </View>
      ))}
      <Txt size={13} color="MUT">
        팬에게 온 것
      </Txt>
      <ActionCard letter="지" tone="ACC" title="지우가 코멘트를 부탁했어요" sub="예시 곡 A, 더블 턴" action="보기" fill={false} onPress={() => nav.press('scm')} />
    </Screen>
  );
}
