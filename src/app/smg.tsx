import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { Segmented } from '@/components/Controls';
import { MiniRanks } from '@/components/Ranking';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/Score';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

const CLIPS = [
  { name: '서아', sub: 'Lv 2, 별 4개' },
  { name: '도윤', sub: 'Lv 2, 2,910점' },
  { name: '민서', sub: 'Lv 1, 별 3개' },
];

/** 8-1 챌린지 관리. 팬 클립을 확인해 공개하거나 픽으로 고르고, 코멘트를 남긴다 */
export default function ManageChallenge() {
  const nav = useScreen('smg');
  const [tab, setTab] = useState(0);
  return (
    <Screen>
      <TopBar title="챌린지 관리" onBack={nav.back} />
      <DarkCard r={20} padding={14} style={{ paddingHorizontal: 16, gap: 12 }}>
        <Row justify="space-between" align="baseline">
          <Txt size={20} color="WHITE">
            예시 곡 A 챌린지
          </Txt>
          <Txt size={13} color="DMU">
            5일 남음
          </Txt>
        </Row>
        <View style={{ flexDirection: 'row' }}>
          <StatTile tone="dark" size={22} value="248" label="참여" />
          <StatTile tone="dark" size={22} value="14" label="팬 클립" />
          <StatTile tone="dark" size={22} value="3" label="확인할 클립" accent />
        </View>
      </DarkCard>
      <Segmented options={['확인할 클립', '공개된 클립', '랭킹']} value={tab} onChange={setTab} />
      {tab === 2 ? (
        <MiniRanks
          rows={[
            { r: 1, ch: '지', name: '지우', right: '5,680' },
            { r: 2, ch: '하', name: '하린', right: '5,210' },
            { r: 3, ch: '도', name: '도윤', right: '4,690' },
          ]}
        />
      ) : (
        CLIPS.map((c) => (
          <View key={c.name} style={{ borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <VideoPlaceholder style={{ width: 56, height: 70, borderRadius: radius.r12 }} />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Txt size={16}>{c.name}</Txt>
              <Txt size={13} color="MUT">
                {c.sub}
              </Txt>
            </View>
            {tab === 0 ? (
              <Row gap={6}>
                <SmallButton label="공개" onPress={() => nav.press('t18')} />
                <SmallButton label="픽으로" variant="outline" onPress={() => nav.press('t19')} />
              </Row>
            ) : (
              <Badge label="공개 중" bg="INK" />
            )}
          </View>
        ))
      )}
      <Txt size={13} lh={1.5} color="MUT">
        공개한 클립만 챌린지 페이지에 보입니다. 픽으로 고른 클립은 맨 앞에 걸립니다
      </Txt>
      <BottomCTA
        primary={{ label: '코멘트 남기기', onPress: () => nav.press('scm') }}
        secondary={[
          { label: '챌린지 페이지 보기', onPress: () => nav.press('cpg') },
          { label: '일찍 끝내기', onPress: () => nav.press('t20') },
        ]}
      />
    </Screen>
  );
}
