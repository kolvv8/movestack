import { useState } from 'react';

import { Radio } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { TipBox } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { radius } from '@/theme/tokens';

/** 8-10 회원 탈퇴. 지워지는 것과 남는 것을 먼저 보여 준다. 7일 유예 */
export default function Withdraw() {
  const nav = useScreen('nwd');
  const [ok, setOk] = useState(true);
  return (
    <Screen>
      <TopBar title="회원 탈퇴" onBack={nav.back} />
      <Txt size={22} lh={1.3}>
        탈퇴하기 전에 확인해 주세요
      </Txt>
      <Txt size={13} color="MUT">
        7일 뒤 지워지는 것
      </Txt>
      <ListCard>
        {['계정과 프로필', '랭킹과 기록', '올린 클립', '만든 챌린지'].map((l, i) => (
          <ListRow key={l} first={i === 0} label={l} />
        ))}
      </ListCard>
      <Txt size={13} color="MUT">
        남는 것
      </Txt>
      <ListCard>
        <ListRow first label="이 기기에 저장된 영상" right="직접 지울 때까지" />
      </ListCard>
      <TipBox style={{ borderRadius: radius.r16, paddingVertical: 12 }}>
        <Txt size={14} lh={1.5}>
          7일 안에 다시 로그인하면 탈퇴가 취소됩니다. 크리에이터는 남은 정산이 끝난 뒤 처리됩니다
        </Txt>
      </TipBox>
      <Radio value={ok} onChange={setOk} label="위 내용을 확인했습니다" />
      <BottomCTA primary={{ label: '탈퇴하기', ink: true, disabled: !ok, onPress: () => nav.press('nlg') }} secondary={[{ label: '취소', onPress: () => nav.press('mst') }]} />
    </Screen>
  );
}
