import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { BottomCTA } from '@/components/Buttons';
import { Segmented } from '@/components/Controls';
import { EmptyState } from '@/components/Overlay';
import { ActionCard } from '@/components/People';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';

/** 랭킹 화면의 전체 탭 보드 (data/rankings BOARDS 순서) */
const ALL_BOARD = 8;

/** 11-2 친구 없는 랭킹. 처음 쓰는 사람의 랭킹 탭. 친구 랭킹이 비었을 때 같은 챌린지의 사람을 권한다 */
export default function NoFriendsRanking() {
  const nav = useScreen('nef');
  const toAll = () => {
    useApp.getState().set({ rankBoard: ALL_BOARD });
    nav.press('brk');
  };
  return (
    <Screen tabBar overlay={<AppTabBar k="nef" />}>
      <View style={{ height: 44, justifyContent: 'center' }}>
        <Txt size={30} accessibilityRole="header">
          랭킹
        </Txt>
      </View>
      <Segmented options={['친구', '전체']} value={0} onChange={(i) => i === 1 && toAll()} />
      <EmptyState title="친구가 아직 없습니다" description="친구를 팔로우하면 친구 랭킹이 생깁니다. 서로 팔로우하면 방에도 초대할 수 있습니다" height={200} />
      <Txt size={13} color="MUT">
        같은 챌린지에 참여한 사람
      </Txt>
      <ActionCard letter="지" tone="AV1" letterColor="WHITE" title="지우" sub="예시 곡 A 챌린지 1위" action="팔로우" onPress={() => nav.press('mpf')} />
      <ActionCard letter="하" tone="AV2" letterColor="WHITE" title="하린" sub="하린의 챌린지를 연 사람" action="팔로우" onPress={() => nav.press('mpf')} />
      <BottomCTA
        secondary={[
          { label: '초대 링크 보내기', onPress: () => nav.press('t0') },
          { label: '전체 랭킹 보기', onPress: toAll },
        ]}
      />
    </Screen>
  );
}
