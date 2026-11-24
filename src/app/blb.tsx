import { DOYUN, HARIN, JIWOO, Lobby, ME } from '@/components/Battle';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useScreen } from '@/nav/useScreen';

/** 3-2 로비 (방장). 모두 준비되면 시작한다 */
export default function LobbyHost() {
  const nav = useScreen('blb');
  return (
    <Screen>
      <TopBar title="로비" onBack={nav.back} right="점수 배틀" />
      <Lobby
        players={[
          { p: ME, status: '방장, 준비 완료', ready: true },
          { p: JIWOO, status: '준비 완료', ready: true },
          { p: HARIN, status: '준비 완료', ready: true },
          { p: DOYUN, status: '자리 잡는 중', ready: false },
        ]}
        cta="시작하기"
        note="도윤이 자리를 잡는 중입니다. 지금 시작하면 3명으로 진행됩니다"
        onPress={nav.press}
      />
    </Screen>
  );
}
