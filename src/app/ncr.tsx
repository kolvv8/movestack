import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { ChartLine } from '@/components/Move';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks } from '@/data/design';
import { useScreen } from '@/nav/useScreen';
import { radius } from '@/theme/tokens';

/** 10-2 팬 챌린지 확인. 크리에이터 홈의 팬이 만든 챌린지에서 연다. 승인하면 바로 공개된다 */
export default function FanChallengeReview() {
  const nav = useScreen('ncr');
  return (
    <Screen>
      <TopBar title="팬 챌린지 확인" onBack={nav.back} right="2개" />
      <Card padding={14} style={{ gap: 10 }}>
        <Row gap={10}>
          <Avatar letter="지" tone="AV1" />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Txt size={17}>지우의 챌린지</Txt>
            <Txt size={13} color="MUT">
              96 BPM, 무브 17개, 오늘 요청
            </Txt>
          </View>
        </Row>
        <VideoPlaceholder tone="dark" style={{ height: 150, borderRadius: radius.r14 }}>
          <View style={{ position: 'absolute', left: 10, top: 10 }}>
            <Badge label="지우의 영상, 22초" bg="CHIP" />
          </View>
        </VideoPlaceholder>
        <ChartLine blocks={levelBlocks('Lv 1')} tone="light" />
      </Card>
      <Txt size={13} color="MUT">
        확인할 것
      </Txt>
      <ListCard>
        <ListRow first label="영상 속 사람과 올린 사람" right="같음" />
        <ListRow label="위험한 무브" right="없음" />
        <ListRow label="음원 권리" right="확인 필요" />
      </ListCard>
      <Card r={16} padding={8} style={{ paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar letter="도" tone="GRY" />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={16} lh={1.3}>
            도윤의 챌린지
          </Txt>
          <Txt size={13} color="MUT">
            118 BPM, 어제 요청
          </Txt>
        </View>
        <SmallButton label="다음 요청" variant="outline" onPress={() => nav.press('t2')} />
      </Card>
      <BottomCTA
        primary={{ label: '승인하고 공개', onPress: () => nav.press('nch') }}
        secondary={[
          { label: '수정 요청', onPress: () => nav.press('nch') },
          { label: '거절', onPress: () => nav.press('nch') },
        ]}
      />
    </Screen>
  );
}
