import { create } from 'zustand';

import { usePrefs } from '@/state/prefs';
import type { Me } from '@shared/user';

import { api, ApiError } from './client';
import { loadToken, saveToken } from './storage';

type Session = {
  token: string | null;
  me: Me | null;
  /** none: 아직 없음, loading: 만드는 중, ready: 서버와 연결됨, offline: 서버에 닿지 못함 (예시 데이터로 계속) */
  status: 'none' | 'loading' | 'ready' | 'offline';
};

export const useSession = create<Session>(() => ({ token: null, me: null, status: 'none' }));

let pending: Promise<string | null> | null = null;

/**
 * 게스트 세션을 준비하고 토큰을 돌려준다. 저장된 토큰이 있으면 그것을 쓰고, 없거나 무효면 새 게스트를 만든다.
 * 서버에 닿지 못하면 null (앱은 예시 데이터로 계속 돈다). 여러 곳에서 동시에 불러도 한 번만 만든다.
 */
export function ensureGuest(): Promise<string | null> {
  const s = useSession.getState();
  if (s.status === 'ready' && s.token) return Promise.resolve(s.token);
  pending ??= (async () => {
    useSession.setState({ status: 'loading' });
    try {
      const saved = await loadToken();
      if (saved) {
        try {
          const me = await api<Me>('/me', { token: saved });
          useSession.setState({ token: saved, me, status: 'ready' });
          return saved;
        } catch (err) {
          // 토큰이 무효(사용자 없음, 서명 바뀜)면 새 게스트로. 연결 문제면 저장된 토큰을 그대로 둔다
          if (!(err instanceof ApiError && err.status === 401)) throw err;
        }
      }
      const { token, me } = await api<{ token: string; me: Me }>('/auth/guest', { method: 'POST', body: { rankOptIn: usePrefs.getState().rankName } });
      await saveToken(token);
      useSession.setState({ token, me, status: 'ready' });
      return token;
    } catch {
      useSession.setState({ status: 'offline' });
      return null;
    } finally {
      pending = null;
    }
  })();
  return pending;
}

/**
 * 앱을 열 때: 저장된 게스트가 있으면 이어 쓴다. 없으면 만들지 않는다
 * (게스트는 "가입 없이 둘러보기"를 누르거나, 기록 올리기나 방처럼 서버가 필요할 때 만든다)
 */
export async function restoreSession(): Promise<void> {
  if (useSession.getState().status !== 'none') return;
  if (await loadToken()) await ensureGuest();
}

/** 내 정보 바꾸기 (전체 랭킹 참여, 이름). 연결이 없으면 다음에 다시 맞춘다 */
export async function updateMe(patch: Partial<Pick<Me, 'name' | 'rankOptIn'>>): Promise<Me | null> {
  const token = await ensureGuest();
  if (!token) return null;
  try {
    const me = await api<Me>('/me', { method: 'PATCH', token, body: patch });
    useSession.setState({ me });
    return me;
  } catch {
    return null;
  }
}

/** 테스트와 로그아웃용: 세션을 비운다 */
export async function resetSession() {
  pending = null;
  await saveToken(null);
  useSession.setState({ token: null, me: null, status: 'none' });
}
