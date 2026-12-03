import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { DifficultyFill } from '@/components/Move';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { BackButton } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { levelBlocks } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, radius, type ColorName } from '@/theme/tokens';
import { tr } from '@/i18n';

/** 크리에이터가 지금 추는 무브: 예시 곡 A Lv 2 후렴을 2박마다 넘긴다 (118 BPM) */
const CHORUS = levelBlocks('Lv 2').filter((b) => b.section === '후렴');
const STEP_MS = (60000 / 118) * 2;

/** 같이 추는 팬 넷 (움직임 값만 받아 아바타로 그린다) */
const DANCERS: { move: string; tone: ColorName }[] = [
  { move: 'sway', tone: 'ACL' },
  { move: 'star', tone: 'AV1' },
  { move: 'wide', tone: 'AV2' },
  { move: 'high', tone: 'AV3' },
];

/** 무브 리액션 넷: 보통, 어려움, 파워, 어두운 칸 */
const REACTIONS: { move: string; label: string }[] = [
  { move: 'sway', label: '스웨이' },
  { move: 'star', label: '스타' },
  { move: 'freeze', label: '프리즈' },
  { move: 'tap', label: '탭' },
];

function Pill({ label, bg }: { label: string; bg: ColorName }) {
  return (
    <View style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[bg], justifyContent: 'center' }}>
      <Txt size={14} lh={1.2} color="WHITE">
        {label}
      </Txt>
    </View>
  );
}

function Tag({ label, bg, track }: { label: string; bg: ColorName; track?: 0.06 }) {
  return (
    <View style={{ paddingVertical: 3, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: color[bg] }}>
      <Txt size={13} lh={1.3} color="WHITE" track={track}>
        {label}
      </Txt>
    </View>
  );
}

/**
 * 8-3 스테이지. 크리에이터 MY의 스테이지 열기, 팬은 챌린지 탭의 스테이지 줄에서 들어온다.
 * 영상 대신 움직임 값만 주고받으므로 크리에이터와 팬 모두 아바타로 그린다.
 */
export default function Stage() {
  const nav = useScreen('msg');
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % CHORUS.length), STEP_MS);
    return () => clearInterval(id);
  }, []);
  const now = CHORUS[i] ?? CHORUS[0]!;
  return (
    <Screen dark bg="DK">
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ marginRight: 4 }}>
          <BackButton tone="dark" onPress={nav.back} />
        </View>
        <Pill label="스테이지" bg="ACC" />
        <Pill label="Tushar와 86명" bg="CHIP" />
      </View>
      <VideoPlaceholder tone="dark" style={{ height: 356, borderRadius: radius.r22 }}>
        <View style={{ position: 'absolute', left: 12, top: 12, zIndex: 5 }}>
          <Tag label="TUSHAR" bg="ACC" track={0.06} />
        </View>
        <View style={{ position: 'absolute', right: 12, top: 12, zIndex: 5 }}>
          <Tag label="예시 곡 A, 118 BPM" bg="DK" />
        </View>
        <View accessibilityLabel={tr(`Tushar의 아바타, ${now.name}`)} style={{ position: 'absolute', left: 0, right: 0, top: 36, alignItems: 'center' }}>
          <PoseFigure move={now.move} height={190} tone="WHITE" />
        </View>
        <View style={{ position: 'absolute', left: 10, right: 10, bottom: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          {DANCERS.map((d) => (
            <PoseFigure key={d.tone} move={d.move} height={92} tone={d.tone} />
          ))}
        </View>
      </VideoPlaceholder>
      <View style={{ borderRadius: radius.r16, backgroundColor: color.DK2, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar letter="T" tone="ACC" />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={13} color="ACL">
            Tushar
          </Txt>
          <Txt size={15} lh={1.35} color="WHITE">
            후렴에서 다 같이 점프해요
          </Txt>
        </View>
      </View>
      <Txt size={13} color="DMU">
        무브 리액션 보내기
      </Txt>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {REACTIONS.map((r, n) => {
          const fig = <PoseFigure move={r.move} height={58} tone={n === 3 ? 'WHITE' : 'DK'} />;
          const box = { height: 66, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' } as const;
          return (
            <Tap key={r.move} accessibilityRole="button" accessibilityLabel={tr(`${r.label} 리액션`)} onPress={() => nav.press('t7')} style={{ flex: 1, minWidth: 0 }}>
              {n === 2 ? (
                <DifficultyFill difficulty={4} style={box}>
                  {fig}
                </DifficultyFill>
              ) : (
                <View style={[box, { backgroundColor: color[n === 0 ? 'WHITE' : n === 1 ? 'ACL' : 'CHIP'] }]}>{fig}</View>
              )}
            </Tap>
          );
        })}
      </View>
      <BottomCTA
        tone="dark"
        primary={{ label: '같이 추기', onPress: () => nav.press('start') }}
        secondary={[
          { label: '보기만 하기', onPress: () => nav.press('t21') },
          { label: '친구 부르기', onPress: () => nav.press('t22') },
        ]}
      />
    </Screen>
  );
}
