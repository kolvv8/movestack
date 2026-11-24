import { useState } from 'react';

import { Badge, Radio } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { TipBox } from '@/components/Card';
import { Segmented, Toggle } from '@/components/Controls';
import { ListCard, ListRow } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { VideoBox } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { radius } from '@/theme/tokens';

/**
 * 2-3 답 클립 올리기. 얼굴 가리기와 공개 범위를 고른다. 공개는 올릴 때마다 정하고, 얼굴 가리기 기본값은 켬 (README).
 * 영상은 기기에서 얼굴을 가린 뒤에만 올린다 (5-2단계)
 */
export default function UploadClip() {
  const nav = useScreen('mup');
  const [blur, setBlur] = useState(true);
  const [score, setScore] = useState(true);
  const [scope, setScope] = useState(2);
  const [agree, setAgree] = useState(true);
  return (
    <Screen>
      <TopBar title="답 클립 올리기" onBack={nav.back} />
      <VideoBox height={250} left={<Badge label="내 클립, 24초" bg="CHIP" />} right={blur ? <Badge label="얼굴 가림" /> : undefined} />
      <ListCard>
        <ListRow first label="얼굴 가리기" right={<Toggle value={blur} onChange={setBlur} label="얼굴 가리기" />} />
        <ListRow label="점수와 별 보이기" right={<Toggle value={score} onChange={setScore} label="점수와 별 보이기" />} />
      </ListCard>
      <Txt size={13} color="MUT">
        공개 범위
      </Txt>
      <Segmented options={['나만 보기', '친구', '챌린지에 공개']} value={scope} onChange={setScope} />
      <TipBox style={{ borderRadius: radius.r16 }}>
        <Txt size={14} lh={1.5}>
          Tushar가 확인한 뒤 챌린지 페이지에 올라갑니다. 올린 클립은 언제든 내릴 수 있습니다
        </Txt>
      </TipBox>
      <Radio value={agree} onChange={setAgree} label="이 클립을 챌린지에 공개하는 데 동의합니다" />
      <BottomCTA
        primary={{ label: '챌린지에 올리기', disabled: scope === 2 && !agree, onPress: () => nav.press('cpg') }}
        secondary={[{ label: '저장만 하기', onPress: () => nav.press('ncl') }]}
      />
    </Screen>
  );
}
