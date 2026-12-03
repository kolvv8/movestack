import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

const WAYS = [
  { title: '음원 파일 올리기', tag: '자동 분석', desc: '빠르기와 구간을 자동으로 찾습니다. 파일은 이 기기 안에서만 읽습니다' },
  { title: 'YouTube 링크', tag: '탭으로 측정', desc: '영상을 공식 플레이어로 재생합니다. 빠르기는 박에 맞춰 화면을 두드려 잽니다' },
  { title: '스피커로 듣기', tag: '확인 필요', desc: '틀어 둔 음악을 마이크로 듣고 박을 찾습니다' },
];

/** 5-4 곡 가져오기. 홈의 내 곡 넣기와 곡 고르기에서 들어온다 */
export default function ImportSong() {
  const nav = useScreen('import');
  const [way, setWay] = useState(0);
  return (
    <Screen gap={12}>
      <TopBar title="내 곡 가져오기" onBack={nav.back} />
      {WAYS.map((w, i) => {
        const on = i === way;
        return (
          <View key={w.title} style={{ gap: 12 }}>
            <Tap
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setWay(i)}
              style={{ borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: on ? 2 : 1, borderColor: color[on ? 'ACC' : 'LINE'], paddingVertical: on ? 13 : 14, paddingHorizontal: on ? 15 : 16, gap: 6, boxShadow: on ? shadow.card : undefined }}
            >
              <Row justify="space-between" gap={10}>
                <Txt size={20}>{w.title}</Txt>
                {on ? <Badge label={w.tag} /> : <View style={{ paddingVertical: 3, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: color.INK }}><Txt size={13}>{w.tag}</Txt></View>}
              </Row>
              <Txt size={14} lh={1.45} color="MUT">
                {w.desc}
              </Txt>
            </Tap>
            {i === 0 && on ? (
              <View style={{ height: 56, borderRadius: radius.r14, backgroundColor: color.BG, borderWidth: 1, borderColor: color.LINE, paddingLeft: 14, paddingRight: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ gap: 1 }}>
                  <Txt size={15}>my_song.mp3</Txt>
                  <Txt size={13} color="MUT">
                    3분 12초
                  </Txt>
                </View>
                <SmallButton label="바꾸기" variant="outline" onPress={() => nav.press('t10')} />
              </View>
            ) : null}
          </View>
        );
      })}
      <Txt size={13} lh={1.5} color="MUT">
        권리가 있는 음원만 올려 주세요. 가져온 곡의 차트는 나만 출 수 있습니다
      </Txt>
      <BottomCTA primary={{ label: '분석하기', onPress: () => nav.press('gened') }} />
    </Screen>
  );
}
