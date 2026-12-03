import { View } from 'react-native';

import { Badge, Link, Row } from '@/components/Bits';
import { PrimaryButton } from '@/components/Buttons';
import { MiniRanks } from '@/components/Ranking';
import { Screen } from '@/components/Screen';
import { VideoBox, VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useScreen } from '@/nav/useScreen';
import { radius } from '@/theme/tokens';
import { tr } from '@/i18n';

/** 2-4 챌린지 페이지. 블록을 누르면 온다. 내 영상 올리기가 주 버튼 */
export default function ChallengePage() {
  const nav = useScreen('cpg');
  return (
    <Screen>
      <TopBar title="챌린지" onBack={nav.back} right={<Link label="공유" tone="MUT" onPress={() => nav.press('t23')} />} />
      <VideoBox height={210} left={<Badge label="Tushar의 챌린지 영상" />} right={<Badge label="5일 남음" bg="DK" />} />
      <View style={{ gap: 3 }}>
        <Txt size={24} lh={1.15}>
          예시 곡 A 챌린지
        </Txt>
        <Txt size={13} color="MUT">
          118 BPM, 무브 26개, Lv 1부터 Lv 3, Lv 4와 Lv 5 준비 중
        </Txt>
      </View>
      <PrimaryButton label="내 영상 올리기" onPress={() => nav.press('nup')} />
      <Row justify="space-between" align="baseline">
        <Link label="챌린지 랭킹" onPress={() => nav.press('nfn')} />
        <Txt size={13} color="MUT">
          Lv 3 기준
        </Txt>
      </Row>
      <MiniRanks
        rows={[
          { r: 1, ch: '지', name: '지우', right: '5,680' },
          { r: 2, ch: '하', name: '하린', right: '5,210' },
          { r: 3, ch: '도', name: '도윤', right: '4,690' },
        ]}
      />
      <Row justify="space-between" align="baseline">
        <Link label="팬의 답 클립" onPress={() => nav.press('scl')} />
        <Txt size={13} color="MUT">
          공개에 동의한 클립만
        </Txt>
      </Row>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[0, 1, 2, 3].map((i) => (
          <Tap key={i} accessibilityRole="button" accessibilityLabel={tr(`팬 클립 ${i + 1}`)} onPress={() => nav.press('scl')} style={{ flex: 1 }}>
            <VideoPlaceholder style={{ height: 96, borderRadius: radius.r12 }}>
              {i === 0 ? (
                <View style={{ position: 'absolute', left: 5, top: 5 }}>
                  <Badge label="Tushar 픽" />
                </View>
              ) : null}
            </VideoPlaceholder>
          </Tap>
        ))}
      </View>
      <Txt size={13} lh={1.5} color="MUT">
        추고 나면 내 클립을 답으로 올릴 수 있어요
      </Txt>
    </Screen>
  );
}
