import { TabBar } from '@/components/TabBar';
import { activeTab, go, tabTarget } from '@/nav/actions';
import type { ScreenKey } from '@/nav/screenKeys';

/** 하단바를 화면 이동에 잇는다. 자리를 누르면 역할과 기록 여부에 맞는 화면으로 바꾼다 */
export function AppTabBar({ k }: { k: ScreenKey }) {
  return <TabBar active={activeTab(k)} onPress={(tab) => go(tabTarget(tab), 'replace')} />;
}
