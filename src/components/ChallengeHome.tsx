import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { Row, SectionHead } from '@/components/Bits';
import { SmallButton } from '@/components/Buttons';
import { DarkCard } from '@/components/Card';
import { EmptyState } from '@/components/Overlay';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import type { ScreenKey } from '@/nav/screenKeys';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';
import { touchArea } from '@/components/touch';
import { Tap } from '@/components/Tap';

type Ch = { title: string; who: string; line: string; mine: boolean };

const JOINED: Ch[] = [
  { title: '예시 곡 A 챌린지', who: 'Tushar, 5일 남음', line: '내 순위 11위', mine: true },
  { title: '하린의 챌린지', who: '하린, 2일 남음', line: '내 순위 4위', mine: true },
];
const OPEN: Ch[] = [
  { title: '지우의 챌린지', who: '지우, 6일 남음', line: 'Lv 1, 참여 36명', mine: false },
  { title: '도윤의 챌린지', who: '도윤, 3일 남음', line: 'Lv 2, 참여 12명', mine: false },
];

function ChallengeTile({ c, onOpen, onAction }: { c: Ch; onOpen: () => void; onAction: () => void }) {
  return (
    <View style={{ flex: 1, minWidth: 0, borderRadius: radius.r22, backgroundColor: color.CARD, borderWidth: c.mine ? 2 : 1, borderColor: color[c.mine ? 'ACC' : 'LINE'], padding: c.mine ? 13 : 14, gap: 6, boxShadow: shadow.card }}>
      <Tap fx="fade" accessibilityRole="button" onPress={onOpen} style={touchArea(11, 0)}>
        <Txt size={18} lh={1.2} numberOfLines={2}>
          {c.title}
        </Txt>
      </Tap>
      <Txt size={13} color="MUT">
        {c.who}
      </Txt>
      <Txt size={13} color={c.mine ? 'ACC' : 'MUT'}>
        {c.line}
      </Txt>
      <View style={{ marginTop: 'auto' }}>
        <SmallButton label={c.mine ? '다시 올리기' : '참여하기'} variant={c.mine ? 'fill' : 'outline'} onPress={onAction} />
      </View>
    </View>
  );
}

function Pill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Tap accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flex: 1, height: 44, borderRadius: radius.pill, borderWidth: 1, borderColor: color.DASH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Txt size={14}>{label}</Txt>
    </Tap>
  );
}

/**
 * 2-1 챌린지 탭. 맨 위에서 내 영상을 올리고, 참여 중인 챌린지와 참여할 수 있는 챌린지를 블록으로 나눈다.
 * 11-1 참여 중인 챌린지 없음은 참여 중 자리가 빈 상태 상자로 바뀐다.
 */
export function ChallengeHome({ k, empty }: { k: ScreenKey; empty?: boolean }) {
  const nav = useScreen(k);
  return (
    <Screen tabBar overlay={<AppTabBar k={k} />}>
      <Row justify="space-between">
        <View style={{ height: 44, justifyContent: 'center' }}>
          <Txt size={30}>챌린지</Txt>
        </View>
        <SmallButton label="코드 입력" variant="outline" onPress={() => nav.press('nci')} />
      </Row>
      <DarkCard r={24} style={{ gap: 6 }}>
        <Txt size={24} lh={1.2} color="WHITE">
          내 영상 올리기
        </Txt>
        <Txt size={13} color="DMU">
          답 영상을 올리거나 내 영상으로 새 챌린지를 엽니다
        </Txt>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          {(
            [
              ['지금 추기', 'chart', true],
              ['갤러리에서', 'nup', false],
              ['새 챌린지', 'cup', false],
            ] as const
          ).map(([label, to, accent]) => (
            <Tap
              key={label}
              accessibilityRole="button"
              onPress={() => nav.press(to)}
              style={({ pressed }) => ({ flex: 1, height: 48, borderRadius: radius.r14, backgroundColor: accent ? color.ACC : 'transparent', borderWidth: accent ? 0 : 1.5, borderColor: color.WHITE, boxShadow: accent ? shadow.pressed : undefined, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
            >
              <Txt size={15} color="WHITE">
                {label}
              </Txt>
            </Tap>
          ))}
        </View>
      </DarkCard>
      <SectionHead title="참여 중인 챌린지" action={empty ? undefined : '6개 모두 보기'} onAction={() => nav.press('mchA')} />
      {empty ? (
        <EmptyState title="참여 중인 챌린지가 없습니다" description="아래 챌린지에 참여하거나, 내 영상으로 새 챌린지를 여세요" />
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {JOINED.map((c) => (
            <ChallengeTile key={c.title} c={c} onOpen={() => nav.press('cpg')} onAction={() => nav.press('nup')} />
          ))}
        </View>
      )}
      <SectionHead title="참여할 수 있는 챌린지" action="8개 모두 보기" onAction={() => nav.press('mchB')} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {OPEN.map((c) => (
          <ChallengeTile key={c.title} c={c} onOpen={() => nav.press('cpg')} onAction={() => nav.press('cpg')} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Pill label="방 만들기" onPress={() => nav.press('bmk')} />
        <Pill label="스택 배틀" onPress={() => nav.press('bmk')} />
        <Pill label="스테이지" onPress={() => nav.press('msg')} />
        <Pill label="팬 클립" onPress={() => nav.press('scl')} />
      </View>
    </Screen>
  );
}
