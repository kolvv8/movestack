import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Row } from '@/components/Bits';
import { BpmRangeSlider } from '@/components/BpmRangeSlider';
import { BottomCTA } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { LevelToggle, type Level } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { SONGS, type Song } from '@/data/songs';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color, radius, shadow } from '@/theme/tokens';

/** 곡 카드의 레벨 칸: 열린 레벨은 INK, 준비 중은 점선 */
function LevelPips() {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <View
          key={n}
          style={{
            width: 20,
            height: 20,
            borderRadius: radius.r6,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: n <= 3 ? color.INK : 'transparent',
            borderWidth: n <= 3 ? 0 : 1,
            borderStyle: 'dashed',
            borderColor: color.DASH,
          }}
        >
          <Txt size={13} lh={1} color={n <= 3 ? 'WHITE' : 'MUT'}>
            {String(n)}
          </Txt>
        </View>
      ))}
    </View>
  );
}

function SongRow({ song, selected, onPress }: { song: Song; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        borderRadius: radius.r18,
        backgroundColor: color.CARD,
        borderWidth: selected ? 2 : 1,
        borderColor: color[selected ? 'ACC' : 'LINE'],
        padding: selected ? 11 : 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        boxShadow: shadow.card,
      }}
    >
      <View style={{ width: 68, height: 68, borderRadius: radius.r12, backgroundColor: color[selected ? 'INK' : 'GRY'], alignItems: 'center', justifyContent: 'center' }}>
        <Txt size={28} lh={1} color={selected ? 'WHITE' : 'INK'}>
          {String(song.bpm)}
        </Txt>
        <Txt size={13} color={selected ? 'WHITE' : 'INK'}>
          BPM
        </Txt>
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
        <Txt size={19}>{song.title}</Txt>
        <Txt size={13} color="MUT">{`${song.length}, 무브 ${song.kinds}종`}</Txt>
        <LevelPips />
      </View>
    </Pressable>
  );
}

/** 4-1 곡 고르기. 빠르기 범위와 레벨로 곡을 거른다. 차트 보기를 누르면 무브 차트로 */
export default function SongPick() {
  const nav = useScreen('song');
  const songId = useApp((s) => s.songId);
  const [bpm, setBpm] = useState<[number, number]>([90, 130]);
  const [levels, setLevels] = useState<Level[]>([1, 2]);
  const shown = SONGS.filter((s) => s.bpm >= bpm[0] && s.bpm <= bpm[1]).sort((a, b) => a.bpm - b.bpm);
  const toggle = (lv: Level) => {
    setLevels((v) => (v.includes(lv) ? v.filter((x) => x !== lv) : [...v, lv]));
    nav.press('t8');
  };
  return (
    <Screen>
      <TopBar title="곡 고르기" onBack={nav.back} />
      <Card padding={12} style={{ paddingHorizontal: 14, gap: 10 }}>
        <Row justify="space-between" align="baseline">
          <Txt size={15}>빠르기</Txt>
          <Txt size={15} color="ACC">{`${bpm[0]} ~ ${bpm[1]} BPM`}</Txt>
        </Row>
        <BpmRangeSlider value={bpm} onChange={setBpm} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', borderTopWidth: 1, borderTopColor: color.LINE, paddingTop: 10 }}>
          <Txt size={15}>레벨</Txt>
          <Txt size={13} color="MUT">
            Lv 4와 Lv 5는 준비 중
          </Txt>
        </View>
        <LevelToggle value={levels} onChange={toggle} />
      </Card>
      <Row justify="space-between">
        <Txt size={14} color="MUT">{`${SONGS.length}곡 가운데 ${shown.length}곡`}</Txt>
        <View style={{ height: 44, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: color.DASH, justifyContent: 'center' }}>
          <Txt size={14}>빠르기순</Txt>
        </View>
      </Row>
      {shown.map((s) => (
        <SongRow key={s.id} song={s} selected={s.id === songId} onPress={() => useApp.getState().set({ songId: s.id })} />
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => nav.press('import')}
        style={({ pressed }) => ({ height: 56, borderRadius: radius.r16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.INK, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: pressed ? 0.7 : 1 })}
      >
        <Txt size={16}>내 곡 가져오기</Txt>
        <Txt size={24} color="ACC">
          +
        </Txt>
      </Pressable>
      <BottomCTA primary={{ label: '차트 보기', onPress: () => nav.press('chart') }} />
    </Screen>
  );
}
