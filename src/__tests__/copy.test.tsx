/**
 * 문구 테스트: 디자인을 입힌 화면은 screens.json의 "화면 글"을 빠짐없이 보여 준다.
 * 시트나 화면 안 탭 속의 글은 그것을 여는 버튼을 눌러 가며 찾는다. 아직 임시 틀(ScreenStub)인 화면은 건너뛴다.
 */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import fs from 'fs';
import path from 'path';
import type { ReactElement } from 'react';

import { screens } from '@/data/design';
import { useApp } from '@/state/app';

import { VARIANTS } from './variants';

jest.mock('expo-router', () => {
  const React = require('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() },
    useFocusEffect: (cb: () => void | (() => void)) => React.useEffect(cb, [cb]),
    usePathname: () => '/',
    useLocalSearchParams: () => ({}),
    Redirect: () => null,
  };
});

const APP = path.join(__dirname, '../app');
const designed = screens.filter((s) => !fs.readFileSync(path.join(APP, `${s.key}.tsx`), 'utf8').includes('ScreenStub'));

const has = (text: string) =>
  screen.queryAllByText(text, { exact: true }).length > 0 ||
  screen.queryAllByPlaceholderText(text, { exact: true }).length > 0 ||
  screen.queryAllByDisplayValue(text, { exact: true }).length > 0 ||
  screen.queryAllByLabelText(text, { exact: true }).length > 0;

beforeEach(() => {
  jest.useFakeTimers();
  useApp.getState().reset();
  useApp.getState().set({ hasRecord: true });
});
afterEach(() => jest.useRealTimers());

it('디자인을 입힌 화면이 있다', () => {
  expect(designed.length).toBeGreaterThan(0);
});

describe.each(designed.map((s) => [s.key, s.name, s] as const))('%s %s', (key, _name, def) => {
  it('화면 글이 모두 보인다', async () => {
    const Comp = require(`@/app/${key}`).default as () => ReactElement;
    let mounted = await render(<Comp />);
    const found = new Set<string>();
    const check = () => def.copy.forEach((c) => has(c) && found.add(c));
    check();
    // 화면 상태에 따라 다른 글이 나오는 화면은 상태를 바꿔 다시 그려 본다
    for (const v of VARIANTS[key] ?? []) {
      await mounted.unmount();
      useApp.getState().set(v);
      mounted = await render(<Comp />);
      check();
    }
    const openers = def.buttons.filter((b) => /^(lgN|sheet|cs\d|st\d|mt\d|rk\d+|rkC|rc\d+)$/.test(b.to));
    for (const o of openers) {
      const el = [...screen.queryAllByText(o.label, { exact: true }), ...screen.queryAllByLabelText(o.label, { exact: true })][0];
      if (!el) continue;
      await fireEvent.press(el);
      check();
    }
    // 플레이처럼 박에 따라 바뀌는 화면은 시간을 흘려 가며 본다 (48박 = 약 24초)
    if (TIMED.includes(key)) {
      for (let t = 0; t < 24000; t += 400) {
        await act(async () => {
          jest.advanceTimersByTime(400);
        });
        check();
      }
    }
    const missing = def.copy.filter((c) => !found.has(c) && !(ONLY_WHEN[key] ?? []).includes(c));
    expect(missing).toEqual([]);
  });
});

/** 시간에 따라 글이 바뀌는 화면 */
const TIMED = ['play', 'bpl'];

/**
 * 조건이 맞을 때만 나오는 글. 화면에는 조건대로 구현해 두었다.
 * - 플레이 "계속 추세요": 어긋남이나 놓침이 두 번 이어질 때. 예시 곡 데모 판정에는 그런 곳이 없다 (프로토타입도 같음)
 */
const ONLY_WHEN: Record<string, string[]> = {
  play: ['계속 추세요. 끝나고 느리게 연습할 수 있어요'],
};
