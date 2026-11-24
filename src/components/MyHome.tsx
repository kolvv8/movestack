import { useState } from 'react';
import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { Badge, Link, Row } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Card, DarkCard, TipBox } from '@/components/Card';
import { Segmented } from '@/components/Controls';
import { EmptyState } from '@/components/Overlay';
import { Avatar } from '@/components/People';
import { StarRow } from '@/components/Score';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import type { ScreenKey } from '@/nav/screenKeys';
import { useScreen } from '@/nav/useScreen';
import { color, difficultyColor, radius, shadow } from '@/theme/tokens';

const RECORDS = [
  { title: '예시 곡 A', sub: 'Lv 2, 어제', score: '4,700', stars: 4 },
  { title: '하린의 챌린지', sub: 'Lv 2, 2일 전', score: '5,120', stars: 4 },
  { title: '예시 곡 B', sub: 'Lv 1, 3일 전', score: '3,240', stars: 3 },
];
const COLLECTED = ['tap', 'wide', 'sway', 'hip', 'reach', 'tback'];
const CLIPS = [
  ['0:24', '챌린지 공개'],
  ['0:24', '친구'],
  ['0:18', '나만 보기'],
  ['0:24', '챌린지 공개'],
  ['0:30', '나만 보기'],
  ['0:22', '친구'],
] as const;

function Stats({ items }: { items: [string, string, boolean?][] }) {
  return (
    <DarkCard r={18} padding={12} style={{ paddingHorizontal: 6, flexDirection: 'row' }}>
      {items.map(([v, k, hot]) => (
        <View key={k} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
          <Txt size={22} color={hot ? 'ACL' : 'WHITE'}>
            {v}
          </Txt>
          <Txt size={13} color="DMU">
            {k}
          </Txt>
        </View>
      ))}
    </DarkCard>
  );
}

