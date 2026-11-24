import { View } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

function ClipRow({ title, sub, action, fill, onPress }: { title: string; sub: string; action: string; fill?: boolean; onPress: () => void }) {
  return (
    <View style={{ borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <VideoPlaceholder style={{ width: 56, height: 70, borderRadius: radius.r12 }} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt size={16}>{title}</Txt>
        <Txt size={13} color="MUT">
          {sub}
        </Txt>
      </View>
      <SmallButton label={action} variant={fill ? 'fill' : 'outline'} onPress={onPress} />
    </View>
  );
}

/** 9-1 내 클립. 올린 클립을 언제든 내린다. 기기에 저장된 영상은 그대로 남는다 */
export default function MyClips() {
  const nav = useScreen('ncl');
  return (
    <Screen>
      <TopBar title="내 클립" onBack={nav.back} />
      <Txt size={13} color="MUT">
        공개 중
      </Txt>
      <ClipRow title="예시 곡 A 챌린지" sub="챌린지에 공개, 얼굴 가림" action="내리기" onPress={() => nav.press('t25')} />
      <ClipRow title="예시 곡 A, Lv 2" sub="친구에게 공개" action="내리기" onPress={() => nav.press('t25')} />
      <Txt size={13} color="MUT">
        나만 보기
      </Txt>
      <ClipRow title="예시 곡 A, Lv 1" sub="이 기기에만 저장" action="올리기" fill onPress={() => nav.press('mup')} />
      <Txt size={13} lh={1.5} color="MUT">
        내린 클립은 챌린지 페이지와 피드에서 바로 사라집니다. 기기에 저장된 영상은 그대로 남습니다
      </Txt>
    </Screen>
  );
}
