/**
 * 게스트 세션과 기기 저장 테스트: 게스트 만들기, 저장된 토큰 이어 쓰기, 무효 토큰, 연결 없음, 설정과 언어 저장.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { ensureGuest, resetSession, restoreSession, updateMe, useSession } from '@/api/session';
import { API_URL } from '@/config';
import { useLang } from '@/i18n';
import { setPref, usePrefs, DEFAULT_PREFS } from '@/state/prefs';

type Call = { method: string; path: string; token?: string; body?: unknown };

/** 흉내 낸 서버: 경로마다 응답을 정하고 받은 요청을 적어 둔다 */
function fakeServer(handler: (c: Call) => { status: number; body?: unknown } | 'offline') {
  const calls: Call[] = [];
  (global.fetch as jest.Mock).mockImplementation(async (url: string, init: RequestInit = {}) => {
    const headers = (init.headers ?? {}) as Record<string, string>;
    const c: Call = {
      method: init.method ?? 'GET',
      path: url.replace(API_URL, ''),
      token: headers.authorization?.replace('Bearer ', ''),
      body: init.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(c);
    const r = handler(c);
    if (r === 'offline') throw new TypeError('Network request failed');
    return { ok: r.status < 400, status: r.status, json: async () => r.body };
  });
  return calls;
}

const ME = { id: 'u1', name: '게스트 4821', rankOptIn: true };

beforeEach(async () => {
  await resetSession();
  await AsyncStorage.clear();
  usePrefs.setState(DEFAULT_PREFS);
});

describe('게스트 세션', () => {
  it('처음에는 게스트를 만들고 토큰을 보안 저장소에 둔다. 다시 불러도 한 번만 만든다', async () => {
    const calls = fakeServer((c) => (c.path === '/auth/guest' ? { status: 201, body: { token: 't1', me: ME } } : { status: 404 }));
    const [a, b] = await Promise.all([ensureGuest(), ensureGuest()]);
    expect([a, b]).toEqual(['t1', 't1']);
    expect(calls.filter((c) => c.path === '/auth/guest')).toHaveLength(1);
    expect(await SecureStore.getItemAsync('movestack.token')).toBe('t1');
    expect(useSession.getState()).toMatchObject({ status: 'ready', me: ME });
    expect(await ensureGuest()).toBe('t1');
    expect(calls).toHaveLength(1);
  });

  it('게스트를 만들 때 설정의 전체 랭킹 참여를 함께 보낸다', async () => {
    setPref('rankName', false);
    const calls = fakeServer(() => ({ status: 201, body: { token: 't1', me: { ...ME, rankOptIn: false } } }));
    await ensureGuest();
    expect(calls[0]!.body).toEqual({ rankOptIn: false });
  });

  it('앱을 다시 열면 저장된 토큰으로 이어 쓴다. 저장된 게스트가 없으면 만들지 않는다', async () => {
    let calls = fakeServer(() => ({ status: 200, body: ME }));
    await restoreSession();
    expect(calls).toHaveLength(0);
    expect(useSession.getState().status).toBe('none');
    await SecureStore.setItemAsync('movestack.token', 'saved');
    calls = fakeServer((c) => (c.path === '/me' && c.token === 'saved' ? { status: 200, body: ME } : { status: 401, body: { error: 'unauthorized' } }));
    await restoreSession();
    expect(calls.map((c) => `${c.method} ${c.path}`)).toEqual(['GET /me']);
    expect(useSession.getState()).toMatchObject({ status: 'ready', token: 'saved' });
  });

  it('저장된 토큰이 무효면 새 게스트를 만든다', async () => {
    await SecureStore.setItemAsync('movestack.token', 'old');
    fakeServer((c) => (c.path === '/me' ? { status: 401, body: { error: 'unauthorized' } } : { status: 201, body: { token: 'new', me: ME } }));
    expect(await ensureGuest()).toBe('new');
    expect(await SecureStore.getItemAsync('movestack.token')).toBe('new');
  });

  it('서버에 닿지 못하면 null과 offline. 나중에 다시 부르면 다시 시도한다', async () => {
    fakeServer(() => 'offline');
    expect(await ensureGuest()).toBeNull();
    expect(useSession.getState().status).toBe('offline');
    fakeServer(() => ({ status: 201, body: { token: 't2', me: ME } }));
    expect(await ensureGuest()).toBe('t2');
  });

  it('내 정보 바꾸기는 토큰과 함께 PATCH /me', async () => {
    const calls = fakeServer((c) => (c.path === '/auth/guest' ? { status: 201, body: { token: 't1', me: ME } } : { status: 200, body: { ...ME, rankOptIn: false } }));
    expect(await updateMe({ rankOptIn: false })).toMatchObject({ rankOptIn: false });
    expect(calls.at(-1)).toMatchObject({ method: 'PATCH', path: '/me', token: 't1', body: { rankOptIn: false } });
  });
});

describe('기기에 저장하는 설정', () => {
  it('설정의 켜고 끄기를 저장한다', async () => {
    setPref('mirror', false);
    const saved = JSON.parse((await AsyncStorage.getItem('movestack.prefs'))!);
    expect(saved.state.mirror).toBe(false);
  });

  it('언어는 직접 골랐을 때만 저장해 다음 실행에 쓴다', async () => {
    await AsyncStorage.setItem('movestack.lang', JSON.stringify({ state: { lang: 'en', chosen: false }, version: 0 }));
    await useLang.persist.rehydrate();
    expect(useLang.getState().lang).toBe('ko');
    await AsyncStorage.setItem('movestack.lang', JSON.stringify({ state: { lang: 'en', chosen: true }, version: 0 }));
    await useLang.persist.rehydrate();
    expect(useLang.getState().lang).toBe('en');
    useLang.setState({ lang: 'ko', chosen: false });
  });
});
