import { API_URL } from '@/config';

/** 서버가 돌려준 오류 (error는 서버의 오류 코드, 예: bad_name, room_full) */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`${status} ${code}`);
  }
}

/** 서버에 닿지 못함 (연결 없음, 시간 초과) */
export class OfflineError extends Error {}

type Options = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  /** 연결 문제와 5xx, 429일 때 다시 시도할 횟수. 같은 요청을 두 번 받아도 괜찮은 요청만 (GET, 고유 키가 있는 POST) */
  retries?: number;
  timeoutMs?: number;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** API 요청. 실패하면 ApiError(서버가 거절) 또는 OfflineError(닿지 못함) */
export async function api<T>(path: string, { method = 'GET', body, token, retries = method === 'GET' ? 2 : 0, timeoutMs = 8000 }: Options = {}): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers: { ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: ctrl.signal,
      });
    } catch {
      clearTimeout(timer);
      if (attempt < retries) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      throw new OfflineError();
    }
    clearTimeout(timer);
    if (res.ok) return (res.status === 204 ? undefined : await res.json()) as T;
    if ((res.status >= 500 || res.status === 429) && attempt < retries) {
      await sleep(400 * 2 ** attempt);
      continue;
    }
    const code = await res
      .json()
      .then((j: { error?: string }) => j.error ?? 'error')
      .catch(() => 'error');
    throw new ApiError(res.status, code);
  }
}
