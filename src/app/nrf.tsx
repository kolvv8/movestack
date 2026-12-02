import { View } from 'react-native';

import { Badge } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { ListCard, ListRow } from '@/components/Lists';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';
import { tr } from '@/i18n';

/** 24초 영상을 1초 칸 24개로. 읽지 못한 칸(12~14초, 19초)은 점선 */
const SECONDS = 24;
const MISSED = new Set([12, 13, 14, 19]);

/** 11-5 무브를 못 읽은 영상. 읽지 못한 곳을 보여 주고 그 구간을 다시 읽거나 빼고 만든다 */
export default function UnreadVideo() {
  const nav = useScreen('nrf');
  return (
    <Screen>
      <TopBar title="분석 결과" onBack={nav.back} />
      <VideoPlaceholder tone="dark" style={{ height: 200, borderRadius: radius.r20 }}>
        <View style={{ position: 'absolute', left: 12, top: 12 }}>
          <Badge label="올린 영상, 24초" bg="CHIP" />
        </View>
      </VideoPlaceholder>
      <View style={{ gap: 6 }}>
        <View accessibilityLabel={tr('1초 칸 24개 가운데 4칸을 읽지 못함')} style={{ flexDirection: 'row', gap: 2 }}>
          {Array.from({ length: SECONDS }, (_, s) => (
            <View key={s} style={[{ flex: 1, height: 28, borderRadius: radius.r4 }, MISSED.has(s) ? { borderWidth: 2, borderStyle: 'dashed', borderColor: color.ACC } : { backgroundColor: color.INK }]} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {['0:00', '0:12', '0:24'].map((t) => (
            <Txt key={t} size={13} color="MUT">
              {t}
            </Txt>
          ))}
        </View>
      </View>
      <View style={{ gap: 3 }}>
        <Txt size={22}>무브를 읽지 못한 곳이 있어요</Txt>
        <Txt size={13} color="MUT">
          점선 칸은 무브 차트에서 비워 둡니다
        </Txt>
      </View>
      <Txt size={13} color="MUT">
        읽지 못한 곳
      </Txt>
      <ListCard>
        <ListRow first label="0:12 ~ 0:15" right="몸이 화면 밖으로 나감" />
        <ListRow label="0:19" right="다른 사람과 겹침" />
      </ListCard>
      <BottomCTA
        primary={{ label: '그 구간 다시 읽기', onPress: () => nav.press('cfx') }}
        secondary={[
          { label: '빼고 만들기', onPress: () => nav.press('cfx') },
          { label: '다른 영상', onPress: () => nav.press('upl') },
        ]}
      />
    </Screen>
  );
}
