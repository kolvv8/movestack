import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';

/** 1-5 받은 도전. 규칙, 레벨, 상대의 상태를 보고 받는다. 받으면 1대1 모드로 무브 차트 */
export default function ReceivedChallenge() {
  const nav = useScreen('nrc');
  return (
    <Screen>
      <TopBar title="받은 도전" onBack={nav.back} />
      <DarkCard r={22} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar letter="지" tone="AV1" size={52} />
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt size={24} lh={1.15} color="WHITE">
            지우의 도전
          </Txt>
          <Txt size={13} color="DMU">
            2일 남음, 친구 랭킹 1위
          </Txt>
        </View>
      </DarkCard>
      <DarkCard r={18} padding={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <Txt size={34} lh={1} color="WHITE">
            118
          </Txt>
          <Txt size={13} color="DMU">
            BPM
          </Txt>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Txt size={20} color="WHITE">
            예시 곡 A
          </Txt>
          <Txt size={13} color="DMU">
            Lv 2, 지우가 정한 레벨
          </Txt>
        </View>
      </DarkCard>
      <Txt size={13} color="MUT">
        규칙
      </Txt>
      <ListCard>
        <ListRow first label="같은 곡, 같은 레벨로 추기" right="Lv 2" />
        <ListRow label="점수가 높은 사람이 이김" right="같으면 콤보" />
        <ListRow label="앱에서 춘 기록만" right="갤러리 영상 안 됨" />
      </ListCard>
      <Txt size={13} color="MUT">
        지금 상태
      </Txt>
      <ListCard>
        <ListRow first label="지우" right="기록 확정" />
        <ListRow label="나" right="아직 안 춤" />
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        지우의 점수는 내가 추고 나면 함께 공개됩니다
      </Txt>
      <BottomCTA
        primary={{ label: '이 도전 받기', onPress: () => nav.press('accept') }}
        secondary={[
          { label: '먼저 연습하기', onPress: () => nav.press('prac') },
          { label: '거절하기', onPress: () => nav.press('home') },
        ]}
      />
    </Screen>
  );
}
