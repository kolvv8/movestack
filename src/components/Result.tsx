import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Card, DarkCard } from '@/components/Card';
import { STILL, useCountUp } from '@/components/motion';
import { DifficultyFill } from '@/components/Move';
import { StarRow } from '@/components/Score';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { GRADE_NAME, SECTIONS, type Grade, type ScoreResult } from '@shared/score';
import { PoseFigure } from '@/figures/PoseFigure';
import { useTr } from '@/i18n';
import { color, radius, type Difficulty } from '@/theme/tokens';

/** 점수 카드: 곡 이름, 큰 점수, 별, 최고 콤보와 판정 수. 점수는 0에서 올라가고 별은 하나씩 켜진다 */
export function ScoreCard({ title, score, stars, stats }: { title: string; score: number; stars: number; stats: [string, string][] }) {
  const shown = useCountUp(score);
  return (
    <DarkCard r={22} padding={16} style={{ paddingHorizontal: 18, gap: 10 }}>
      <Txt size={13} color="DMU">
        {title}
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <Txt size={52} lh={1} color="WHITE" accessibilityLabel={score.toLocaleString('en-US')}>
          {shown.toLocaleString('en-US')}
        </Txt>
        <View style={{ paddingHorizontal: 2, paddingBottom: 8 }}>
          <StarRow count={stars} size={18} animate={700} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, borderTopWidth: 1, borderTopColor: color.DLINE, paddingTop: 10 }}>
        {stats.map(([k, v]) => (
          <Txt key={k} size={13} color="DMU">
            <Txt size={13} color="DMU">
              {k}
            </Txt>{' '}
            <Txt size={13} color="WHITE">
              {v}
            </Txt>
          </Txt>
        ))}
      </View>
    </DarkCard>
  );
}

/** 막대 채움: 0에서 pct%까지 자란다 */
function BarFill({ pct, tone }: { pct: number; tone: 'INK' | 'ACC' }) {
  const w = useSharedValue(STILL ? pct : 0);
  useEffect(() => {
    w.set(withDelay(300, withTiming(pct, { duration: 700, easing: Easing.out(Easing.cubic) })));
  }, [pct, w]);
  const style = useAnimatedStyle(() => ({ width: `${w.get()}%` }));
  return <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: color[tone] }, style]} />;
}

/** 구간별 정확한 무브 막대 */
export function SectionBars({ sections }: { sections: ScoreResult['sections'] }) {
  return (
    <Card padding={8} style={{ paddingHorizontal: 14 }}>
      <View style={{ height: 26, justifyContent: 'center' }}>
        <Txt size={13} color="MUT">
          구간별 정확한 무브
        </Txt>
      </View>
      {SECTIONS.map((s) => {
        const [ok, n] = sections[s];
        const full = n > 0 && ok === n;
        return (
          <View key={s} style={{ height: 30, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Txt size={14} color={s === '후렴' ? 'ACC' : 'INK'} style={{ width: 64 }}>
              {s}
            </Txt>
            <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: color.SEG, overflow: 'hidden' }}>
              <BarFill pct={n ? Math.round((ok / n) * 100) : 0} tone={full ? 'INK' : 'ACC'} />
            </View>
            <Txt size={14} align="right" style={{ width: 44 }}>{`${ok}/${n}`}</Txt>
          </View>
        );
      })}
    </Card>
  );
}

/** 다시 볼 무브 카드 */
export function ReviewCard({ move, name, difficulty, grade, section, onPress }: { move: string; name: string; difficulty: Difficulty; grade: Grade; section: string; onPress?: () => void }) {
  const tr = useTr();
  return (
    <Tap accessibilityRole="button" accessibilityLabel={tr(name)} onPress={onPress} style={({ pressed }) => ({ flex: 1, minWidth: 0, opacity: pressed ? 0.85 : 1 })}>
      <Card r={16} padding={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {grade === 'u' ? (
          <View style={{ width: 56, height: 64, borderRadius: radius.r10, backgroundColor: color.GRY, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <PoseFigure move={move} height={58} tone="MUT" />
          </View>
        ) : (
          <DifficultyFill difficulty={difficulty} style={{ width: 56, height: 64, borderRadius: radius.r10, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <PoseFigure move={move} height={58} tone={difficulty === 1 ? 'INK' : 'WHITE'} />
          </DifficultyFill>
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={15} numberOfLines={1}>
            {name}
          </Txt>
          <Txt size={13} color="MUT">{`${GRADE_NAME[grade]}, ${section}`}</Txt>
        </View>
      </Card>
    </Tap>
  );
}
