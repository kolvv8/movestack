import { useState } from 'react';
import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { Toggle } from '@/components/Controls';
import { ListCard, ListRow, RadioList } from '@/components/Lists';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

const REASONS = ['다른 사람의 영상을 올렸어요', '불쾌하거나 위험한 내용이에요', '괴롭히거나 놀리는 내용이에요', '그 밖의 이유'];

/** 2-6 신고와 차단. 프로필과 클립의 신고에서 연다. 차단은 상대에게 알리지 않는다 */
export default function Report() {
  const nav = useScreen('nrp');
  const [reason, setReason] = useState(1);
  const [block, setBlock] = useState(true);
  const [hide, setHide] = useState(true);
  return (
    <Screen>
      <TopBar title="신고" onBack={nav.back} />
      <View style={{ minHeight: 62, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar letter="하" tone="AV2" size={40} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={16} lh={1.3}>
            하린의 클립
          </Txt>
          <Txt size={13} color="MUT">
            예시 곡 A 챌린지
          </Txt>
        </View>
      </View>
      <Txt size={13} color="MUT">
        이유를 골라 주세요
      </Txt>
      <RadioList options={REASONS} value={reason} onChange={setReason} />
      <Txt size={13} color="MUT">
        함께 할 일
      </Txt>
      <ListCard>
        <ListRow first label="하린 차단하기" right={<Toggle value={block} onChange={setBlock} label="하린 차단하기" />} />
        <ListRow label="이 클립 다시 보지 않기" right={<Toggle value={hide} onChange={setHide} label="이 클립 다시 보지 않기" />} />
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        차단하면 서로의 클립, 도전, 방 초대가 보이지 않습니다. 상대에게는 알리지 않습니다
      </Txt>
      <BottomCTA primary={{ label: '신고 보내기', onPress: () => nav.press('mpf') }} secondary={[{ label: '차단만 하기', onPress: () => nav.press('sch') }]} />
    </Screen>
  );
}