/** 9-0 MY (팬)와 11-3 기록 없는 MY. 기록, 무브, 클립 세 탭 */
export function MyHome({ k, empty }: { k: ScreenKey; empty?: boolean }) {
  const nav = useScreen(k);
  const [tab, setTab] = useState(0);
  return (
    <Screen tabBar overlay={<AppTabBar k={k} />}>
      <Row justify="space-between">
        <View style={{ height: 44, justifyContent: 'center' }}>
          <Txt size={30}>MY</Txt>
        </View>
        <Link label="설정" tone="MUT" onPress={() => nav.press('mst')} />
      </Row>
      <Card r={20} padding={14} style={{ gap: 12 }}>
        <Row gap={12}>
          <Avatar letter="나" tone="ACC" size={56} />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Txt size={20}>나</Txt>
            <Txt size={13} color="MUT">
              {empty ? '가입 없이 연습 중' : '@move_na'}
            </Txt>
          </View>
          {empty ? null : (
            <Row gap={14}>
              {[
                ['34', '팔로워'],
                ['21', '팔로잉'],
              ].map(([v, l]) => (
                <View key={l} style={{ alignItems: 'center', gap: 1 }}>
                  <Txt size={18}>{v}</Txt>
                  <Txt size={13} color="MUT">
                    {l}
                  </Txt>
                </View>
              ))}
            </Row>
          )}
        </Row>
        {empty ? (
          <SmallButton label="계정 만들기" variant="accent" onPress={() => nav.press('nsu')} />
        ) : (
          <Row>
            <SmallButton label="프로필 편집" variant="outline" style={{ flex: 1 }} onPress={() => nav.press('npe')} />
            <SmallButton label="프로필 공유" variant="outline" style={{ flex: 1 }} onPress={() => nav.press('t23')} />
          </Row>
        )}
      </Card>
      <Stats
        items={
          empty
            ? [
                ['0곡', '이번 주'],
                ['0일', '연속'],
                ['0', '모은 무브'],
                ['없음', '친구 순위'],
              ]
            : [
                ['3곡', '이번 주'],
                ['4일', '연속', true],
                ['8', '모은 무브'],
                ['2위', '친구 순위'],
              ]
        }
      />
      <Segmented options={['기록', '무브', '클립']} value={tab} onChange={setTab} />
      {empty ? (
        <>
          <EmptyState title="아직 춘 곡이 없습니다" description="곡을 끝까지 추면 점수와 별이 여기에 쌓입니다. 영상은 이 기기에만 남습니다" />
          <BottomCTA primary={{ label: '첫 곡 추기', onPress: () => nav.press('song') }} />
        </>
      ) : tab === 0 ? (
        <>
          <TipBox style={{ borderRadius: radius.r16, gap: 8 }}>
            <Row justify="space-between" align="baseline">
              <Txt size={15}>이번 주 목표</Txt>
              <Txt size={13} color="ACC">
                5곡 중 3곡
              </Txt>
            </Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: color.CARD }}>
              <View style={{ width: '60%', height: 8, borderRadius: 4, backgroundColor: color.ACC }} />
            </View>
          </TipBox>
          <Txt size={13} color="MUT">
            최근 기록
          </Txt>
          {RECORDS.map((r) => (
            <View key={r.title} style={{ minHeight: 58, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 8, paddingLeft: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                <Txt size={15} numberOfLines={1}>
                  {r.title}
                </Txt>
                <Txt size={13} color="MUT">
                  {r.sub}
                </Txt>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 5 }}>
                <Txt size={17}>{r.score}</Txt>
                <StarRow count={r.stars} tone="light" size={11} />
              </View>
              <SmallButton label="보기" variant="outline" onPress={() => nav.press('result')} />
            </View>
          ))}
        </>
      ) : tab === 1 ? (
        <>
          <View style={{ gap: 6 }}>
            <Row justify="space-between" align="baseline">
              <Txt size={15}>모은 무브 8 / 52</Txt>
              <Txt size={13} color="MUT">
                정확하게 추면 모입니다
              </Txt>
            </Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: color.GRY }}>
              <View style={{ width: '15%', height: 8, borderRadius: 4, backgroundColor: color.ACC }} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {COLLECTED.map((m) => {
              const d = moveByKey[m]?.difficulty ?? 1;
              const c = difficultyColor.light[d];
              return (
                <View key={m} style={{ width: '22.5%', flexGrow: 1, height: 96, borderRadius: radius.r12, backgroundColor: color[c.bg], alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6, overflow: 'hidden' }}>
                  <PoseFigure move={m} height={62} tone={c.fg} />
                  <Txt size={13} color={c.fg}>
                    {moveByKey[m]?.name ?? m}
                  </Txt>
                </View>
              );
            })}
            {[0, 1].map((i) => (
              <View key={i} style={{ width: '22.5%', flexGrow: 1, height: 96, borderRadius: radius.r12, borderWidth: 2, borderStyle: 'dashed', borderColor: color.DASH, alignItems: 'center', justifyContent: 'center' }}>
                <Txt size={22} color="MUT">
                  ?
                </Txt>
              </View>
            ))}
          </View>
          <Row justify="space-between" gap={10}>
            <Txt size={13} color="MUT">
              다음에 모을 무브: 점프 턴
            </Txt>
            <SmallButton label="무브 배우기" variant="outline" onPress={() => nav.press('learn')} />
          </Row>
        </>
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CLIPS.map(([len, scope], i) => (
              <VideoPlaceholder key={i} style={{ width: '31%', flexGrow: 1, height: 130, borderRadius: radius.r14 }}>
                <View style={{ position: 'absolute', left: 6, top: 6 }}>
                  <Badge label={len} bg="CARD" fg="INK" />
                </View>
                <View style={{ position: 'absolute', left: 6, bottom: 6 }}>
                  <Badge label={scope} bg={scope === '챌린지 공개' ? 'ACC' : 'INK'} />
                </View>
              </VideoPlaceholder>
            ))}
          </View>
          <Row justify="space-between" gap={10}>
            <Txt size={13} color="MUT">
              공개 2개, 친구 2개, 나만 보기 2개
            </Txt>
            <SmallButton label="클립 관리" variant="outline" onPress={() => nav.press('ncl')} />
          </Row>
        </>
      )}
    </Screen>
  );
}
