import { useState } from 'react';
import { View } from 'react-native';

import { createRoom } from '@/api/room';
import { BottomCTA } from '@/components/Buttons';
import { SongBanner } from '@/components/Card';
import { LevelToggle, Segmented, type Level } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { tr } from '@/i18n';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

const MODES = [
  { title: '점수 배틀', desc: '같은 무브 차트를 함께 추고 점수로 순위를 가립니다' },
  { title: '협동', desc: '네 명의 점수를 합쳐 별을 모읍니다' },
  { title: '스택 배틀', desc: '차례로 무브를 하나씩 쌓고 처음부터 따라 춥니다' },
];

/**
 * 3-1 배틀 만들기. 방 만들기를 누르면 서버에 방을 만들고 로비로 (서버에 닿지 못하면 예시 로비).
 * 스택 배틀을 고르면 스택 배틀로. 5-1은 점수 배틀만 실제로 열린다
 */
export default function MakeBattle() {
  const nav = useScreen('bmk');
  const [mode, setMode] = useState(0);
  const [size, setSize] = useState(2);
  const [level, setLevel] = useState<Level>(2);
  const pick = (i: number) => (i === 2 ? nav.press('bsk') : setMode(i));
  return (
    <Screen>
      <TopBar title="배틀 만들기" onBack={nav.back} />
      <SongBanner bpm={118} title="예시 곡 A" sub="약 1분, Tushar 스타일 팩" />
      <Txt size={13} color="MUT">
        방식
      </Txt>
      {MODES.map((m, i) => {
        const on = i === mode;
        return (
          <Tap
            key={m.title}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={tr(m.title)}
            onPress={() => pick(i)}
            style={{ minHeight: 70, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: on ? 2 : 1, borderColor: color[on ? 'ACC' : 'LINE'], paddingVertical: on ? 9 : 10, paddingHorizontal: on ? 13 : 14, flexDirection: 'row', alignItems: 'center', gap: 12, boxShadow: on ? shadow.card : undefined }}
          >
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 7 : 2, borderColor: color[on ? 'ACC' : 'DASH'] }} />
            <View style={{ flex: 1, gap: 3 }}>
              <Txt size={18}>{m.title}</Txt>
              <Txt size={13} lh={1.4} color="MUT">
                {m.desc}
              </Txt>
            </View>
          </Tap>
        );
      })}
      <Txt size={13} color="MUT">
        인원과 레벨
      </Txt>
      <Segmented options={['2명', '3명', '4명']} value={size} onChange={setSize} />
      <LevelToggle variant="segment" value={[level]} onChange={setLevel} />
      <Txt size={13} lh={1.5} color="MUT">
        레벨은 방 전체가 같습니다. Lv 4와 Lv 5는 준비 중입니다
      </Txt>
      <BottomCTA
        primary={{
          label: '방 만들기',
          onPress: () => void createRoom({ songId: 'a', level: Math.min(3, level), maxPlayers: size + 2 }).then(() => nav.press('blb')),
        }}
      />
    </Screen>
  );
}
