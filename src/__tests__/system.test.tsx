/**
 * 시스템 기능과 준비 중 안내: 된 척하는 알림 띠 대신 실제로 하거나 준비 중이라고 알린다 (README "시스템 기능과 알림 띠").
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';

import { LevelToggle } from '@/components/Controls';
import { useToast } from '@/components/Overlay';
import { VideoBox } from '@/components/Stripes';
import { nextMoveIn, songBlocks } from '@/data/songs';
import { en } from '@/i18n/en';
import { press } from '@/nav/actions';
import { levelNotReady, NO_VIDEO, NOT_READY, shareLink } from '@/nav/system';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), back: jest.fn() } }));

beforeEach(() => useToast.getState().hide());

describe('준비 중 안내', () => {
  it('문구는 된 척하지 않고, 가운뎃점이 없고, 영어판이 있다', () => {
    const all = [...Object.values(NOT_READY), NO_VIDEO, levelNotReady(3), levelNotReady(4), levelNotReady(5)];
    for (const m of all) {
      expect(m).not.toContain(String.fromCharCode(0xb7));
      expect(m).toMatch(/준비 중입니다|없습니다/);
      expect(en[m]).toBeTruthy();
    }
  });

  it('팔로우 같은 버튼은 준비 중이라고 알린다', () => {
    expect(press('t3')).toBe(true);
    expect(useToast.getState().message).toBe('팔로우는 준비 중입니다');
  });

  it('준비 중인 레벨은 조사까지 맞춰 알린다', async () => {
    expect([levelNotReady(3), levelNotReady(4), levelNotReady(5)]).toEqual(['Lv 3은 준비 중입니다', 'Lv 4는 준비 중입니다', 'Lv 5는 준비 중입니다']);
    const onChange = jest.fn();
    await render(<LevelToggle value={[2]} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Lv 5, 준비 중'));
    expect(onChange).not.toHaveBeenCalled();
    expect(useToast.getState().message).toBe('Lv 5는 준비 중입니다');
  });

  it('영상 자리의 재생 단추는 아직 영상이 없다고 알린다', async () => {
    await render(<VideoBox height={200} />);
    await fireEvent.press(screen.getByLabelText('재생'));
    expect(useToast.getState().message).toBe(NO_VIDEO);
  });
});

describe('공유', () => {
  it('공유 창이 열리면 그대로, 못 열면 링크를 복사하고 알린다', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValueOnce({ action: Share.sharedAction, activityType: undefined });
    expect(await shareLink()).toBe('shared');
    expect(share).toHaveBeenCalledWith({ message: 'MOVE STACK에서 같이 춰요 https://movestackapp.xyz', url: 'https://movestackapp.xyz' });
    share.mockRejectedValueOnce(new Error('not supported'));
    expect(await shareLink()).toBe('copied');
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('https://movestackapp.xyz');
    expect(useToast.getState().message).toBe('링크를 복사했어요');
    // 공유 창을 닫으면 복사하지 않는다
    useToast.getState().hide();
    (Clipboard.setStringAsync as jest.Mock).mockClear();
    share.mockRejectedValueOnce(Object.assign(new Error('cancel'), { name: 'AbortError' }));
    expect(await shareLink()).toBe('cancelled');
    expect(Clipboard.setStringAsync).not.toHaveBeenCalled();
    expect(useToast.getState().message).toBeFalsy();
  });
});

describe('다음 무브', () => {
  it('차트에서 다음에 나오는 다른 무브로, 끝이면 처음으로', () => {
    const order = [...new Set(songBlocks('a', 2).map((b) => b.move))];
    expect(nextMoveIn('a', 2, order[0]!)).toBe(order[1]);
    expect(nextMoveIn('a', 2, order.at(-1)!)).toBe(order[0]);
  });
});
