import { leaveRoom, myMember, setReady, startRound, useRoom } from '@/api/room';
import { useSession } from '@/api/session';
import { DOYUN, HARIN, JIWOO, Lobby, ME } from '@/components/Battle';
import { lobbyView } from '@/components/liveRoom';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { useScreen } from '@/nav/useScreen';

/**
 * 3-2 로비. 방에 들어가 있으면 실제 방: 방장은 시작하기, 코드로 들어온 사람은 준비됐어요.
 * 방이 없으면(서버에 닿지 못함) 예시 로비이고 시작하기가 바로 배틀 플레이로 간다.
 */
export default function LobbyHost() {
  const nav = useScreen('blb');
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
            { p: ME, status: '방장, 준비 완료', ready: true },
            { p: JIWOO, status: '준비 완료', ready: true },
            { p: HARIN, status: '준비 완료', ready: true },
            { p: DOYUN, status: '자리 잡는 중', ready: false },
          ]}
          cta="시작하기"
          note="도윤이 자리를 잡는 중입니다. 지금 시작하면 3명으로 진행됩니다"
          onPress={nav.press}
        />
      )}
    </Screen>
  );
}
