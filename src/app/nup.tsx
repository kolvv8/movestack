import { useState } from 'react';
import { View } from 'react-native';

import { BottomCTA, SmallButton } from '@/components/Buttons';
import { OptionCard } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';
import { tr } from '@/i18n';

const TARGETS = [
  { title: '예시 곡 A 챌린지에 답하기', desc: '참여 중, 5일 남음' },
  { title: '하린의 챌린지에 답하기', desc: '참여 중, 2일 남음' },
  { title: '새 챌린지로 올리기', desc: '내 영상에서 무브를 읽어 무브 차트를 만듭니다' },
];

/** 2-2 내 영상 올리기. 지금 추거나 갤러리에서 고른다. 답 영상으로 올리거나 새 챌린지로 올린다 */
export default function UploadMine() {
  const nav = useScreen('nup');
  const [target, setTarget] = useState(0);
  const pick = (i: number) => (i === 2 ? nav.press('nfc') : setTarget(i));
  return (
    <Screen>
      <TopBar title="내 영상 올리기" onBack={nav.back} />
      <Txt size={13} color="MUT">
        영상
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Tap accessibilityRole="button" accessibilityLabel={tr('지금 추기')} onPress={() => nav.press('chart')} style={{ flex: 1, minWidth: 0, borderRadius: radius.r20, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, padding: 14, gap: 4 }}>
          <Txt size={18}>지금 추기</Txt>
          <Txt size={13} lh={1.4} color="MUT">
            카메라로 추고 바로 올립니다
          </Txt>
        </Tap>
        <View style={{ flex: 1, minWidth: 0, borderRadius: radius.r20, backgroundColor: color.CARD, borderWidth: 2, borderColor: color.ACC, padding: 13, gap: 4 }}>
          <Txt size={18}>갤러리에서 고르기</Txt>
          <Txt size={13} lh={1.4} color="MUT">
            찍어 둔 영상을 올립니다
          </Txt>
        </View>
      </View>
      <View style={{ minHeight: 62, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <VideoPlaceholder style={{ width: 44, height: 56, borderRadius: radius.r12 }} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={16} lh={1.3}>
            my_dance.mp4
          </Txt>
          <Txt size={13} color="MUT">
            세로 영상, 24초
          </Txt>
        </View>
        <SmallButton label="바꾸기" variant="outline" onPress={() => nav.press('t1')} />
      </View>
      <Txt size={13} color="MUT">
        어디에 올릴까요
      </Txt>
      {TARGETS.map((t, i) => (
        <OptionCard key={t.title} title={t.title} desc={t.desc} selected={i === target} onPress={() => pick(i)} />
      ))}
      <Txt size={13} lh={1.5} color="MUT">
        갤러리 영상은 클립으로만 올라가고 랭킹에는 들어가지 않습니다. 새 챌린지는 크리에이터가 승인하면 공개됩니다
      </Txt>
      <BottomCTA primary={{ label: '다음', onPress: () => nav.press('ngc') }} />
    </Screen>
  );
}
