import { useState } from 'react';
import { View } from 'react-native';

import { DOYUN, HARIN, JIWOO, PlayerTile } from '@/components/Battle';
import { BottomCTA } from '@/components/Buttons';
import { DarkCard, SongBanner } from '@/components/Card';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { useScreen } from '@/nav/useScreen';

/**
 * 3-9 방 초대. 친구가 보낸 방 링크를 열면 소개와 로그인을 건너뛰고 바로 나온다.
 * 가입 없이 이름만 정해 게스트로 들어간다.
 */
export default function RoomInvite() {
  const nav = useScreen('ninv');
  const [name, setName] = useState('');
  return (
    <Screen>
      <TopBar title="방 초대" onBack={nav.back} />
      <DarkCard r={22} padding={16} style={{ paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar letter="도" tone="AV3" size={56} />
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt size={13} color="DMU">{`방 ${DEMO_ROOM}, 점수 배틀`}</Txt>
          <Txt size={26} lh={1.2} color="WHITE">
            도윤이 방에 초대했어요
          </Txt>
        </View>
      </DarkCard>
      <SongBanner bpm={118} title="예시 곡 A" sub="Lv 2, 무브 25개, 약 1분" />
      <Txt size={13} color="MUT">
        방에 있는 사람
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PlayerTile p={DOYUN} status="방장" ready compact />
        <PlayerTile p={JIWOO} status="준비 완료" ready compact />
        <PlayerTile p={HARIN} status="준비 완료" ready compact />
      </View>
      <TextField label="방에서 쓸 이름" placeholder="게스트 4" value={name} onChangeText={setName} maxLength={12} />
      <Txt size={13} lh={1.5} color="MUT">
        가입 없이 들어갑니다. 영상은 이 기기에만 남고, 배틀이 끝나면 계정을 만들 수 있어요. 자리 잡기는 로비에서 안내합니다
      </Txt>
      <BottomCTA primary={{ label: '방에 들어가기', onPress: () => nav.press('blbg') }} secondary={[{ label: '먼저 연습하기', onPress: () => nav.press('prac') }]} />
    </Screen>
  );
}
