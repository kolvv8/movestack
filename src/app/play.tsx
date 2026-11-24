import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { PlayStage } from '@/components/PlayStage';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';

/** 4-5 플레이. 곡이 끝나면 결과로 (1대1 모드면 도전 결과, 판정 불가 상황이면 판정 불가 결과) */
export default function Play() {
  const nav = useScreen('play');
  const level = useApp((s) => s.level);
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <PlayStage level={level} onBack={nav.back} pills={['예시 곡 A', `Lv ${level}`, '118 BPM']} />
    </View>
  );
}
