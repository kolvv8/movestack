import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';

import { PlayStage } from '@/components/PlayStage';
import { DEMO_ROOM } from '@/config';
import { songBlocks, songById } from '@/data/songs';
import { songTimeline } from '@/engine/timeline';
import { finishPlay } from '@/nav/actions';
import { useScreen } from '@/nav/useScreen';
import { app } from '@/state/app';

/** 3-3 배틀 플레이. 방의 곡(예시 곡 A Lv 2)을 함께 춘다. 곡이 끝나면 배틀 결과로 (게스트면 게스트 결과) */
export default function BattlePlay() {
  const nav = useScreen('bpl');
  const song = songById('a');
  const [timeline] = useState(() => songTimeline(songBlocks('a', 2)));
  const [endBeat] = useState(() => (app().quick ? 16 : undefined));
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <PlayStage
        battle
        timeline={timeline}
        bpm={song.bpm}
        source={song.audio}
        endBeat={endBeat}
        onEnd={() => finishPlay('bpl')}
        onBack={nav.back}
        pills={[`방 ${DEMO_ROOM}`, 'Lv 2', `${song.bpm} BPM`]}
      />
    </View>
  );
}
