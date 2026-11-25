import type { RecordInput } from '@shared/records';

import { api, ApiError, OfflineError } from './client';
import { ensureGuest } from './session';
import { loadJson, saveJson } from './storage';

const QUEUE_KEY = 'movestack.pendingRecords';

/** 앱이 만드는 고유 키 (같은 기록을 다시 보내도 서버에 하나만 남는다) */
export function newClientKey(): string {
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${Date.now().toString(36)}-${hex()}${hex()}${hex()}`;
}

let flushing: Promise<number> | null = null;

/**
 * 올리지 못한 기록을 차례로 보낸다. 서버가 받으면 대기열에서 지우고, 연결이 없으면 남겨 둔다.
 * 서버가 모양이 틀렸다고 거절한 기록(400)은 다시 보내도 같으니 버린다. 남은 기록 수를 돌려준다.
 */
export function flushRecords(): Promise<number> {
  flushing ??= (async () => {
    try {
      let queue = (await loadJson<RecordInput[]>(QUEUE_KEY)) ?? [];
      if (!queue.length) return 0;
      const token = await ensureGuest();
      if (!token) return queue.length;
      while (queue.length) {
        const rec = queue[0]!;
        try {
          await api('/records', { method: 'POST', token, body: rec, retries: 1 });
        } catch (err) {
          if (err instanceof OfflineError || (err instanceof ApiError && (err.status >= 500 || err.status === 429 || err.status === 401))) break;
        }
        queue = queue.slice(1);
        await saveJson(QUEUE_KEY, queue);
      }
      return queue.length;
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}

/** 한 판의 기록을 대기열에 넣고 보낸다. 다 보냈으면 true, 연결이 없어 남았으면 false */
export async function submitRecord(rec: RecordInput): Promise<boolean> {
  const queue = (await loadJson<RecordInput[]>(QUEUE_KEY)) ?? [];
  // 기기에 쌓아 두는 기록은 최근 50판까지
  await saveJson(QUEUE_KEY, [...queue.filter((q) => q.clientKey !== rec.clientKey), rec].slice(-50));
  await flushing;
  return (await flushRecords()) === 0;
}

/** 대기열에 남은 기록 (테스트와 개발 메뉴용) */
export const pendingRecords = async () => (await loadJson<RecordInput[]>(QUEUE_KEY)) ?? [];
