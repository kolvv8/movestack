import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Toggle } from '@/components/Controls';
import { ChecklistRow, ListCard, ListRow } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { VideoBox } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';

const CHECKS = ['처음부터 끝까지 전신이 보여요', '한 사람만 나와요', '카메라가 움직이지 않아요'];

/** 7-2 영상 올리기 (1/4). 분석 시작을 누르면 분석 결과로. 영상은 기기 안에서 읽는다 (6단계) */
export default function CreatorUpload() {
  const nav = useScreen('cup');
  const [bpm, setBpm] = useState(true);
  return (
    <Screen gap={12}>
      <TopBar title="챌린지 올리기" onBack={nav.back} right="1/4" />
      <View>
        <VideoBox height={300} left={<Badge label="고른 영상" />} />
        <View style={{ position: 'absolute', left: 12, right: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 2 }}>
            <Txt size={15} color="WHITE">
              tushar_challenge.mp4
            </Txt>
            <Txt size={13} color="DMU">
              세로 영상, 24초
            </Txt>
          </View>
          <SmallButton label="바꾸기" variant="outline" tone="dark" onPress={() => nav.press('t1')} />
        </View>
      </View>
      <Txt size={13} color="MUT">
        잘 읽히는 영상인지 확인하세요
      </Txt>
      <ListCard>
        {CHECKS.map((c, i) => (
          <ChecklistRow key={c} first={i === 0} label={c} checked borderless mark="dot" />
        ))}
      </ListCard>
      <ListCard>
        <ListRow first label="영상의 소리로 BPM 읽기" right={<Toggle value={bpm} onChange={setBpm} label="영상의 소리로 BPM 읽기" />} />
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        권리가 있는 음원이 든 영상만 올려 주세요
      </Txt>
      <BottomCTA primary={{ label: '분석 시작', onPress: () => nav.press('can') }} />
    </Screen>
  );
}
