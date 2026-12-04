/**
 * 영어판 테스트: 화면 70장을 영어로 그리면 한글이 하나도 남지 않는다. 시트와 화면 안 탭, 박에 따라 바뀌는 글까지 열어 본다.
 * 영어 문구에도 디자인 규칙(가운뎃점 금지, 용어)을 지킨다.
 */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import fs from 'fs';
import path from 'path';
import type { ReactElement } from 'react';
import type { ReactTestRendererJSON } from 'react-test-renderer';

import { useToast } from '@/components/Overlay';
import { screenByKey, screens } from '@/data/design';
import { SONGS } from '@/data/songs';
import { en, EN_PATTERNS } from '@/i18n/en';
import { tr, useLang } from '@/i18n';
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

const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힣]/;

/** 화면에 그려진 글: 글자, 입력칸 안내 글과 값, 읽어 주는 이름 */
function texts(node: ReactTestRendererJSON | ReactTestRendererJSON[] | null, out: Set<string>) {
  if (!node) return;
  if (Array.isArray(node)) return node.forEach((n) => texts(n, out));
  const p = node.props as Record<string, unknown>;
  for (const k of ['placeholder', 'accessibilityLabel', 'aria-label', 'value']) if (typeof p[k] === 'string') out.add(p[k] as string);
  for (const c of node.children ?? []) {
    if (typeof c === 'string') out.add(c);
    else texts(c, out);
  }
}

/** 박에 따라 글이 바뀌는 화면 (48박, 약 24초) */
const TIMED = ['play'];

beforeEach(() => {
  jest.useFakeTimers();
  useApp.getState().reset();
  useApp.getState().set({ hasRecord: true });
  useToast.getState().hide();
  useLang.getState().setLang('en');
});
afterEach(() => {
  jest.useRealTimers();
  useLang.getState().setLang('ko');
});

const found: Record<string, string[]> = {};

describe.each(screens.map((s) => [s.key] as const))('%s 영어', (key) => {
  it('한글이 남지 않는다', async () => {
    const def = screenByKey[key]!;
    const Comp = require(`@/app/${key}`).default as () => ReactElement;
    const seen = new Set<string>();
    const grab = () => {
      texts(screen.toJSON(), seen);
      const m = useToast.getState().message;
      if (m) seen.add(tr(m));
    };
    let mounted = await render(<Comp />);
    grab();
    for (const v of VARIANTS[key] ?? []) {
      await mounted.unmount();
      useApp.getState().set(v);
      mounted = await render(<Comp />);
      grab();
    }
    // 시트와 탭을 여는 버튼, 알림 띠를 띄우는 버튼을 눌러 본다 (화면을 떠나는 버튼은 라우터가 가짜라 그대로 남는다)
    for (const b of def.buttons.filter((x) => /^(lgN|sheet|cs\d|st\d|mt\d|rk\d+|rkC|rc\d+|t\d+)$/.test(x.to))) {
      const label = tr(b.label);
      const el = [...screen.queryAllByText(label, { exact: true }), ...screen.queryAllByLabelText(label, { exact: true })][0];
      if (!el) continue;
      await fireEvent.press(el);
      grab();
    }
    if (TIMED.includes(key)) {
      for (let t = 0; t < 24000; t += 400) {
        await act(async () => {
          jest.advanceTimersByTime(400);
        });
        grab();
      }
    }
    const left = [...seen].filter((s) => HANGUL.test(s)).sort();
    found[key] = left;
    expect(left).toEqual([]);
  });
});

afterAll(() => {
  if (process.env.DUMP_EN) fs.writeFileSync(path.resolve(process.env.DUMP_EN), JSON.stringify(found, null, 1));
});

describe('영어 문구 규칙', () => {
  const values = [...Object.values(en), ...EN_PATTERNS.map(([, v]) => v)];
  it('가운뎃점이 없다', () => {
    const MIDDOT = String.fromCharCode(0xb7);
    expect(values.filter((v) => v.includes(MIDDOT))).toEqual([]);
  });
  it('용어: dance chart, step chart 대신 move chart, part 대신 section', () => {
    expect(values.filter((v) => /dance chart|step chart|\bparts?\b/i.test(v))).toEqual([]);
  });
  it('영어 문구에 한글이 섞이지 않는다', () => {
    expect(values.filter((v) => HANGUL.test(v))).toEqual([]);
  });
  it('실제 방의 게스트 이름과 아바타 글자, 내가 1위일 때 (배틀 두 명 시험에서 찾음)', () => {
    expect(tr('게스트 6412', 'en')).toBe('Guest 6412');
    expect(tr('게', 'en')).toBe('G');
    expect(tr('나 1위', 'en')).toBe("You're #1");
    expect(tr('지우 1위', 'en')).toBe('Jiwoo is #1');
    expect(tr('게스트 6412 1위', 'en')).toBe('Guest 6412 is #1');
  });
  it('곡 고르기의 곡 설명: 기본 빠르기 범위 밖의 곡 C까지 (약 50초)', () => {
    for (const s of SONGS) expect(tr(`${s.length}, 무브 ${s.kinds}종`, 'en')).not.toMatch(HANGUL);
    expect(tr('약 50초, 무브 20종', 'en')).toBe('About 50 s, 20 move types');
  });
  it('틀 문구는 자리 표시가 원문과 같다', () => {
    for (const [ko, enText] of EN_PATTERNS) {
      const names = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
      expect(names(enText)).toBe(names(ko));
    }
  });
});

describe('언어를 바꾸면 이미 그려진 화면도 바뀐다', () => {
  it('하단바와 뒤로 버튼의 읽어 주는 이름', async () => {
    const { TabBar } = require('@/components/TabBar') as typeof import('@/components/TabBar');
    const { BackButton } = require('@/components/TopBar') as typeof import('@/components/TopBar');
    useLang.getState().setLang('ko');
    await render(
      <>
        <BackButton onPress={() => {}} />
        <TabBar active="home" onPress={() => {}} />
      </>,
    );
    expect(screen.getByLabelText('홈')).toBeTruthy();
    expect(screen.getByLabelText('뒤로')).toBeTruthy();
    await act(async () => useLang.getState().setLang('en'));
    expect(screen.getByLabelText('Home')).toBeTruthy();
    expect(screen.getByLabelText('Back')).toBeTruthy();
    expect(screen.queryByLabelText('홈')).toBeNull();
  });
});
