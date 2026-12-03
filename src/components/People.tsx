import { View } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useTr } from '@/i18n';
import { color, radius, shadow, type ColorName, type FontSize } from '@/theme/tokens';

const AVATAR_TEXT: Record<number, FontSize> = { 32: 14, 34: 14, 36: 15, 40: 17, 44: 18, 52: 22, 56: 24 };
const DARK_TEXT_ON: ColorName[] = ['AV3', 'GRY', 'WHITE', 'ACL'];

/** 글자 동그라미 아바타 */
export function Avatar({ letter, size = 36, tone = 'GRY', fg }: { letter: string; size?: 32 | 34 | 36 | 40 | 44 | 52 | 56; tone?: ColorName; fg?: ColorName }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color[tone], alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={AVATAR_TEXT[size] ?? 15} lh={1} color={fg ?? (DARK_TEXT_ON.includes(tone) ? 'INK' : 'WHITE')}>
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
  const t = useTr();
  const top3 = row.rank <= 3;
  // 영어판 아바타 글자는 바꾼 이름의 첫 글자 ("나은"의 "나"가 내 아바타 "Me"가 되지 않게). 내 줄은 그대로
  const name = t(row.name);
  const letter = row.me || /[가-힣]/.test(name) || name === row.name ? row.letter : name.charAt(0);
  const up = row.change.startsWith('+') || row.change === '새로';
  return (
    <Tap fx="fade"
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
      <Avatar letter={letter} size={32} tone={row.me ? 'ACC' : 'GRY'} />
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
    </Tap>
  );
}

/**
 * 할 일 카드: 아바타 36, 제목 16과 보조 글 13, 오른쪽 작은 버튼. 알림, 크리에이터 홈의 오늘 할 일 같은 목록
 */
export function ActionCard({
  letter,
  tone = 'GRY',
  letterColor,
  title,
  sub,
  action,
  onPress,
  fill = true,
}: {
  letter: string;
  tone?: ColorName;
  letterColor?: ColorName;
  title: string;
  sub?: string;
  action: string;
  onPress?: () => void;
  /** 버튼을 INK로 채울지(주요 행동), 테두리만 둘지 */
  fill?: boolean;
}) {
  return (
    <View
      style={{
        minHeight: 62,
        borderRadius: radius.r16,
        backgroundColor: color.CARD,
        borderWidth: 1,
        borderColor: color.LINE,
        boxShadow: shadow.card,
        paddingVertical: 8,
        paddingRight: 8,
        paddingLeft: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Avatar letter={letter} tone={tone} fg={letterColor} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt size={16} lh={1.3}>
          {title}
        </Txt>
        {sub ? (
          <Txt size={13} color="MUT">
            {sub}
          </Txt>
        ) : null}
      </View>
      <SmallButton label={action} variant={fill ? 'fill' : 'outline'} onPress={onPress} />
    </View>
  );
}

/** 인증 표시 (18px ACC 원 안의 체크) */
export function Verified() {
  const tr = useTr();
  return (
    <View accessibilityLabel={tr('인증됨')} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: color.ACC, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 5, height: 9, borderRightWidth: 2, borderBottomWidth: 2, borderColor: color.WHITE, transform: [{ rotate: '45deg' }], marginTop: -2 }} />
    </View>
  );
}

/** 확인해 줄 크리에이터 고르기 (새 챌린지 만들기, 확인 요청) */
export function CreatorPick() {
  return (
    <View style={{ borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingLeft: 14, paddingRight: 10 }}>
      <View accessibilityRole="radio" accessibilityState={{ checked: true }} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 7, borderColor: color.ACC }} />
        <Avatar letter="T" tone="INK" size={40} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Txt size={16}>Tushar</Txt>
            <Verified />
          </View>
          <Txt size={13} color="MUT">
            인증된 크리에이터, 팔로우 중
          </Txt>
        </View>
      </View>
    </View>
  );
}
