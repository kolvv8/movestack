import { View } from 'react-native';

import { DOYUN, HARIN, JIWOO, ME, type Player } from '@/components/Battle';
import { DifficultyFill } from '@/components/Move';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useTr } from '@/i18n';
import { color, difficultyColor, radius, shadow } from '@/theme/tokens';

/** 지금까지 쌓인 무브 (예시) */
export const STACK = ['toprock', 'jab', 'tback', 'hikick', 'spin'];

/** 스택 배틀 참가자: 남은 기회 둘 (정확하지 않은 무브가 두 번 나오면 탈락) */
export const STACKERS: { p: Player; lives: number; out?: boolean; me?: boolean }[] = [
  { p: ME, lives: 2, me: true },
  { p: JIWOO, lives: 1 },
  { p: HARIN, lives: 2 },
  { p: DOYUN, lives: 0, out: true },
];

/** 무브 칸 하나 (난이도 색, 끝 자세) */
export function StackTile({ move, height, figure, tone = 'dark', radiusSize = 10, ring, dim }: { move: string; height: number; figure: number; tone?: 'light' | 'dark'; radiusSize?: 8 | 10 | 12; ring?: boolean; dim?: boolean }) {
  const d = moveByKey[move]?.difficulty ?? 1;
  return (
    <View style={{ flex: 1, minWidth: 0, opacity: dim ? 0.35 : 1, borderRadius: radiusSize, boxShadow: ring ? (tone === 'dark' ? `0 0 0 2px ${color.INK}, 0 0 0 4px ${color.ACL}` : shadow.ring) : undefined }}>
      <DifficultyFill difficulty={d} tone={tone} style={{ height, borderRadius: radiusSize, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
        <PoseFigure move={move} height={figure} tone={difficultyColor[tone][d].fg} />
      </DifficultyFill>
    </View>
  );
}

/** 참가자 줄: 이름과 남은 기회 점. 탈락한 사람은 점선 칸 */
export function StackPlayers() {
  const tr = useTr();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {STACKERS.map(({ p, lives, out, me }) => (
        <View
          key={p.name}
          style={{
            flex: 1,
            minWidth: 0,
            height: 64,
            borderRadius: radius.r14,
            backgroundColor: out ? 'transparent' : color.CARD,
            borderWidth: me ? 2 : 1,
            borderStyle: out ? 'dashed' : 'solid',
            borderColor: color[me ? 'ACC' : out ? 'DASH' : 'LINE'],
            boxShadow: out ? undefined : shadow.card,
            paddingHorizontal: 8,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color[p.tone] }} />
            <Txt size={13} color={out ? 'MUT' : 'INK'}>
              {p.name}
            </Txt>
          </View>
          {out ? (
            <Txt size={13} color="MUT">
              탈락
            </Txt>
          ) : (
            <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={tr(`남은 기회 ${lives}`)}>
              {[0, 1].map((i) => (
                <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: i < lives ? color.ACC : 'transparent', borderWidth: i < lives ? 0 : 1.5, borderColor: color.DASH }} />
              ))}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}
