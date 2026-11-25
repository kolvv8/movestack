import { Pressable, ScrollView, View } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Avatar, RankRow } from '@/components/People';
import { Txt } from '@/components/Txt';
import type { Board, RankRowSample } from '@/data/rankings';
import { color, radius } from '@/theme/tokens';

/**
 * 순위 목록 카드. 10명이 넘으면 화면 남은 높이를 채우고 카드 안에서만 스크롤한다 (프로토타입: total > 10이면 flex 1).
 * 적으면 줄 수만큼의 높이다. 어느 쪽이든 자리가 모자라면 줄어들어 스크롤한다
 */
export function RankList({ rows, footer, onRow, fill = true }: { rows: RankRowSample[]; footer?: React.ReactNode; onRow: () => void; fill?: boolean }) {
  return (
    <Card padding={0} style={{ flexGrow: fill ? 1 : 0, flexShrink: 1, minHeight: 0, overflow: 'hidden' }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {rows.map((x, i) => (
          <RankRow key={x.r} first={i === 0} row={{ rank: x.r, letter: x.ch, name: x.name, sub: x.sub, value: x.val, change: x.chg, me: x.me }} onPress={onRow} />
        ))}
        {footer}
      </ScrollView>
    </Card>
  );
}

/** 내 순위 카드: INK 바탕, 순위(ACL), 앞 사람과의 차이, 다음 행동 */
export function MyRankCard({ b, onPress }: { b: Board; onPress: (to: string) => void }) {
  return (
    <View style={{ borderRadius: radius.r16, backgroundColor: color.INK, paddingVertical: 8, paddingRight: 8, paddingLeft: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Txt size={22} color="ACL">
        {b.me.rank}
      </Txt>
      <Txt size={14} lh={1.35} color="WHITE" style={{ flex: 1, minWidth: 0 }}>
        {b.me.text}
      </Txt>
      <SmallButton label={b.cta.label} variant="accent" onPress={() => onPress(b.cta.to)} />
    </View>
  );
}

/** 챌린지 머리 카드: 누르면 고르기 창 */
export function ChallengeCard({ b, onPress }: { b: Board; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Card r={16} padding={0} style={{ height: 60, paddingLeft: 10, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar letter={b.letter ?? 'T'} tone={b.tone ?? 'INK'} size={36} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={16} numberOfLines={1}>
            {b.title}
          </Txt>
          <Txt size={13} color="MUT" numberOfLines={1}>
            {b.sub ?? ''}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt size={14} color="ACC">
            바꾸기
          </Txt>
          <View style={{ width: 8, height: 8, borderRightWidth: 2, borderBottomWidth: 2, borderColor: color.ACC, transform: [{ rotate: '45deg' }], marginTop: -4 }} />
        </View>
      </Card>
    </Pressable>
  );
}

/** 짧은 순위 목록 (챌린지 페이지, 챌린지 결승): 줄 높이 46, 순위 18, 아바타 30 */
export function MiniRanks({ rows }: { rows: { r: number; ch: string; name: string; right: string }[] }) {
  return (
    <Card padding={0} style={{ paddingHorizontal: 14 }}>
      {rows.map((x, i) => (
        <View key={x.name} style={{ height: 46, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
          <Txt size={18} color={i === 0 ? 'ACC' : 'MUT'} style={{ width: 16 }}>
            {String(x.r)}
          </Txt>
          <Avatar letter={x.ch} size={32} />
          <Txt size={15} style={{ flex: 1 }}>
            {x.name}
          </Txt>
          <Txt size={15}>{x.right}</Txt>
        </View>
      ))}
    </Card>
  );
}
