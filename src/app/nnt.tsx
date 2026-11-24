import { ActionCard } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';

/** 1-3 알림. 홈 오른쪽 위에서 연다. 알림마다 갈 곳이 버튼으로 붙어 있다 */
export default function Notifications() {
  const nav = useScreen('nnt');
  return (
    <Screen>
      <TopBar title="알림" onBack={nav.back} />
      <Txt size={13} color="MUT">
        오늘
      </Txt>
      <ActionCard letter="지" tone="AV1" title="지우가 도전을 보냈어요" sub="예시 곡 A, Lv 2" action="받기" onPress={() => nav.press('nrc')} />
      <ActionCard letter="T" tone="INK" title="Tushar가 코멘트를 남겼어요" sub="내 클립, 점프 턴" action="보기" fill={false} onPress={() => nav.press('scl')} />
      <ActionCard letter="도" tone="AV3" title="도윤이 방에 초대했어요" sub="방 K7Q2MX" action="들어가기" onPress={() => nav.press('blb')} />
      <Txt size={13} color="MUT">
        이번 주
      </Txt>
      <ActionCard letter="T" tone="INK" title="새 챌린지가 열렸어요" sub="예시 곡 A 챌린지" action="열기" fill={false} onPress={() => nav.press('cpg')} />
      <ActionCard letter="민" tone="GRY" title="민서가 나를 팔로우해요" sub="서로 팔로우하면 방에 초대합니다" action="팔로우" fill={false} onPress={() => nav.press('mpf')} />
      <Txt size={13} lh={1.5} color="MUT">
        받은 도전, 결과, 코멘트, 초대, 새 챌린지, 팔로우만 알립니다
      </Txt>
    </Screen>
  );
}
