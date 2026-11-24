import { View } from 'react-native';

import { Badge, Link, Row } from '@/components/Bits';
import { MidButton, SmallButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

function InfoCard({ big, title, sub, action, onPress }: { big: string; title: string; sub: string; action: string; onPress: () => void }) {
  return (
    <View style={{ minHeight: 62, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Txt size={big.length > 5 ? 20 : 22} style={{ minWidth: 60 }}>
        {big}
      </Txt>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt size={16} lh={1.3}>
          {title}
        </Txt>
        <Txt size={13} color="MUT">
          {sub}
        </Txt>
      </View>
      <SmallButton label={action} onPress={onPress} />
    </View>
  );
}

/** 6-8 프로필. 순위의 이름을 누르면 온다 */
export default function Profile() {
  const nav = useScreen('mpf');
  return (
    <Screen>
      <TopBar title="프로필" onBack={nav.back} right={<Link label="신고" tone="MUT" onPress={() => nav.press('nrp')} />} />
      <Row gap={14}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: color.AV2, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={26} lh={1} color="WHITE">
            하
          </Txt>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={26}>하린</Txt>
          <Txt size={13} color="MUT">
            팔로워 34, 팔로잉 20
          </Txt>
        </View>
      </Row>
      <Row>
        <MidButton fill label="팔로우" onPress={() => nav.press('t15')} />
        <MidButton label="도전" onPress={() => nav.press('bmk')} style={{ backgroundColor: color.ACC, borderWidth: 0 }} />
        <MidButton label="방 초대" onPress={() => nav.press('blb')} />
      </Row>
      <Card r={16} padding={10} style={{ flexDirection: 'row', paddingHorizontal: 0 }}>
        <StatTile value="별 4개" label="최고 기록" />
        <StatTile value="3" label="참여한 챌린지" />
        <StatTile value="18" label="모은 무브" />
      </Card>
      <Row justify="space-between" align="baseline">
        <Txt size={18}>공개 클립</Txt>
        <Txt size={13} color="MUT">
          공개에 동의한 클립만
        </Txt>
      </Row>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[0, 1, 2].map((i) => (
          <VideoPlaceholder key={i} style={{ flex: 1, height: 120, borderRadius: radius.r12 }}>
            {i === 0 ? (
              <View style={{ position: 'absolute', left: 5, top: 5 }}>
                <Badge label="Tushar 픽" />
              </View>
            ) : null}
          </VideoPlaceholder>
        ))}
      </View>
      <Txt size={13} color="MUT">
        최근 기록
      </Txt>
      <InfoCard big="4,230" title="예시 곡 A, Lv 2" sub="별 3개" action="도전" onPress={() => nav.press('bmk')} />
      <Txt size={13} color="MUT">
        나와의 전적
      </Txt>
      <InfoCard big="2승 1패" title="마지막 배틀" sub="예시 곡 A, 하린 승" action="리매치" onPress={() => nav.press('bmk')} />
      <Txt size={13} color="MUT">
        서로 팔로우하면 방에 초대할 수 있습니다
      </Txt>
    </Screen>
  );
}
