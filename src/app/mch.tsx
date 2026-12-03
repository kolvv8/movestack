import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Segmented } from '@/components/Controls';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';
import { tr } from '@/i18n';

type Item = { ch: string; title: string; sub: string; rank?: string };

const JOINED: Item[] = [
  { ch: '서', title: '서아의 챌린지', sub: '서아, 1일 남음', rank: '5위' },
  { ch: '하', title: '하린의 챌린지', sub: '하린, 2일 남음', rank: '4위' },
  { ch: '민', title: '민서의 챌린지', sub: '민서, 4일 남음', rank: '9위' },
  { ch: 'T', title: '예시 곡 A 챌린지', sub: 'Tushar, 5일 남음', rank: '11위' },
  { ch: '유', title: '유나의 챌린지', sub: '유나, 6일 남음', rank: '2위' },
  { ch: 'T', title: '예시 곡 C 챌린지', sub: 'Tushar, 9일 남음', rank: '63위' },
];

const OPEN: Item[] = [
  { ch: 'T', title: '예시 곡 D 챌린지', sub: 'Tushar, 132 BPM, Lv 2~3, 520명' },
  { ch: '시', title: '시아의 챌린지', sub: '시아, 140 BPM, Lv 3, 88명' },
  { ch: '하', title: '하준의 챌린지', sub: '하준, 110 BPM, Lv 1~3, 64명' },
  { ch: '이', title: '이준의 챌린지', sub: '이준, 104 BPM, Lv 1~2, 40명' },
  { ch: '지', title: '지우의 챌린지', sub: '지우, 96 BPM, Lv 1~2, 36명' },
  { ch: '예', title: '예린의 챌린지', sub: '예린, 128 BPM, Lv 2~3, 27명' },
  { ch: '다', title: '다인의 챌린지', sub: '다인, 124 BPM, Lv 2, 19명' },
  { ch: '도', title: '도윤의 챌린지', sub: '도윤, 118 BPM, Lv 1~3, 12명' },
];

const ENDED: Item[] = [
  { ch: 'T', title: '예시 곡 B 챌린지', sub: 'Tushar, 끝남', rank: '12위' },
  { ch: '로', title: '로아의 챌린지', sub: '로아, 끝남', rank: '3위' },
  { ch: '다', title: '다온의 챌린지', sub: '다온, 끝남', rank: '9위' },
];

const TABS = [
  { label: `참여 중 ${JOINED.length}`, note: '마감이 가까운 순서입니다', items: JOINED, rankLabel: '내 순위' },
  { label: `참여 가능 ${OPEN.length}`, note: '참여한 사람이 많은 순서입니다', items: OPEN, rankLabel: '' },
  { label: `끝남 ${ENDED.length}`, note: '최근에 끝난 순서입니다', items: ENDED, rankLabel: '최종 순위' },
];

/** 모든 챌린지. 챌린지 탭의 "모두 보기"에서 온다 (참여 중 또는 참여 가능 탭으로 열린다) */
export default function AllChallenges() {
  const nav = useScreen('mch');
  const { tab: start } = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState(start === '1' ? 1 : start === '2' ? 2 : 0);
  const t = TABS[tab] ?? TABS[0]!;
  const open = () => nav.press('cpg');
  return (
    <Screen scroll={false}>
      <TopBar title="모든 챌린지" onBack={nav.back} />
      <Segmented options={TABS.map((x) => x.label)} value={tab} onChange={setTab} />
      <Txt size={13} color="MUT">
        {t.note}
      </Txt>
      <View style={{ flex: 1, minHeight: 0, borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, overflow: 'hidden' }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 10 }} showsVerticalScrollIndicator={false}>
          {t.items.map((x, i) => (
            <Tap fx="fade" key={x.title} accessibilityRole="button" accessibilityLabel={tr(x.title)} onPress={open} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
              <Avatar letter={x.ch} tone={x.ch === 'T' ? 'INK' : 'GRY'} fg={x.ch === 'T' ? 'WHITE' : 'INK'} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Txt size={16} numberOfLines={1}>
                  {x.title}
                </Txt>
                <Txt size={13} color="MUT">
                  {x.sub}
                </Txt>
              </View>
              {x.rank ? (
                <View style={{ alignItems: 'flex-end', gap: 1 }}>
                  <Txt size={17}>{x.rank}</Txt>
                  <Txt size={13} color="MUT">
                    {t.rankLabel}
                  </Txt>
                </View>
              ) : (
                <SmallButton label="참여하기" a11yLabel="참여하기" variant="outline" onPress={open} />
              )}
            </Tap>
          ))}
        </ScrollView>
      </View>
    </Screen>
  );
}
