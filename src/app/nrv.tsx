import { useState } from 'react';
import { View } from 'react-native';

import { BottomCTA, SmallButton } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { Toggle } from '@/components/Controls';
import { ListCard, ListRow } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 9-3 수익. 크리에이터 홈과 크리에이터 MY에서 연다. 숫자는 예시 */
export default function Revenue() {
  const nav = useScreen('nrv');
  const [open, setOpen] = useState(false);
  return (
    <Screen>
      <TopBar title="수익" onBack={nav.back} />
      <DarkCard r={22} style={{ gap: 12 }}>
        <View style={{ gap: 3 }}>
          <Txt size={13} color="DMU">
            무브 팩
          </Txt>
          <Txt size={26} lh={1.1} color="WHITE">
            Tushar 스타일 팩
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.DLINE, paddingTop: 10 }}>
          <StatTile tone="dark" size={22} value="132" label="관심 등록" accent />
          <StatTile tone="dark" size={22} value="61" label="먼저 써 본 사람" />
          <StatTile tone="dark" size={22} value="0" label="판매" />
        </View>
      </DarkCard>
      <Txt size={13} color="MUT">
        팩 설정
      </Txt>
      <ListCard>
        <ListRow first label="가격" right={<SmallButton label="정하기" variant="outline" onPress={() => nav.press('t28')} />} />
        <ListRow label="먼저 써 볼 무브 3종" right={<SmallButton label="고르기" variant="outline" onPress={() => nav.press('t29')} />} />
        <ListRow label="팩 공개" right={<Toggle value={open} onChange={setOpen} label="팩 공개" />} />
      </ListCard>
      <Txt size={13} color="MUT">
        정산
      </Txt>
      <ListCard>
        <ListRow first label="정산 비율" right="70%" />
        <ListRow label="정산 계좌" right={<SmallButton label="등록" variant="outline" onPress={() => nav.press('t30')} />} />
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        정산은 마켓 수수료를 뺀 금액의 70%, 한 달에 한 번입니다. 팩을 공개하면 관심 등록한 팬에게 알림이 갑니다
      </Txt>
      <BottomCTA primary={{ label: '새 무브 팩 만들기', onPress: () => nav.press('t31') }} secondary={[{ label: '팩 페이지 보기', onPress: () => nav.press('npk') }]} />
    </Screen>
  );
}
