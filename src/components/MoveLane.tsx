import { memo } from 'react';
import { Animated, View } from 'react-native';

import { DifficultyFill } from '@/components/Move';
import { Txt } from '@/components/Txt';
import { PoseFigure } from '@/figures/PoseFigure';
import { alpha, color, difficultyColor, radius, type Difficulty } from '@/theme/tokens';

const PPB = 68; // 1박의 너비
const HEAD = 76; // 지금 박을 가리키는 세로선 위치
const GAP = 4;
const HEIGHT = 128;

export type LaneBlock = { at: number; beats: number; move: string; name: string; difficulty: Difficulty };

const Tile = memo(function Tile({ b, left }: { b: LaneBlock; left: number }) {
  const fg = difficultyColor.dark[b.difficulty].fg;
  return (
    <View style={{ position: 'absolute', left, top: 16, width: b.beats * PPB - GAP, height: 108 }}>
      <DifficultyFill difficulty={b.difficulty} tone="dark" style={{ flex: 1, borderRadius: radius.r12, alignItems: 'center', justifyContent: 'flex-end', gap: 2, paddingBottom: 6, overflow: 'hidden' }}>
        <PoseFigure move={b.move} height={70} tone={fg} />
        <Txt size={13} lh={1.2} color={fg} numberOfLines={1}>
          {b.name}
        </Txt>
      </DifficultyFill>
    </View>
  );
});

/**
 * 플레이 화면 아래 무브 줄 (README "플레이"): 끊기지 않고 흘러가며, 지금 박의 위치를 세로선으로 보여 준다.
 * 무브 이름은 줄 위 패널에 지금과 다음 무브로 따로 보여 준다. 지나간 무브는 흐리게, 지금 무브는 테두리.
 */
export function MoveLane({ blocks, beat, total, idx }: { blocks: readonly LaneBlock[]; beat: Animated.Value; total: number; idx: number }) {
  const x = beat.interpolate({ inputRange: [0, total], outputRange: [HEAD, HEAD - total * PPB] });
  const reps = [-1, 0, 1];
  return (
    <View style={{ height: HEIGHT, borderRadius: radius.r14, backgroundColor: color.DK, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 1, transform: [{ translateX: x }] }}>
        {reps.map((rep) =>
          blocks.map((b, i) => {
            const left = (b.at + rep * total) * PPB + GAP / 2;
            const past = rep < 0 || (rep === 0 && i < idx);
            const now = rep === 0 && i === idx;
            return (
              <View key={`${rep}_${i}`} style={{ opacity: past ? 0.45 : 1 }}>
                <Tile b={b} left={left} />
                {now ? <View style={{ position: 'absolute', left, top: 16, width: b.beats * PPB - GAP, height: 108, borderRadius: radius.r12, borderWidth: 3, borderColor: color.RED }} /> : null}
              </View>
            );
          }),
        )}
        {Array.from({ length: total * 3 }, (_, n) => (
          <View key={`t${n}`} style={{ position: 'absolute', left: (n - total) * PPB - 0.5, top: 5, width: 1, height: 7, backgroundColor: alpha('WHITE', 0.3) }} />
        ))}
      </Animated.View>
      <View style={{ position: 'absolute', left: HEAD - 2, top: 0, bottom: 0, width: 4, zIndex: 7, backgroundColor: color.RED }} />
      <Txt size={13} lh={1.2} color="RED" style={{ position: 'absolute', left: HEAD + 7, top: 0, zIndex: 7 }}>
        여기서 넘어갑니다
      </Txt>
    </View>
  );
}
