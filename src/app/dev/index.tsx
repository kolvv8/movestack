import { router } from 'expo-router';
import { View } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Chip, Toggle } from '@/components/Controls';
import { ListCard, ListRow } from '@/components/Lists';
import { toast } from '@/components/Overlay';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { screens } from '@/data/design';
import { useLang } from '@/i18n';
import { go } from '@/nav/actions';
import type { ScreenKey } from '@/nav/screenKeys';
import { useApp, type Failure } from '@/state/app';

/** 프로토타입 위쪽의 "상황" 칩과 같은 일을 한다. 실제 앱에서는 조건이 생길 때 나오는 화면을 미리 본다 */
const SITUATIONS: { label: string; run: () => void }[] = [
  {
    label: '정상',
    run: () => {
      useApp.getState().set({ hasRecord: true, failure: 'none', invited: false });
      toast('정상 상황입니다. 기록과 챌린지가 있는 상태로 봅니다');
    },
  },
  {
    label: '처음 쓰는 사람',
    run: () => {
      useApp.getState().set({ role: 'fan', hasRecord: false, failure: 'none', invited: false });
      go('home', 'replace');
      toast('챌린지, 랭킹, MY 탭이 비어 있습니다. 곡을 한 번 끝까지 추면 채워집니다', { keepOnNavigate: true });
    },
  },
  ...(
    [
      ['전신 인식 실패', 'body', 'safe', '시작하기를 누르면 전신 인식 실패가 나옵니다'],
      ['영상 분석 실패', 'analysis', 'nfc', '무브 읽기 시작을 누르면 무브를 못 읽은 영상이 나옵니다'],
      ['판정 불가 있음', 'unjudged', 'chart', '곡을 끝까지 추면 판정 불가가 있는 결과가 나옵니다'],
    ] as const
  ).map(([label, failure, to, msg]) => ({
    label,
    run: () => {
      useApp.getState().set({ role: 'fan', failure: failure as Failure });
      go(to as ScreenKey);
      toast(msg, { keepOnNavigate: true });
    },
  })),
  {
    label: '초대 링크로 들어옴',
    run: () => router.push('/room/K7Q2MX'),
  },
];

const FAILURE_LABEL: Record<Failure, string> = { none: '정상', body: '전신 인식 실패', analysis: '영상 분석 실패', unjudged: '판정 불가 있음' };

/** 개발 메뉴: 상황 고르기, 역할 바꾸기, 화면 70장 바로 가기, 컴포넌트 모음 */
export default function DevMenu() {
  const s = useApp();
  const { lang, setLang } = useLang();
  const groups = [...new Set(screens.map((x) => x.group))];
  return (
    <Screen>
      <TopBar title="개발 메뉴" onBack={() => go('spl', 'replace')} right="화면 70장" />
      <Card>
        <Txt size={13} color="MUT">{`지금: ${s.role === 'creator' ? '크리에이터' : '팬'}, ${s.hasRecord ? '기록 있음' : '기록 없음'}, ${FAILURE_LABEL[s.failure]}${s.invited ? ', 초대 게스트' : ''}${s.duel ? ', 1대1' : ''}`}</Txt>
      </Card>
      <Txt size={13} color="MUT">
        상황
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {SITUATIONS.map((x) => (
          <Chip key={x.label} label={x.label} onPress={x.run} />
        ))}
      </View>
      <ListCard>
        <ListRow first label="크리에이터 화면" right={<Toggle value={s.role === 'creator'} onChange={(v) => s.set({ role: v ? 'creator' : 'fan' })} />} />
        <ListRow label="플레이 빨리 끝내기 (16박)" right={<Toggle value={s.quick} onChange={(v) => s.set({ quick: v })} />} />
        <ListRow label="영어 (핵심 흐름)" right={<Toggle value={lang === 'en'} onChange={(v) => setLang(v ? 'en' : 'ko')} />} />
      </ListCard>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SmallButton label="처음부터" onPress={() => (s.reset(), go('spl', 'replace'))} />
        <SmallButton label="컴포넌트 모음" variant="outline" onPress={() => router.push('/dev/components')} />
      </View>
      {groups.map((g) => (
        <View key={g} style={{ gap: 6, marginTop: 8 }}>
          <Txt size={13} color="MUT">
            {g}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {screens
              .filter((x) => x.group === g)
              .map((x) => (
                <Chip key={x.key} label={`${x.flowId || x.key} ${x.name}`} onPress={() => go(x.key as ScreenKey)} />
              ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}
