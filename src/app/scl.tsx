import { View } from 'react-native';

import { Badge } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { DifficultyFill } from '@/components/Move';
import { toast } from '@/components/Overlay';
import { NO_VIDEO, NOT_READY } from '@/nav/system';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { BackButton } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { moveByKey } from '@/data/design';
import { tr } from '@/i18n';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, difficultyColor, radius } from '@/theme/tokens';

const REACTIONS = ['sway', 'star', 'freeze', 'tap'];

/** 2-5 클립 보기. 넘겨 보며 무브 리액션을 보낸다 */
export default function ClipView() {
  const nav = useScreen('scl');
  return (
    <Screen dark bg="DK">
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BackButton tone="dark" onPress={nav.back} />
        <View style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color.CHIP }}>
          <Txt size={14} color="WHITE">
            팬 클립 2 / 14
          </Txt>
        </View>
      </View>
      <VideoPlaceholder tone="dark" style={{ height: 336, borderRadius: radius.r22, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 12, right: 12, top: 10, flexDirection: 'row', gap: 3 }}>
          {Array.from({ length: 14 }, (_, i) => (
            <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: color[i < 2 ? 'WHITE' : 'CHIP'] }} />
          ))}
        </View>
        <View style={{ position: 'absolute', right: 12, top: 24 }}>
          <Badge label="Tushar 픽" />
        </View>
        <Tap accessibilityRole="button" accessibilityLabel={tr('재생')} onPress={() => toast(NO_VIDEO)} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: color.CARD, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 0, height: 0, borderLeftWidth: 18, borderTopWidth: 11, borderBottomWidth: 11, borderLeftColor: color.INK, borderTopColor: 'transparent', borderBottomColor: 'transparent', marginLeft: 5 }} />
        </Tap>
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar letter="하" tone="AV2" size={40} />
          <View style={{ flex: 1, gap: 1 }}>
            <Txt size={17} color="WHITE">
              하린
            </Txt>
            <Txt size={13} color="DMU">
              Lv 2, 4,230점
            </Txt>
          </View>
          <SmallButton label="팔로우" variant="outline" tone="dark" onPress={() => nav.press('t3')} />
        </View>
      </VideoPlaceholder>
      <View style={{ borderRadius: radius.r16, backgroundColor: color.DK2, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar letter="T" tone="ACC" />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={13} color="ACL">
            Tushar의 코멘트, 점프 턴
          </Txt>
          <Txt size={15} lh={1.35} color="WHITE">
            시선을 끝까지 가져간 게 좋아요
          </Txt>
        </View>
        <DifficultyFill difficulty={4} tone="dark" style={{ width: 44, height: 52, borderRadius: radius.r10, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <PoseFigure move="jturn" height={46} tone="DK" />
        </DifficultyFill>
      </View>
      <Txt size={13} color="DMU">
        무브 리액션 보내기
      </Txt>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {REACTIONS.map((m) => {
          const d = moveByKey[m]?.difficulty ?? 1;
          return (
            <Tap key={m} accessibilityRole="button" accessibilityLabel={tr(moveByKey[m]?.name ?? '')} onPress={() => toast(NOT_READY.t7!)} style={{ flex: 1, minWidth: 0 }}>
              <DifficultyFill difficulty={d} tone="dark" style={{ height: 72, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                <PoseFigure move={m} height={64} tone={difficultyColor.dark[d].fg} />
              </DifficultyFill>
            </Tap>
          );
        })}
      </View>
      <BottomCTA
        tone="dark"
        primary={{ label: '나도 이 챌린지 추기', onPress: () => nav.press('chart') }}
        secondary={[
          { label: '하린에게 도전', onPress: () => nav.press('bmk') },
          { label: '하린의 프로필', onPress: () => nav.press('mpf') },
        ]}
      />
    </Screen>
  );
}
