import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { ChartLine } from '@/components/Move';
import { CreatorPick } from '@/components/People';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks } from '@/data/design';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 2-9 확인 요청. 무브를 고친 뒤 크리에이터에게 보낸다. 승인되면 알림이 간다 */
export default function RequestReview() {
  const nav = useScreen('nfr');
  return (
    <Screen>
      <TopBar title="확인 요청" onBack={nav.back} />
      <DarkCard r={22} style={{ gap: 10 }}>
        <Row justify="space-between">
          <Badge label="초안" bg="CHIP" />
          <Txt size={13} color="DMU">
            내가 만든 챌린지
          </Txt>
        </Row>
        <Txt size={26} lh={1.1} color="WHITE">
          나의 첫 챌린지
        </Txt>
        <ChartLine blocks={levelBlocks('Lv 2')} />
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.DLINE, paddingTop: 10 }}>
          <StatTile tone="dark" size={22} value="124" label="BPM" />
          <StatTile tone="dark" size={22} value="25" label="무브" />
          <StatTile tone="dark" size={22} value="Lv 1~3" label="자동" />
        </View>
      </DarkCard>
      <Txt size={13} color="MUT">
        요청할 크리에이터
      </Txt>
      <CreatorPick />
      <Txt size={13} color="MUT">
        공개 설정
      </Txt>
      <ListCard>
        <ListRow first label="기간" right="1주일" />
        <ListRow label="랭킹" right="앱에서 춘 영상만" />
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        크리에이터가 승인하면 챌린지 탭에 공개되고 알림이 갑니다. 수정을 요청받으면 고쳐서 다시 보냅니다
      </Txt>
      <BottomCTA primary={{ label: '확인 요청 보내기', onPress: () => nav.press('sch') }} secondary={[{ label: '초안으로 저장', onPress: () => nav.press('sch') }]} />
    </Screen>
  );
}
