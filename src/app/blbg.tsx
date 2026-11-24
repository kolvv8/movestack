import { DOYUN, HARIN, JIWOO, Lobby, ME } from '@/components/Battle';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useScreen } from '@/nav/useScreen';

/** 3-10 로비, 게스트. 게스트는 시작 대신 준비됐어요를 누르고, 방장이 시작하면 함께 춘다 */
export default function LobbyGuest() {
  const nav = useScreen('blbg');
  return (
    <Screen>
      <TopBar title="로비" onBack={nav.back} right="점수 배틀" />
      <Lobby
        players={[
          { p: DOYUN, status: '방장, 준비 완료', ready: true },
          { p: JIWOO, status: '준비 완료', ready: true },
          { p: HARIN, status: '준비 완료', ready: true },
          { p: ME, status: '게스트, 준비 중', ready: false },
        ]}
        cta="준비됐어요"
        note="준비됐어요를 누르면 방장 도윤이 시작할 수 있습니다"
        onPress={nav.press}
      />
    </Screen>
  );
}
