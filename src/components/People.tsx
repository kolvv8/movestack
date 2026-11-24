import { Pressable, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { color, type ColorName, type FontSize } from '@/theme/tokens';

const AVATAR_TEXT: Record<number, FontSize> = { 32: 14, 36: 15, 40: 17, 44: 18, 52: 22 };
const DARK_TEXT_ON: ColorName[] = ['AV3', 'GRY', 'WHITE', 'ACL'];

/** 글자 동그라미 아바타 */
export function Avatar({ letter, size = 36, tone = 'GRY' }: { letter: string; size?: 32 | 36 | 40 | 44 | 52; tone?: ColorName }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color[tone], alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={AVATAR_TEXT[size] ?? 15} lh={1} color={DARK_TEXT_ON.includes(tone) ? 'INK' : 'WHITE'}>
        {letter}
      </Txt>
    </View>
  );
}

export type RankRowData = {
  rank: number;
  letter: string;
  name: string;
  sub: string;
  value: string;
  /** 지난번 대비: "+3", "-2", "새로", "" */
  change: string;
  me?: boolean;
};

/**
 * 순위 줄: 높이 48, 순위(1~3위 20px ACC), 아바타 32, 이름과 보조 글, 점수와 변화.
 * 내 줄은 SOFT 바탕과 ACC 아바타로 강조하고 누를 수 없다. 이름을 누르면 프로필로 간다.
 */
export function RankRow({ row, first, onPress }: { row: RankRowData; first?: boolean; onPress?: () => void }) {
  const top3 = row.rank <= 3;
  const up = row.change.startsWith('+') || row.change === '새로';
  return (
    <Pressable
      accessibilityRole={row.me ? undefined : 'button'}
      disabled={row.me || !onPress}
      onPress={onPress}
      style={{
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 14,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: color.LINE,
        backgroundColor: row.me ? color.SOFT : 'transparent',
      }}
    >
      <Txt size={top3 ? 20 : 16} lh={1} color={top3 ? 'ACC' : 'MUT'} align="center" style={{ width: 28 }}>
        {row.rank}
      </Txt>
      <Avatar letter={row.letter} size={32} tone={row.me ? 'ACC' : 'GRY'} />
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <Txt size={15} lh={1.2} numberOfLines={1}>
          {row.name}
        </Txt>
        <Txt size={13} lh={1.2} color="MUT" numberOfLines={1}>
          {row.sub}
        </Txt>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 1 }}>
        <Txt size={16} lh={1.2}>
          {row.value}
        </Txt>
        {row.change ? (
          <Txt size={13} lh={1.2} color={up ? 'ACC' : 'MUT'}>
            {row.change}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}
