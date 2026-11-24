/** 화면 상태에 따라 보이는 버튼과 글이 달라지는 화면: 테스트가 이 상태들로 다시 그려 보며 찾는다 */
import type { useApp } from '@/state/app';

type AppPatch = Partial<ReturnType<typeof useApp.getState>>;

export const VARIANTS: Record<string, AppPatch[]> = {
  brk: [...Array.from({ length: 12 }, (_, i) => ({ rankBoard: i })), { rankSheet: true }, { rankSheet: true, rankSheetTab: 1 as const }],
  brm: Array.from({ length: 12 }, (_, i) => ({ rankBoard: i })),
  // 설정의 크리에이터 묶음은 역할에 따라 버튼과 글이 다르다
  mst: [{ role: 'creator' as const }],
};
