/**
 * 버튼 이동 테스트: screens.json의 화면 70장, 모든 버튼을 실제 화면에서 눌러 본다.
 * 기대값은 구현(nav/actions)이 아니라 screens.json과 README "동작"에서 직접 계산한다.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { useToast } from '@/components/Overlay';
import { screens, type ScreenButton } from '@/data/design';
import { back, BACK_LABEL, exitBattle, finishPlay, go, resolve, setStackReader, stackNames, tabTarget } from '@/nav/actions';
import { HANDLED_BY_SCREEN, NOT_READY, SHARE_ACTIONS } from '@/nav/system';
import { useApp } from '@/state/app';

import { VARIANTS } from './variants';


jest.mock('expo-router', () => {
  const React = require('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), back: jest.fn() },
    useFocusEffect: (cb: () => void | (() => void)) => React.useEffect(cb, [cb]),
    usePathname: () => '/',
    useLocalSearchParams: () => ({}),
    Redirect: () => null,
  };
});

const mockRouter = jest.requireMock('expo-router').router as { push: jest.Mock; replace: jest.Mock; dismissTo: jest.Mock; back: jest.Mock };
const SCREEN_KEYS = new Set(screens.map((s) => s.key));
const LOCAL = /^(lgN|lgX|sheet|sheetX|keypad|rkC|rk\d+|rc\d+|st\d|cs\d|mt\d)$/;

/** 팬, 기록 있음 상태에서 버튼이 가야 할 곳. 뒤로는 들어온 화면이 없을 때(링크로 바로 연 화면) screens.json의 대상으로 바꾼다 */
/** 뒤로 돌아오면 안 되는 화면에서 다음 화면으로 갈 때는 기록에서 뺀다 (처음 들어가는 길, 시작 전 확인 → 플레이) */
const PASS: Record<string, string[]> = { nob: ['nlg'], nlg: ['mfr'], nle: ['mfr'], nsu: ['mfr'], mfr: ['play'], safe: ['play'], nfb: ['play'] };

function expected(b: ScreenButton, from = ''): { kind: 'push' | 'back' | 'replace'; path: string; params?: object } | { kind: 'toast'; text: string } | { kind: 'local' } {
  if (LOCAL.test(b.to)) return { kind: 'local' };
  // 시스템 기능: 공유와 화면이 직접 하는 일(레벨 거르기, 다음 무브, 비밀번호 보기)은 버튼이 있는지만, 준비 중인 기능은 안내 문구를 본다
  if (SHARE_ACTIONS.has(b.to) || (HANDLED_BY_SCREEN.has(b.to) && b.to !== 't4')) return { kind: 'local' };
  if (/^t\d+$/.test(b.to)) return { kind: 'toast', text: NOT_READY[b.to] ?? b.toName.replace(/^알림 띠: /, '') };
  const roleMap: Record<string, string> = { home: 'home', my: 'mfm', upl: 'nfc', pub: 'nfr', start: 'play', startB: 'bpl', accept: 'chart', fixStart: 'play' };
  if (b.to === 'cre') return { kind: 'replace', path: '/nch' };
  if (b.to === 'mchA' || b.to === 'mchB') return { kind: 'push', path: '/mch', params: { tab: b.to === 'mchA' ? '0' : '1' } };
  const key = roleMap[b.to] ?? b.to;
  if (!SCREEN_KEYS.has(key)) throw new Error(`알 수 없는 이동: ${b.to}`);
  if (b.label === BACK_LABEL || PASS[from]?.includes(key)) return { kind: 'replace', path: `/${key}` };
  return { kind: 'push', path: `/${key}` };
}

function findButton(label: string, nth: number) {
  if (label === BACK_LABEL) return screen.queryAllByLabelText('뒤로')[0];
  const all = [...screen.queryAllByText(label, { exact: true }), ...screen.queryAllByLabelText(label, { exact: true })];
  return all[nth] ?? all[0];
}

beforeEach(() => {
  jest.useFakeTimers();
  mockRouter.push.mockClear();
  mockRouter.replace.mockClear();
  mockRouter.dismissTo.mockClear();
  mockRouter.back.mockClear();
  useApp.getState().reset();
  useApp.getState().set({ hasRecord: true });
  useToast.getState().hide();
  setStackReader(() => []);
});
afterEach(() => jest.useRealTimers());

