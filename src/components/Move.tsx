import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { Stripes } from '@/components/Stripes';
import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { color, difficultyColor, difficultyName, radius, shadow, type Difficulty } from '@/theme/tokens';

type Tone = 'light' | 'dark';

/** 난이도 색 바탕. 파워 무브(4)는 8px 사선 줄무늬 */
export function DifficultyFill({ difficulty, tone = 'light', style, children }: { difficulty: Difficulty; tone?: Tone; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const c = difficultyColor[tone][difficulty];
  if (c.stripe) {
    return (
      <Stripes a={c.bg} b={c.stripe} band={8} style={style}>
        {children}
      </Stripes>
    );
  }
  return <View style={[{ backgroundColor: color[c.bg] }, style]}>{children}</View>;
}

/**
 * 무브 칸: 난이도 색 바탕, 모서리 10~12, 끝 자세 그림을 아래에 붙인다.
 * 너비는 박 수에 비례하므로 flex에 박 수를 준다. 그림(figure)은 3단계에서 자세 그림으로 채운다.
 */
export function MoveTile({
  difficulty,
  beats = 1,
  name,
  figure,
  tone = 'light',
  height = 84,
  onPress,
  selected,
}: {
  difficulty: Difficulty;
  beats?: number;
  name?: string;
  figure?: ReactNode;
  tone?: Tone;
  height?: number;
  onPress?: () => void;
  selected?: boolean;
}) {
  const tr = useTr();
  const fg = difficultyColor[tone][difficulty].fg;
  const body = (
    <DifficultyFill
      difficulty={difficulty}
      tone={tone}
      style={{ flex: 1, borderRadius: height < 60 ? radius.r10 : radius.r12, padding: 6, justifyContent: 'space-between', alignItems: 'center' }}
    >
      {name ? (
        <Txt size={13} lh={1.2} color={fg} numberOfLines={1} style={{ alignSelf: 'flex-start' }}>
          {name}
        </Txt>
      ) : (
        <View />
      )}
      {figure ?? null}
    </DifficultyFill>
  );
  const box: ViewStyle = {
    flex: beats,
    minWidth: 0,
    height,
    borderRadius: radius.r12,
    boxShadow: selected ? shadow.ring : undefined,
  };
  if (!onPress) return <View style={box}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name && tr(name)} onPress={onPress} style={({ pressed }) => [box, { opacity: pressed ? 0.8 : 1 }]}>
      {body}
    </Pressable>
  );
}

/** 난이도 범례: 쉬움, 보통, 어려움, 파워와 오른쪽 끝 "후렴 2배" */
export function DifficultyLegend({ chorusNote = '후렴 2배' }: { chorusNote?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
      {([1, 2, 3, 4] as const).map((d) => (
        <View key={d} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <DifficultyFill difficulty={d} style={{ width: 14, height: 14, borderRadius: radius.r4 }} />
          <Txt size={13} color="MUT">
            {difficultyName[d]}
          </Txt>
        </View>
      ))}
      {chorusNote ? (
        <Txt size={13} color="ACC" style={{ marginLeft: 'auto' }}>
          {chorusNote}
        </Txt>
      ) : null}
    </View>
  );
}

export type ChartSection = { name: string; blocks: { beats: number; difficulty: Difficulty }[] };

/** 무브 차트 줄: 구간마다 한 줄(이름 64px + 박 수에 비례한 막대, 높이 26, 모서리 6, 간격 2) */
export function ChartStrip({ sections }: { sections: readonly ChartSection[] }) {
  return (
    <View style={{ gap: 8 }}>
      {sections.map((s) => (
        <View key={s.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt size={13} color={s.name === '후렴' ? 'ACC' : 'MUT'} style={{ width: 64 }}>
            {s.name}
          </Txt>
          <View style={{ flex: 1, flexDirection: 'row', gap: 2 }}>
            {s.blocks.map((b, i) => (
              <DifficultyFill key={i} difficulty={b.difficulty} style={{ flex: b.beats, height: 26, borderRadius: radius.r6 }} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

/** 무브 차트 한 줄 막대 (홈의 오늘의 곡 카드): 높이 12, 모서리 6, 간격 2, 너비는 박 수에 비례 */
export function ChartLine({ blocks, tone = 'dark', height = 12 }: { blocks: readonly { beats: number; difficulty: Difficulty }[]; tone?: Tone; height?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {blocks.map((b, i) => (
        <DifficultyFill key={i} difficulty={b.difficulty} tone={tone} style={{ flex: b.beats, height, borderRadius: height / 2 }} />
      ))}
    </View>
  );
}
