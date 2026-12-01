import type { ReactNode } from 'react';
import { Linking, View } from 'react-native';

import { Row } from '@/components/Bits';
import { SecondaryButton, SmallButton, TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Toggle } from '@/components/Controls';
import { ChevronRight } from '@/components/Icons';
import { ListCard, ListRow, RadioList } from '@/components/Lists';
import { toast } from '@/components/Overlay';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { updateMe } from '@/api/session';
import { useLang } from '@/i18n';
import { useScreen } from '@/nav/useScreen';
import { APP_LINK_HOST } from '@/config';
import { useApp } from '@/state/app';
import { setPref, usePrefs, type Prefs } from '@/state/prefs';

/** 들어가기 줄의 오른쪽: 글과 꺾쇠 */
function Go({ text }: { text?: string }) {
  return (
    <Row gap={6}>
      {text ? (
        <Txt size={15} color="MUT">
          {text}
        </Txt>
      ) : null}
      <ChevronRight />
    </Row>
  );
}

function Head({ children }: { children: ReactNode }) {
  return (
    <Txt size={13} color="MUT">
      {children}
    </Txt>
  );
}

/** 언어 고르기. 처음에는 기기 언어를 따른다 (한국어가 아니면 English) */
const LANGS = ['한국어', 'English'] as const;

/** 8-7 설정. 계정 카드에서 프로필 편집으로, 언어 묶음에서 한국어와 English를 고른다. 켜고 끄기와 언어는 기기에 저장한다. 크리에이터 묶음에서 팬 화면과 크리에이터 화면을 바꾼다 */
export default function Settings() {
  const nav = useScreen('mst');
  const s = useApp();
  const { lang, setLang } = useLang();
  const creator = s.role === 'creator';
  const t = usePrefs();
  const flip = (k: keyof Prefs) => (v: boolean) => {
    setPref(k, v);
    // 전체 랭킹에 이름 보이기는 서버의 전체 랭킹 참여와 맞춘다 (연결이 없으면 다음에)
    if (k === 'rankName') void updateMe({ rankOptIn: v });
  };
  const soon = (what: string) => () => toast(`${what} 준비 중입니다`);
  return (
    <Screen>
      <TopBar title="설정" onBack={nav.back} />
      <Card padding={12} style={{ paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar letter="나" tone="ACC" size={44} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={17}>나</Txt>
          <Txt size={13} color="MUT">
            @move_na, Google로 로그인
          </Txt>
        </View>
        <SmallButton label="프로필 편집" variant="outline" onPress={() => nav.press('npe')} />
      </Card>
      <Head>공개와 안전</Head>
      <ListCard>
        <ListRow first label="클립 기본 공개 범위" right={<Go text="나만 보기" />} onPress={soon('공개 범위 바꾸기는')} />
        <ListRow label="얼굴 가리기" right={<Toggle value={t.face} onChange={flip('face')} label="얼굴 가리기" />} />
        <ListRow label="전체 랭킹에 이름 보이기" right={<Toggle value={t.rankName} onChange={flip('rankName')} label="전체 랭킹에 이름 보이기" />} />
        <ListRow label="차단한 사람" right={<Go text="2명" />} onPress={soon('차단 관리는')} />
      </ListCard>
      <Head>알림</Head>
      <ListCard>
        <ListRow first label="받은 도전과 결과" right={<Toggle value={t.challenge} onChange={flip('challenge')} label="받은 도전과 결과" />} />
        <ListRow label="코멘트와 리액션" right={<Toggle value={t.comment} onChange={flip('comment')} label="코멘트와 리액션" />} />
        <ListRow label="새 챌린지" right={<Toggle value={t.newCh} onChange={flip('newCh')} label="새 챌린지" />} />
        <ListRow label="이벤트 소식" right={<Toggle value={t.event} onChange={flip('event')} label="이벤트 소식" />} />
      </ListCard>
      <Head>플레이</Head>
      <ListCard>
        <ListRow first label="가이드를 크게" right={<Toggle value={t.bigGuide} onChange={flip('bigGuide')} label="가이드를 크게" />} />
        <ListRow label="거울 모드" right={<Toggle value={t.mirror} onChange={flip('mirror')} label="거울 모드" />} />
        <ListRow label="소리와 진동" right={<Toggle value={t.sound} onChange={flip('sound')} label="소리와 진동" />} />
        <ListRow label="파워 무브 빼기" right={<Toggle value={s.noPower} onChange={(v) => s.set({ noPower: v })} label="파워 무브 빼기" />} />
        <ListRow label="자리 잡기 안내 다시 보기" right={<Go />} onPress={() => nav.press('mfr')} />
      </ListCard>
      <Head>언어</Head>
      <RadioList options={LANGS} value={lang === 'en' ? 1 : 0} onChange={(i) => setLang(i ? 'en' : 'ko')} />
      <Head>저장 공간</Head>
      <ListCard>
        <ListRow first label="저장된 영상 6개, 1.2GB" right={<SmallButton label="지우기" variant="outline" onPress={() => nav.press('t24')} />} />
      </ListCard>
      <Head>크리에이터</Head>
      <ListCard>
        {creator ? (
          <>
            <ListRow first label="크리에이터 인증" right={<Go text="인증됨" />} />
            <ListRow label="팬 화면으로 보기" right={<SmallButton label="바꾸기" variant="outline" onPress={() => nav.press('cre')} />} />
          </>
        ) : (
          <>
            <ListRow first label="크리에이터 인증" right={<SmallButton label="신청" variant="outline" onPress={() => nav.press('ncv')} />} />
            <ListRow label="크리에이터 화면 미리 보기" right={<SmallButton label="바꾸기" variant="outline" onPress={() => nav.press('cre')} />} />
          </>
        )}
      </ListCard>
      <Head>지원</Head>
      <ListCard>
        {(['공지사항은', '도움말은', '문의하기는'] as const).map((l, i) => (
          <ListRow key={l} first={i === 0} label={l.slice(0, -1)} right={<Go />} onPress={soon(l)} />
        ))}
        {/* 약관과 개인정보 처리방침은 웹 사이트의 페이지를 연다 (web/public) */}
        <ListRow label="이용약관" right={<Go />} onPress={() => void Linking.openURL(`https://${APP_LINK_HOST}/terms.html`)} />
        <ListRow label="개인정보 처리방침" right={<Go />} onPress={() => void Linking.openURL(`https://${APP_LINK_HOST}/privacy.html`)} />
        <ListRow label="버전" right="1.0.0" />
      </ListCard>
      <SecondaryButton label="로그아웃" onPress={() => nav.press('nlg')} />
      <TextButton label="회원 탈퇴" size={14} onPress={() => nav.press('nwd')} />
    </Screen>
  );
}
