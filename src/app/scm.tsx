import { useState } from 'react';
import { Platform, TextInput, View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Chip } from '@/components/Controls';
import { DifficultyFill } from '@/components/Move';
import { Screen } from '@/components/Screen';
import { VideoBox } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { levelBlocks } from '@/data/design';
import { GRADE_NAME } from '@shared/score';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, font, radius, shadow } from '@/theme/tokens';
import { tr } from '@/i18n';

const CHORUS = levelBlocks('Lv 2').filter((b) => b.section === '후렴');
const SUGGEST = ['시선 처리가 좋아요', '착지가 안정적이에요', '팔을 더 크게'];

/** 8-2 코멘트 남기기. 보낸 코멘트는 팬의 클립 보기에 표시된다 */
export default function LeaveComment() {
  const nav = useScreen('scm');
  const [sel, setSel] = useState(Math.max(0, CHORUS.findIndex((b) => b.move === 'jturn')));
  // 예시 코멘트는 지금 언어로 채운다
  const [text, setText] = useState(() => tr('시선을 끝까지 가져간 게 좋아요'));
  const b = CHORUS[sel] ?? CHORUS[0]!;
  return (
    <Screen>
      <TopBar title="코멘트 남기기" onBack={nav.back} right="하린" />
      <VideoBox height={200} left={<Badge label="하린의 클립" bg="CHIP" />} />
      <Txt size={13} color="MUT">
        코멘트를 달 무브를 고르세요
      </Txt>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {CHORUS.map((x, i) => (
          <Tap key={i} accessibilityRole="button" accessibilityLabel={tr(x.name)} onPress={() => setSel(i)} style={{ flex: x.beats, minWidth: 0, borderRadius: radius.r8, boxShadow: i === sel ? shadow.ring : undefined }}>
            <DifficultyFill difficulty={x.difficulty} style={{ height: 58, borderRadius: radius.r8, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <PoseFigure move={x.move} height={x.beats === 1 ? 26 : 46} tone={x.difficulty === 1 ? 'INK' : 'WHITE'} />
            </DifficultyFill>
          </Tap>
        ))}
      </View>
      <Row justify="space-between">
        <Txt size={22}>{b.name}</Txt>
        <Txt size={13} color="MUT">{`후렴, 하린의 판정은 ${GRADE_NAME.a}`}</Txt>
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SUGGEST.map((s) => (
          <Chip key={s} label={s} selected={text === s} onPress={() => setText(s)} />
        ))}
      </View>
      <View style={{ minHeight: 56, borderRadius: radius.r14, backgroundColor: color.CARD, borderWidth: 2, borderColor: color.ACC, paddingVertical: 10, paddingHorizontal: 14, justifyContent: 'center' }}>
        <TextInput
          accessibilityLabel={tr('코멘트')}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={80}
          style={[{ fontFamily: font.family, fontSize: 16, lineHeight: 22, color: color.INK, padding: 0 }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
      </View>
      <BottomCTA primary={{ label: '코멘트 보내기', disabled: !text.trim(), onPress: () => nav.press('smg') }} note="하린의 클립과 알림에 표시됩니다" />
    </Screen>
  );
}
