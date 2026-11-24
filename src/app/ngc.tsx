import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Radio } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { TipBox } from '@/components/Card';
import { Segmented, Toggle } from '@/components/Controls';
import { ListCard, ListRow } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { radius } from '@/theme/tokens';

/** 2-7 갤러리 클립 올리기. 점수와 랭킹 없이 클립으로만 올라간다 (README) */
export default function GalleryClip() {
  const nav = useScreen('ngc');
  const [blur, setBlur] = useState(true);
  const [scope, setScope] = useState(2);
  const [agree, setAgree] = useState(true);
  return (
    <Screen>
      <TopBar title="갤러리 클립 올리기" onBack={nav.back} />
      <VideoPlaceholder tone="dark" style={{ height: 200, borderRadius: radius.r20 }}>
        <View style={{ position: 'absolute', left: 12, top: 12 }}>
          <Badge label="갤러리 영상, 24초" bg="CHIP" />
        </View>
        {blur ? (
          <View style={{ position: 'absolute', right: 12, top: 12 }}>
            <Badge label="얼굴 가림" />
          </View>
        ) : null}
      </VideoPlaceholder>
      <TipBox style={{ borderRadius: radius.r16, paddingVertical: 12, gap: 3 }}>
        <Txt size={15}>클립으로만 올라갑니다</Txt>
        <Txt size={13} lh={1.5} color="MUT">
          갤러리 영상은 편집됐을 수 있어 점수를 매기지 않고 랭킹에도 넣지 않습니다
        </Txt>
      </TipBox>
      <Txt size={13} color="MUT">
        올릴 곳
      </Txt>
      <ListCard>
        <ListRow first label="챌린지" right="예시 곡 A 챌린지" />
        <ListRow label="얼굴 가리기" right={<Toggle value={blur} onChange={setBlur} label="얼굴 가리기" />} />
      </ListCard>
      <Txt size={13} color="MUT">
        공개 범위
      </Txt>
      <Segmented options={['나만 보기', '친구', '챌린지에 공개']} value={scope} onChange={setScope} />
      <Radio value={agree} onChange={setAgree} label="내가 찍은 영상이고, 공개하는 데 동의합니다" />
      <BottomCTA
        primary={{ label: '챌린지에 올리기', disabled: !agree, onPress: () => nav.press('cpg') }}
        secondary={[{ label: '앱에서 추고 랭킹에 올리기', onPress: () => nav.press('chart') }]}
      />
    </Screen>
  );
}