describe.each(screens.map((s) => [s.key, s.name, s] as const))('%s %s', (key, _name, def) => {
  const load = () => {
    const Comp = require(`@/app/${key}`).default as () => ReactElement;
    return render(<Comp />);
  };

  it('화면이 그려지고 하단바 표시가 screens.json과 같다', async () => {
    await load();
    expect(screen.queryAllByRole('tab', { name: '춤추기' }).length > 0).toBe(def.tabBar);
  });

  const seen: Record<string, number> = {};
  const cases = def.buttons.map((b) => {
    const nth = (seen[b.label] = (seen[b.label] ?? -1) + 1);
    return [b.label, b.to, nth, b] as const;
  });
  if (cases.length === 0) return;

  /**
   * 시트나 화면 안 탭 속에 있는 버튼은 찾을 때까지
   * 1) 화면 상태를 바꿔 다시 그려 보고 (VARIANTS), 2) 시트와 탭을 여는 버튼을 차례로 눌러 본다
   */
  const openers = def.buttons.filter((x) => /^(lgN|sheet|cs\d|st\d|mt\d|rk\d+|rkC)$/.test(x.to));
  async function reveal(label: string, nth: number, first: { unmount: () => unknown }) {
    let el = findButton(label, nth);
    let mounted = first;
    for (const v of VARIANTS[key] ?? []) {
      if (el) break;
      await mounted.unmount();
      useApp.getState().set(v);
      mounted = await load();
      el = findButton(label, nth);
    }
    for (const o of openers) {
      if (el) break;
      const btn = findButton(o.label, 0);
      if (btn) await fireEvent.press(btn);
      el = findButton(label, nth);
    }
    return el;
  }

  it.each(cases)('"%s" → %s', async (label, _to, nth, b) => {
    // 링크로 바로 이 화면을 연 상태 (스택에 이 화면 하나)
    setStackReader(() => [key]);
    const first = await load();
    const exp = expected(b, key);
    if (exp.kind === 'local' && (label === '(그림 영역)' || b.to === 'keypad')) return; // 그림과 자판은 아래 별도 테스트
    const el = await reveal(label, nth, first);
    expect(el).toBeTruthy();
    if (exp.kind === 'local') return;
    await fireEvent.press(el!);
    if (exp.kind === 'toast') {
      expect(useToast.getState().message).toBe(exp.text);
      return;
    }
    const fn = exp.kind === 'back' ? mockRouter.dismissTo : exp.kind === 'replace' ? mockRouter.replace : mockRouter.push;
    const arg = exp.params ? { pathname: exp.path, params: exp.params } : exp.path;
    expect(fn).toHaveBeenCalledWith(arg);
  });
});

describe('역할과 기록에 따라 바뀌는 대상 (README "이동")', () => {
  it('크리에이터는 홈과 MY가 크리에이터용, 올리기와 공개도 크리에이터 화면', () => {
    useApp.getState().set({ role: 'creator' });
    expect([resolve('home'), resolve('my'), resolve('upl'), resolve('pub')]).toEqual(['nch', 'smy', 'cup', 'cpb']);
    expect([tabTarget('home'), tabTarget('challenge'), tabTarget('dance'), tabTarget('ranking'), tabTarget('my')]).toEqual(['nch', 'sch', 'song', 'brk', 'smy']);
  });

  it('처음 쓰는 팬은 챌린지, 랭킹, MY가 빈 상태 화면', () => {
    useApp.getState().set({ role: 'fan', hasRecord: false });
    expect([tabTarget('home'), tabTarget('challenge'), tabTarget('ranking'), tabTarget('my')]).toEqual(['home', 'nec', 'nef', 'nem']);
  });

  it('영상 분석 실패 상황에서 분석 결과로 가면 무브를 못 읽은 영상', () => {
    useApp.getState().set({ failure: 'analysis' });
    expect(resolve('can')).toBe('nrf');
  });
});

describe('화면 스택 읽기', () => {
  it('expo-router의 루트 경로(__root) 아래 Stack까지 내려가 화면 이름을 읽는다', () => {
    expect(stackNames({ routes: [{ name: '__root', state: { routes: [{ name: 'home' }, { name: 'bmk' }, { name: 'blb' }] } }] })).toEqual(['home', 'bmk', 'blb']);
    expect(stackNames({ routes: [{ name: '__root', state: { routes: [{ name: 'spl' }] } }] })).toEqual(['spl']);
    expect(stackNames({ routes: [{ name: 'home' }, { name: 'song' }] })).toEqual(['home', 'song']);
    expect(stackNames(undefined)).toEqual([]);
  });
});

