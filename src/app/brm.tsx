import { View } from 'react-native';

import { MyRankCard, RankList } from '@/components/Ranking';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useBoards } from '@/api/rankings';
import { boardTitle, moreNote } from '@/data/rankings';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { color } from '@/theme/tokens';

/** 6-6 순위 더보기. 11위부터 50위까지, 그 아래는 내 순위만 보인다 */
export default function RankMore() {
  const nav = useScreen('brm');
  const board = useApp((s) => s.rankBoard);
  const boards = useBoards();
  const b = boards[board] ?? boards[0]!;
  return (
    <Screen scroll={false}>
      <TopBar title={boardTitle(b)} onBack={nav.back} />
      <Txt size={13} lh={1.45} color="MUT">
        {b.rule}
      </Txt>
      <RankList
        rows={b.rows.slice(10, 50)}
        onRow={() => nav.press('mpf')}
        footer={
          <View style={{ padding: 14, borderTopWidth: 1, borderTopColor: color.LINE }}>
            <Txt size={13} lh={1.5} color="MUT" align="center">
              {moreNote(b)}
            </Txt>
          </View>
        }
      />
      <MyRankCard b={b} onPress={nav.press} />
    </Screen>
  );
}
