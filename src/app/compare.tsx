import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { JudgeBadge, type Grade as BadgeGrade } from '@/components/Score';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks, moveByKey, type DemoGrade, type LevelKey } from '@/data/design';
import { nextMoveIn } from '@/data/songs';
import { cue } from '@/engine/cue';
import { GRADE_NAME } from '@shared/score';
import { PoseFigure } from '@/figures/PoseFigure';
import { poseOf } from '@/figures/pose';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius } from '@/theme/tokens';

const BADGE: Record<DemoGrade, BadgeGrade> = { a: 'perfect', b: 'good', c: 'off', d: 'miss' };
const AMOUNT: Record<DemoGrade, number> = { a: 1, b: 0.8, c: 0.55, d: 0.15 };

type PartRow = { part: string; text: string; grade: DemoGrade };

/** 갈린 곳. 점프 턴은 예시 데이터, 나머지 무브는 큐와 판정으로 만든다 (4단계에서 카메라 판정 결과로 바꾼다) */
function rowsFor(key: string, grade: DemoGrade): PartRow[] {
  if (key === 'jturn')
    return [
      { part: '회전', text: '한 바퀴를 다 돌지 못했어요', grade: 'd' },
      { part: '점프', text: '발이 거의 뜨지 않았어요', grade: 'c' },
      { part: '팔', text: '끝 자세에서 팔이 덜 올라갔어요', grade: 'b' },
      { part: '타이밍', text: '시작은 박에 맞았어요', grade: 'a' },
    ];
  const c = cue(poseOf(moveByKey[key]!));
  const rows: PartRow[] = [];
  if (c.icons.includes('turnR') || c.icons.includes('turnL')) rows.push({ part: '회전', text: grade === 'a' ? '끝까지 돌았어요' : '회전이 모자랐어요', grade });
  if (c.icons.includes('up')) rows.push({ part: '점프', text: grade === 'a' ? '충분히 떴어요' : '발이 덜 떴어요', grade });
  rows.push({ part: '팔', text: grade === 'a' ? '끝 자세가 가이드와 같아요' : grade === 'b' ? '끝 자세에서 팔이 덜 올라갔어요' : '끝 자세가 가이드와 많이 달라요', grade });
  rows.push({ part: '타이밍', text: '시작은 박에 맞았어요', grade: 'a' });
  return rows;
}

const TIPS: Record<string, string> = { jturn: '뛰기 전에 정면의 한 점을 정하고, 돌면서 다시 찾으세요' };

/** 5-2 무브 비교. 가이드와 내 끝 자세를 나란히 놓고 갈린 곳을 보여 준다 */
export default function MoveCompare() {
  const nav = useScreen('compare');
  const key = useApp((s) => s.focusMove) ?? 'jturn';
  const level = useApp((s) => s.level);
  const m = moveByKey[key] ?? moveByKey.jturn!;
  const block = levelBlocks(`Lv ${level}` as LevelKey).find((b) => b.move === m.key) ?? levelBlocks('Lv 2').find((b) => b.move === m.key);
  const grade: DemoGrade = block?.demoGrade ?? 'd';
  const rows = rowsFor(m.key, grade);
  const tip = TIPS[m.key];
  return (
    <Screen>
      <TopBar title="무브 비교" onBack={nav.back} right={block?.section ?? '후렴'} />
      <Row justify="space-between">
        <Row gap={10} align="baseline">
          <Txt size={28}>{m.name}</Txt>
          <Badge label={GRADE_NAME[grade]} />
        </Row>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[n <= m.difficulty ? 'ACC' : 'GRY'] }} />
          ))}
        </View>
      </Row>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <VideoPlaceholder tone="dark" style={{ flex: 1, height: 230, borderRadius: radius.r16, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ position: 'absolute', left: 8, top: 8, zIndex: 5 }}>
            <Badge label="가이드" />
          </View>
          <PoseFigure move={m.key} height={176} tone="WHITE" />
        </VideoPlaceholder>
        <VideoPlaceholder style={{ flex: 1, height: 230, borderRadius: radius.r16, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ position: 'absolute', left: 8, top: 8, zIndex: 5 }}>
            <Badge label="나" bg="CARD" fg="INK" />
          </View>
          <PoseFigure move={m.key} amount={AMOUNT[grade]} height={176} tone="INK" />
        </VideoPlaceholder>
      </View>
      <Card padding={2} style={{ paddingHorizontal: 14 }}>
        {rows.map((r, i) => (
          <View key={r.part} style={{ minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
            <Txt size={14} color="MUT" style={{ width: 56 }}>
              {r.part}
            </Txt>
            <Txt size={15} lh={1.35} style={{ flex: 1 }}>
              {r.text}
            </Txt>
            <JudgeBadge grade={BADGE[r.grade]} />
          </View>
        ))}
      </Card>
      {tip ? (
        <View style={{ borderRadius: radius.r16, backgroundColor: color.SOFT, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Badge label="무브 팁" />
          <Txt size={14} lh={1.35} style={{ flex: 1 }}>
            {tip}
          </Txt>
        </View>
      ) : null}
      <BottomCTA
        primary={{ label: '이 무브 느리게 연습', onPress: () => (useApp.getState().set({ focusMove: m.key, focusSection: block?.section ?? null }), nav.press('prac')) }}
        secondary={[
          { label: '다음 무브', onPress: () => useApp.getState().set({ focusMove: nextMoveIn(useApp.getState().songId, level, m.key) }) },
          { label: '무브 배우기', onPress: () => nav.press('learn') },
        ]}
      />
    </Screen>
  );
}
