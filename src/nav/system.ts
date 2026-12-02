/**
 * 시스템 기능 (README "시스템 기능과 알림 띠"). 프로토타입은 이 버튼들을 누르면 결과를 알림 띠로만 보여 주지만,
 * 앱은 지금 할 수 있는 일은 실제로 하고, 아직 없는 기능은 된 척하지 않고 준비 중이라고 알린다.
 * - 공유(t0, t23): 운영체제 공유 창. 웹에서 공유를 못 하면 링크를 복사한다
 * - 방 링크 복사(t4): 방 코드 카드가 클립보드에 넣고 알린다 (components/Battle.tsx)
 * - 레벨 거르기(t8), 다음 무브(t9), 비밀번호 보기(t13): 화면이 직접 한다
 * - 나머지: 준비 중 안내. 문구가 원래 사실이면(t26, t28, t30, t31) 그대로 둔다
 */
import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';

import { toast } from '@/components/Overlay';
import { APP_LINK_HOST } from '@/config';
import { tr } from '@/i18n';

/** 화면이 직접 처리하는 시스템 기능 (screens.json의 알림 띠 대신) */
export const HANDLED_BY_SCREEN = new Set(['t4', 't8', 't9', 't13']);

/** 공유 창을 여는 버튼 */
export const SHARE_ACTIONS = new Set(['t0', 't23']);

/** 아직 없는 기능의 안내 (screens.json 알림 띠 문구를 바꾼다) */
export const NOT_READY: Record<string, string> = {
  t1: '갤러리 열기는 준비 중입니다',
  t2: '다음 요청 열기는 준비 중입니다',
  t3: '팔로우는 준비 중입니다',
  t5: 'QR 보기는 준비 중입니다. 링크 복사를 써 주세요',
  t6: '팔로잉 초대는 준비 중입니다. 링크 복사를 써 주세요',
  t7: '무브 리액션은 준비 중입니다',
  t10: '음원 파일 고르기는 준비 중입니다',
  t11: '차트 다시 만들기는 준비 중입니다',
  t12: '첫 박 맞추기는 준비 중입니다',
  t14: '아이디 확인은 준비 중입니다',
  t15: '팔로우는 준비 중입니다',
  t16: '결승 알림은 준비 중입니다',
  t17: '무브 빼기는 준비 중입니다',
  t18: '클립 공개는 준비 중입니다',
  t19: '크리에이터 픽은 준비 중입니다',
  t20: '챌린지 일찍 끝내기는 준비 중입니다',
  t21: '보기만 하기는 준비 중입니다',
  t22: '친구 부르기는 준비 중입니다',
  t24: '이 기기에 저장된 연습 영상이 없습니다',
  t25: '클립 내리기는 준비 중입니다',
  t27: '판매 알림은 준비 중입니다',
  t29: '무브 고르기는 준비 중입니다',
};

/** 영상이 아직 없는 재생 단추 */
export const NO_VIDEO = '영상 재생은 준비 중입니다';

/** 준비 중인 레벨을 눌렀을 때 */
export const levelNotReady = (lv: number) => `Lv ${lv}${lv === 3 ? '은' : '는'} 준비 중입니다`;

const INVITE = { message: 'MOVE STACK에서 같이 춰요', url: `https://${APP_LINK_HOST}` };

/** 링크 공유. 공유 창이 없거나 실패하면 링크를 복사하고 알린다. 사용자가 공유 창을 닫았으면 아무것도 하지 않는다 */
export async function shareLink(message = INVITE.message, url = INVITE.url): Promise<'shared' | 'cancelled' | 'copied' | 'failed'> {
  try {
    await Share.share({ message: `${tr(message)} ${url}`, url });
    return 'shared';
  } catch (e) {
    if ((e as { name?: string } | null)?.name === 'AbortError') return 'cancelled';
    try {
      await Clipboard.setStringAsync(url);
      toast('링크를 복사했어요');
      return 'copied';
    } catch {
      toast('링크를 복사하지 못했어요');
      return 'failed';
    }
  }
}

/** 시스템 기능 버튼을 처리했으면 true */
export function systemAction(to: string): boolean {
  if (SHARE_ACTIONS.has(to)) {
    void shareLink();
    return true;
  }
  const message = NOT_READY[to];
  if (message) {
    toast(message);
    return true;
  }
  return false;
}
