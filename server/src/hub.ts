import type { WebSocket } from 'ws';

import type { Kv } from './kv';

/**
 * 로비 WebSocket 모음. 방 알림은 Key Value로 발행되고(rooms.ts publish), 인스턴스마다 하나씩 구독해 자기 연결에 넘긴다.
 * 그래서 API 인스턴스를 늘려도 같은 방의 사람들이 서로 다른 인스턴스에 붙어 있어도 된다.
 */
export function createHub(kv: Kv) {
  const sockets = new Map<string, Set<WebSocket>>();
  const sub = kv.duplicate();
  sub.on('error', () => undefined);
  void sub.psubscribe('room:*:events').catch(() => undefined);
  sub.on('pmessage', (_pattern: string, channel: string, message: string) => {
    const code = channel.split(':')[1] ?? '';
    for (const ws of sockets.get(code) ?? []) if (ws.readyState === 1) ws.send(message);
  });

  return {
    add(code: string, ws: WebSocket) {
      let set = sockets.get(code);
      if (!set) sockets.set(code, (set = new Set()));
      set.add(ws);
    },
    remove(code: string, ws: WebSocket) {
      const set = sockets.get(code);
      set?.delete(ws);
      if (set && !set.size) sockets.delete(code);
    },
    /** 서버를 닫을 때: 연결을 "서비스 재시작"(1012)으로 닫아 앱이 다시 잇게 한다 */
    async close() {
      for (const set of sockets.values()) for (const ws of set) ws.close(1012, 'restart');
      sockets.clear();
      sub.disconnect();
    },
    count: () => [...sockets.values()].reduce((n, s) => n + s.size, 0),
  };
}

export type Hub = ReturnType<typeof createHub>;
