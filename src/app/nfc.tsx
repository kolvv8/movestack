import { View } from 'react-native';

import { BottomCTA, SmallButton } from '@/components/Buttons';
import { NumberedSteps } from '@/components/Lists';
import { CreatorPick } from '@/components/People';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

/** 2-8 새 챌린지 만들기. 팬도 내 영상으로 챌린지를 연다. 확인해 줄 인증 크리에이터를 고른다 */
export default function NewChallenge() {
  const nav = useScreen('nfc');
  return (
    <Screen>
      <TopBar title="새 챌린지 만들기" onBack={nav.back} />
      <View style={{ minHeight: 62, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <VideoPlaceholder style={{ width: 44, height: 56, borderRadius: radius.r12 }} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={16} lh={1.3}>
            my_dance.mp4
          </Txt>
          <Txt size={13} color="MUT">
            갤러리 영상, 24초
          </Txt>
        </View>
        <SmallButton label="바꾸기" variant="outline" onPress={() => nav.press('nup')} />
      </View>
      <NumberedSteps steps={['영상에서 BPM과 무브를 읽습니다', '잘못 읽힌 무브를 고칩니다', '크리에이터에게 확인을 요청합니다', '승인을 받으면 챌린지 탭에 공개됩니다']} />
      <Txt size={13} color="MUT">
        확인해 줄 크리에이터
      </Txt>
      <CreatorPick />
      <Txt size={13} lh={1.5} color="MUT">
        팔로우 중인 인증 크리에이터에게만 요청할 수 있습니다. 승인 전에는 나만 볼 수 있습니다
      </Txt>
      <BottomCTA primary={{ label: '무브 읽기 시작', onPress: () => nav.press('can') }} />
    </Screen>
  );
}