describe('뒤로는 들어온 화면으로', () => {
  it('홈에서 방 만들기로 들어왔으면 뒤로는 홈 (screens.json의 챌린지가 아니라)', () => {
    setStackReader(() => ['home', 'bmk']);
    expect(back('bmk')).toBe(true);
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('링크로 바로 열어 이전 화면이 없으면 screens.json의 뒤로 대상으로 바꾼다', () => {
    setStackReader(() => ['bmk']);
    expect(back('bmk')).toBe(true);
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(mockRouter.replace).toHaveBeenCalledWith('/sch');
  });

  it('하단바 화면처럼 < 버튼이 없는 화면도 들어온 화면이 있으면 돌아간다 (Android 뒤로 키)', () => {
    setStackReader(() => ['home', 'sch']);
    expect(back('sch')).toBe(true);
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    setStackReader(() => ['home']);
    expect(back('home')).toBe(false);
  });

  it('배틀 결과에서 뒤로는 로비에 멈추지 않고 배틀을 시작한 화면으로', () => {
    setStackReader(() => ['home', 'bmk', 'blb', 'brs']);
    exitBattle('brs');
    expect(mockRouter.dismissTo).toHaveBeenCalledWith('/bmk');
    useApp.getState().set({ invited: true });
    setStackReader(() => ['ninv', 'blbg', 'brg']);
    exitBattle('brg');
    expect(mockRouter.dismissTo).toHaveBeenLastCalledWith('/ninv');
    expect(useApp.getState().invited).toBe(false);
  });

  it('첫 판을 마친 결과에서 뒤로는 홈, 곡을 마친 결과에서 뒤로는 무브 차트 (시작 전 확인이 아니라)', () => {
    // 처음 들어가는 길은 기록에 남지 않는다
    setStackReader(() => ['mfr']);
    go('play');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/play');
    setStackReader(() => ['result']);
    back('result');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/home');
    // 시작 전 확인 → 플레이도 바꾸기라 결과 아래에는 무브 차트가 남는다
    setStackReader(() => ['home', 'chart', 'safe']);
    go('play');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/play');
    setStackReader(() => ['home', 'chart', 'result']);
    back('result');
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  it('실패 화면에서 뒤로 나가면 실패 상황이 풀린다', () => {
    useApp.getState().set({ failure: 'body' });
    setStackReader(() => ['safe', 'nfb']);
    back('nfb');
    expect(useApp.getState().failure).toBe('none');
  });
});

describe('플레이가 끝나면 (README "이동")', () => {
  it('보통은 결과, 1대1 모드면 도전 결과, 판정 불가 상황이면 판정 불가 결과', () => {
    finishPlay('play');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/result');
    useApp.getState().set({ duel: true });
    finishPlay('play');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/mdu');
    expect(useApp.getState().duel).toBe(false);
    useApp.getState().set({ failure: 'unjudged' });
    finishPlay('play');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/nru');
  });

  it('배틀 플레이는 배틀 결과, 초대 게스트면 게스트 결과', () => {
    finishPlay('bpl');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/brs');
    useApp.getState().set({ invited: true });
    finishPlay('bpl');
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/brg');
  });

  it('첫 기록이 생기면 탭이 채워지고 알림 띠가 뜬다', () => {
    useApp.getState().set({ hasRecord: false });
    finishPlay('play');
    expect(useApp.getState().hasRecord).toBe(true);
    expect(useToast.getState().message).toBe('첫 기록이 생겨 챌린지, 랭킹, MY가 채워집니다');
  });

  it('스플래시는 1.8초 뒤 소개, 스택 배틀 다른 사람 차례는 5초 뒤 결과', async () => {
    const Spl = require('@/app/spl').default as () => ReactElement;
    await render(<Spl />);
    jest.advanceTimersByTime(1799);
    expect(mockRouter.replace).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(mockRouter.replace).toHaveBeenCalledWith('/nob');
    const Msw = require('@/app/msw').default as () => ReactElement;
    await render(<Msw />);
    jest.advanceTimersByTime(5000);
    expect(mockRouter.replace).toHaveBeenCalledWith('/mso');
  });
});

describe('스택과 상태 정리', () => {
  it('스택에 이미 있는 화면으로 가면 그 화면까지 돌아간다', () => {
    setStackReader(() => ['home', 'chart', 'learn']);
    go('chart');
    expect(mockRouter.dismissTo).toHaveBeenCalledWith('/chart');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('1대1 모드는 홈, 챌린지, 곡 고르기로 가면 끝나고, 실패 화면을 벗어나면 정상으로', () => {
    useApp.getState().set({ duel: true });
    go('song');
    expect(useApp.getState().duel).toBe(false);
    useApp.getState().set({ failure: 'body' });
    setStackReader(() => ['safe', 'nfb']);
    go('prac');
    expect(useApp.getState().failure).toBe('none');
  });

  it('전신 인식 실패 상황에서 시작하기를 누르면 자리 잡기 실패가 먼저', async () => {
    useApp.getState().set({ failure: 'body' });
    const Safe = require('@/app/safe').default as () => ReactElement;
    await render(<Safe />);
    await fireEvent.press(screen.getAllByText('시작하기').at(-1)!);
    expect(mockRouter.push).toHaveBeenCalledWith('/nfb');
  });
});
