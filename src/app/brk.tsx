import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { Row } from '@/components/Bits';
import { Card } from '@/components/Card';
import { Segmented } from '@/components/Controls';
import { BottomSheet } from '@/components/Overlay';
import { Avatar } from '@/components/People';
import { ChallengeCard, MyRankCard, RankList } from '@/components/Ranking';
import { Screen } from '@/components/Screen';
import { BackButton } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { tr } from '@/i18n';
import { useBoards } from '@/api/rankings';
import { ENDED, moreLabel, ONGOING } from '@/data/rankings';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color } from '@/theme/tokens';

const TABS = ['챌린지', '스택 배틀', '친구', '전체'];
const TAB_BOARD = [-1, 6, 7, 8];

/**
 * 6-1 랭킹. 탭 넷(챌린지, 스택 배틀, 친구, 전체). 챌린지 탭은 위 카드를 누르면 고르기 창이 열린다.
 * 1~10위를 바로 나열하고 더보기로 50위까지. 내 순위는 아래 카드로 고정한다 (README "랭킹").
 * 전체 탭은 서버의 주간 전체 랭킹 (서버에 닿지 못하면 예시 데이터).
 */
export default function Ranking() {
  const nav = useScreen('brk');
  const s = useApp();
  const boards = useBoards();
  const b = boards[s.rankBoard] ?? boards[0]!;
  const tab = b.kind === 'challenge' ? 0 : TAB_BOARD.indexOf(s.rankBoard);
  const more = moreLabel(b);
  const pickTab = (i: number) => s.set({ rankBoard: i === 0 ? s.rankChallenge : (TAB_BOARD[i] ?? 0) });
  const choose = (i: number) => s.set({ rankBoard: i, rankChallenge: i, rankSheet: false });
  const list = s.rankSheetTab === 0 ? ONGOING : ENDED;

  return (
    <Screen
      tabBar
      scroll={false}
      overlay={
        <>
          <AppTabBar k="brk" />
          <BottomSheet visible={s.rankSheet} onClose={() => s.set({ rankSheet: false })}>
            <View style={{ height: 44, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <BackButton onPress={() => s.set({ rankSheet: false })} />
              </View>
              <Txt size={18}>챌린지 고르기</Txt>
              <View style={{ flex: 1 }} />
            </View>
            <Segmented options={[`진행 중 ${ONGOING.length}`, `끝남 ${ENDED.length}`]} value={s.rankSheetTab} onChange={(i) => s.set({ rankSheetTab: i as 0 | 1 })} />
            <Txt size={13} color="MUT">
              {s.rankSheetTab === 0 ? '마감이 가까운 순서입니다' : '최근에 끝난 순서입니다'}
            </Txt>
            <Card padding={0} style={{ paddingHorizontal: 10 }}>
              {list.map(({ b: x, i }, n) => {
                const on = i === s.rankBoard;
                return (
                  <Tap fx="fade" key={i} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={tr(x.title)} onPress={() => choose(i)} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, borderTopWidth: n ? 1 : 0, borderTopColor: color.LINE }}>
                    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 7 : 2, borderColor: color[on ? 'ACC' : 'DASH'] }} />
                    <Avatar letter={x.letter ?? 'T'} tone={x.tone ?? 'INK'} />
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <Txt size={16} numberOfLines={1}>
                        {x.title}
                      </Txt>
                      <Txt size={13} color="MUT">
                        {x.sub ?? ''}
                      </Txt>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 1 }}>
                      <Txt size={17}>{x.me.rank}</Txt>
                      <Txt size={13} color="MUT">
                        {x.ended ? '최종 순위' : '내 순위'}
                      </Txt>
                    </View>
                  </Tap>
                );
              })}
            </Card>
          </BottomSheet>
        </>
      }
    >
      <Row justify="space-between">
        <View style={{ height: 44, justifyContent: 'center' }}>
          <Txt size={30}>랭킹</Txt>
        </View>
        {b.headRight ? (
          <Txt size={13} color="MUT">
            {b.headRight}
          </Txt>
        ) : null}
      </Row>
      <Segmented options={TABS} value={tab} onChange={pickTab} />
      {b.kind === 'challenge' ? <ChallengeCard b={b} onPress={() => s.set({ rankSheet: true, rankSheetTab: b.ended ? 1 : 0 })} /> : null}
      <Txt size={13} lh={1.45} color="MUT">
        {b.rule}
      </Txt>
      <RankList
        fill={b.total > 10}
        rows={b.rows.slice(0, 10)}
        onRow={() => nav.press('mpf')}
        footer={
          more ? (
            <Tap fx="fade" accessibilityRole="button" onPress={() => nav.press('brm')} style={{ height: 48, borderTopWidth: 1, borderTopColor: color.LINE, alignItems: 'center', justifyContent: 'center' }}>
              <Txt size={14} color="ACC">
                {more}
              </Txt>
            </Tap>
          ) : null
        }
      />
      <MyRankCard b={b} onPress={nav.press} />
    </Screen>
  );
}
