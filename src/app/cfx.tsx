import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { DifficultyFill } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { VideoBox } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { levelBlocks, moveByKey, moves } from '@/data/design';
import { cue, transitionBeats } from '@/engine/cue';
import { PoseFigure } from '@/figures/PoseFigure';
import { poseOf } from '@/figures/pose';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';
import { tr } from '@/i18n';

/** 확인이 필요한 무브 (몸이 돌거나 뒤집히는 무브, 예시) */
const NEEDS_CHECK = new Set(['jturn', 'sixstep', 'freeze']);
const CHORUS = levelBlocks('Lv 3').filter((b) => b.section === '후렴');

/** 받침이 있으면 '으로', 없거나 ㄹ이면 '로' */
function ro(word: string) {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return '로';
  const jong = c % 28;
  return jong === 0 || jong === 8 ? '로' : '으로';
}

/** 7-4 무브 확인 (3/4). 확인이 필요한 무브를 보고 가장 비슷한 무브로 확정하거나 뺀다 */
export default function ConfirmMoves() {
  const nav = useScreen('cfx');
  const [sel, setSel] = useState(Math.max(0, CHORUS.findIndex((b) => b.move === 'freeze')));
  const b = CHORUS[sel] ?? CHORUS[0]!;
  const m = moveByKey[b.move]!;
  const similar = [m.key, ...moves.filter((x) => x.key !== m.key && x.pack === m.pack && x.difficulty === m.difficulty).map((x) => x.key)].slice(0, 3);
  const [pick, setPick] = useState(0);
  const chosen = moveByKey[similar[pick] ?? m.key] ?? m;
  const moveBeats = transitionBeats(poseOf(chosen), b.beats);
  const c = cue(poseOf(chosen));
  return (
    <Screen>
      <TopBar title="무브 확인" onBack={nav.back} right="3/4" />
      <Txt size={13} color="MUT">
        후렴. 테두리가 있는 무브는 확인이 필요합니다
      </Txt>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {CHORUS.map((x, i) => (
          <Tap
            key={i}
            accessibilityRole="button"
            accessibilityLabel={tr(x.name)}
            onPress={() => (setSel(i), setPick(0))}
            style={{ flex: x.beats, minWidth: 0, borderRadius: radius.r8, boxShadow: i === sel ? shadow.ring : undefined }}
          >
            <DifficultyFill difficulty={x.difficulty} style={{ height: 60, borderRadius: radius.r8, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderWidth: NEEDS_CHECK.has(x.move) && i !== sel ? 2 : 0, borderColor: color.INK }}>
              <PoseFigure move={x.move} height={x.beats === 1 ? 26 : 46} tone={x.difficulty === 1 ? 'INK' : 'WHITE'} />
            </DifficultyFill>
          </Tap>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <VideoBox height={180} radiusSize={16} left={<Badge label="영상의 이 순간" bg="CHIP" />} style={{ flex: 1 }} />
        <View style={{ flex: 1, height: 180, borderRadius: radius.r16, backgroundColor: color.DK, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 8, top: 8, zIndex: 5 }}>
            <Badge label="읽어낸 움직임" />
          </View>
          <PoseFigure move={b.move} height={150} tone="WHITE" />
        </View>
      </View>
      <Txt size={13} color="MUT">
        가장 비슷한 무브
      </Txt>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {similar.map((k, i) => {
          const x = moveByKey[k]!;
          return (
            <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: i === pick }} accessibilityLabel={tr(x.name)} onPress={() => setPick(i)} style={{ flex: 1, minWidth: 0, alignItems: 'center', gap: 4 }}>
              <View style={{ width: '100%', borderRadius: radius.r12, boxShadow: i === pick ? shadow.ring : undefined }}>
                <DifficultyFill difficulty={x.difficulty} style={{ height: 76, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                  <PoseFigure move={k} height={68} tone={x.difficulty === 1 ? 'INK' : 'WHITE'} />
                </DifficultyFill>
              </View>
              <Txt size={13} color={i === pick ? 'INK' : 'MUT'}>
                {x.name}
              </Txt>
            </Tap>
          );
        })}
        <View style={{ flex: 1, minWidth: 0, alignItems: 'center', gap: 4 }}>
          <View style={{ width: '100%', height: 76, borderRadius: radius.r12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.INK, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={26} color="ACC">
              +
            </Txt>
          </View>
          <Txt size={13} color="MUT">
            새 무브로
          </Txt>
        </View>
      </View>
      <Card r={16} padding={8} style={{ minHeight: 56, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ gap: 2 }}>
          <Txt size={18}>{chosen.name}</Txt>
          <Txt size={13} color="MUT">{`${b.beats}박, 이동 ${moveBeats}박, 유지 ${b.beats - moveBeats}박, ${chosen.pack}`}</Txt>
        </View>
        <Row gap={10}>
          {c.short ? (
            <Txt size={13} color="MUT">
              {c.short}
            </Txt>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 3 }}>
            {[1, 2, 3, 4].map((n) => (
              <View key={n} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[n <= chosen.difficulty ? 'ACC' : 'GRY'] }} />
            ))}
          </View>
        </Row>
      </Card>
      <BottomCTA
        primary={{ label: `${chosen.name}${ro(chosen.name)} 확정`, onPress: () => nav.press('pub') }}
        secondary={[
          { label: '영상에서 다시 읽기', onPress: () => nav.press('can') },
          { label: '무브 빼기', onPress: () => nav.press('t17') },
        ]}
      />
    </Screen>
  );
}
