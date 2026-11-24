import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { PlayStage } from '@/components/PlayStage';
import { DEMO_ROOM } from '@/config';
import { useScreen } from '@/nav/useScreen';

/** 3-3 배틀 플레이. 곡이 끝나면 배틀 결과로 (게스트면 게스트 결과) */
export default function BattlePlay() {
  const nav = useScreen('bpl');
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <PlayStage battle level={2} onBack={nav.back} pills={[`방 ${DEMO_ROOM}`, 'Lv 2', '118 BPM']} />
    </View>
  );
}
