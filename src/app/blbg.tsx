import { leaveRoom, myMember, setReady, startRound, useRoom } from '@/api/room';
import { useSession } from '@/api/session';
import { DOYUN, HARIN, JIWOO, Lobby, ME } from '@/components/Battle';
import { lobbyView } from '@/components/liveRoom';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useScreen } from '@/nav/useScreen';

/** 3-10 로비, 게스트 (방 링크로 들어온 사람). 게스트는 시작 대신 준비됐어요를 누르고, 방장이 시작하면 함께 춘다 */
export default function LobbyGuest() {
  const nav = useScreen('blbg');
  const state = useRoom((s) => s.state);
  const meId = useSession((s) => s.me?.id ?? null);
  const live = state ? lobbyView(state, meId) : null;
  const back = () => {
    void leaveRoom();
    nav.back();
  };
  return (
    <Screen>
      <TopBar title="로비" onBack={back} right="점수 배틀" />
      {live ? (
        <Lobby {...live} onPress={nav.press} onCta={() => void (live.host ? startRound() : setReady(!myMember(state)?.ready))} />
      ) : (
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
      )}
    </Screen>
  );
}
