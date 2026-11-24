import { View } from 'react-native';

import { BottomCTA, SmallButton } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { ListCard, ListRow } from '@/components/Lists';
import { Avatar, Verified } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

function Status({ label, done }: { label: string; done: boolean }) {
  return (
    <View style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: done ? color.INK : 'transparent', borderWidth: done ? 0 : 1, borderStyle: 'dashed', borderColor: color.DASH }}>
      <Txt size={13} lh={1.3} color={done ? 'WHITE' : 'MUT'}>
        {label}
      </Txt>
    </View>
  );
}

/** 10-1 크리에이터 인증. 본인 확인, 채널 연결, 대표 영상 순서 */
export default function CreatorVerify() {
  const nav = useScreen('ncv');
  return (
    <Screen>
      <TopBar title="크리에이터 인증" onBack={nav.back} />
      <DarkCard r={22} style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar letter="나" tone="ACC" size={44} />
          <View style={{ gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Txt size={20} color="WHITE">
                인증 크리에이터
              </Txt>
              <Verified />
            </View>
            <Txt size={13} color="DMU">
              인증을 받으면 할 수 있는 것
            </Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {['이름 옆 인증 배지', '챌린지 바로 공개', '팬 챌린지 확인', '무브 팩 판매'].map((t) => (
            <View key={t} style={{ width: '48.5%', flexGrow: 1, height: 40, borderRadius: radius.r12, backgroundColor: color.DK2, alignItems: 'center', justifyContent: 'center' }}>
              <Txt size={14} color="WHITE">
                {t}
              </Txt>
            </View>
          ))}
        </View>
      </DarkCard>
      <Txt size={13} color="MUT">
        신청 단계
      </Txt>
      <ListCard>
        <ListRow first label="본인 확인" right={<Status label="완료" done />} />
        <ListRow label="활동 채널 연결" right={<Status label="YouTube 연결됨" done />} />
        <ListRow label="대표 춤 영상 1편" right={<SmallButton label="올리기" variant="outline" onPress={() => nav.press('cup')} />} />
        <ListRow label="심사" right={<Status label="신청 뒤" done={false} />} />
      </ListCard>
      <Txt size={13} lh={1.5} color="MUT">
        채널은 YouTube, Instagram, TikTok 가운데 하나를 연결합니다. 심사는 무브 확인을 끝낸 영상 3개, 판정되는 무브 70% 이상, 곡 권리를 봅니다
      </Txt>
      <BottomCTA primary={{ label: '인증 신청', onPress: () => nav.press('mst') }} />
    </Screen>
  );
}
