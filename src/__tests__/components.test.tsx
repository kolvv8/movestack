import { fireEvent, render, screen } from '@testing-library/react-native';

import ComponentGallery from '@/app/dev/components';
import { CODE_CHARS, isRoomCode } from '@/components/CodeInput';
import { LevelToggle } from '@/components/Controls';
import { useToast } from '@/components/Overlay';
import { Txt } from '@/components/Txt';

describe('컴포넌트 모음', () => {
  it('모든 컴포넌트가 오류 없이 그려진다', async () => {
    await render(<ComponentGallery />);
    expect(screen.getByText('컴포넌트 모음')).toBeTruthy();
    expect(screen.getAllByText('4,700').length).toBe(2);
    expect(screen.getAllByLabelText('뒤로').length).toBeGreaterThan(0);
  });

  it('시트 열기를 누르면 바닥 시트가 열린다', async () => {
    await render(<ComponentGallery />);
    expect(screen.queryByText('데모에서는 로그인하지 않습니다')).toBeNull();
    await fireEvent.press(screen.getByText('시트 열기'));
    expect(screen.getByText('데모에서는 로그인하지 않습니다')).toBeTruthy();
  });
});

describe('Txt', () => {
  it('13px 미만은 타입 오류다', async () => {
    // @ts-expect-error 12px은 허용되지 않는 크기
    await render(<Txt size={12}>작은 글</Txt>);
    await render(<Txt size={13}>보조 글</Txt>);
  });
});

describe('레벨 토글', () => {
  it('Lv 4와 Lv 5는 고르지 않고 준비 중으로 보낸다', async () => {
    const onChange = jest.fn();
    const onLocked = jest.fn();
    await render(<LevelToggle value={[2]} onChange={onChange} onLockedPress={onLocked} />);
    await fireEvent.press(screen.getByLabelText('Lv 4, 준비 중'));
    await fireEvent.press(screen.getByLabelText('Lv 3'));
    expect(onLocked).toHaveBeenCalledWith(4);
    expect(onChange).toHaveBeenCalledWith(3);
    expect(onChange).not.toHaveBeenCalledWith(4);
  });
});

describe('방 코드', () => {
  it('영문 대문자와 숫자 32자, 0 O 1 I 제외', () => {
    expect(CODE_CHARS).toHaveLength(32);
    for (const c of ['0', 'O', '1', 'I']) expect(CODE_CHARS).not.toContain(c);
    expect(isRoomCode('K7Q2MX')).toBe(true);
    expect(isRoomCode('K7Q2M0')).toBe(false);
    expect(isRoomCode('K7Q2M')).toBe(false);
  });
});

describe('알림 띠', () => {
  it('1.8초 뒤 사라진다', () => {
    jest.useFakeTimers();
    useToast.getState().show('방 링크를 복사했어요');
    expect(useToast.getState().message).toBe('방 링크를 복사했어요');
    jest.advanceTimersByTime(1799);
    expect(useToast.getState().message).toBe('방 링크를 복사했어요');
    jest.advanceTimersByTime(1);
    expect(useToast.getState().message).toBeNull();
    jest.useRealTimers();
  });
});
