import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Segmented } from '@/components/Controls';
import { DifficultyFill } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks, type LevelKey } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius, shadow } from '@/theme/tokens';

const ORDINAL = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '여섯 번째', '일곱 번째', '여덟 번째', '아홉 번째', '열 번째'];

/** 5-3 구간 연습. 구간의 무브를 고르고 느린 빠르기로 반복한 뒤 다시 플레이로 */
export default function SectionPractice() {
  const nav = useScreen('prac');
  const level = useApp((s) => s.level);
  const section = useApp((s) => s.focusSection) ?? '후렴';
  const focus = useApp((s) => s.focusMove);
  const blocks = levelBlocks(`Lv ${level}` as LevelKey).filter((b) => b.section === section);
  const first = focus ? blocks.findIndex((b) => b.move === focus) : -1;
  const hardest = blocks.reduce((best, b, i) => (b.difficulty > (blocks[best]?.difficulty ?? 0) ? i : best), 0);
  const [sel, setSel] = useState(first >= 0 ? first : hardest);
  const [speed, setSpeed] = useState(0);
  const b = blocks[sel] ?? blocks[0]!;
  const prev = sel > 0 ? blocks[sel - 1] : undefined;
  return (
    <Screen>
      <TopBar title="구간 연습" onBack={nav.back} right={section} />
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {blocks.map((x, i) => (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={x.name} accessibilityState={{ selected: i === sel }} onPress={() => setSel(i)} style={{ flex: x.beats, minWidth: 0, borderRadius: radius.r10, boxShadow: i === sel ? shadow.ring : undefined }}>
            <DifficultyFill difficulty={x.difficulty} style={{ height: 60, borderRadius: radius.r10, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <PoseFigure move={x.move} height={x.beats === 1 ? 26 : 46} tone={x.difficulty === 1 ? 'INK' : 'WHITE'} />
            </DifficultyFill>
          </Pressable>
        ))}
      </View>
      <Row justify="space-between">
        <View style={{ gap: 3 }}>
          <Txt size={26}>{b.name}</Txt>
          <Txt size={13} color="MUT">{`${b.beats}박, ${section} ${ORDINAL[sel] ?? `${sel + 1}번째`} 무브`}</Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[n <= b.difficulty ? 'ACC' : 'GRY'] }} />
          ))}
        </View>
      </Row>
      <VideoPlaceholder style={{ height: 250, borderRadius: radius.r20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 20 }}>
        <View style={{ position: 'absolute', left: 12, top: 12, zIndex: 5 }}>
          <Badge label="앞 무브의 끝 자세" bg="CARD" fg="INK" />
        </View>
        <View style={{ position: 'absolute', right: 12, top: 12, zIndex: 5 }}>
          <Badge label="이 무브의 끝 자세" />
        </View>
        {prev ? <PoseFigure move={prev.move} height={190} tone="MUT" /> : <PoseFigure move="vfront" height={190} tone="MUT" />}
        <PoseFigure move={b.move} height={190} tone="INK" />
      </VideoPlaceholder>
      <Txt size={13} color="MUT">
        빠르기
      </Txt>
      <Segmented options={['70%', '85%', '원래 빠르기']} value={speed} onChange={setSpeed} />
      <View style={{ borderRadius: radius.r16, backgroundColor: color.SOFT, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Badge label="무브 팁" />
        <Txt size={14} lh={1.35} style={{ flex: 1 }}>
          앞 무브의 끝 자세에서 무게를 어디에 두는지 먼저 확인하세요
        </Txt>
      </View>
      <BottomCTA
        primary={{ label: '이 무브 4번 반복', onPress: () => nav.press('start') }}
        secondary={[
          { label: '앞뒤 무브와 이어서', onPress: () => nav.press('start') },
          { label: '구간 전체', onPress: () => nav.press('start') },
        ]}
      />
    </Screen>
  );
}
