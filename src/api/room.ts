import { create } from 'zustand';

import { toast } from '@/components/Overlay';
import { API_URL } from '@/config';
import { go, readStackTop } from '@/nav/actions';
import type { RoomMember, RoomState, ServerMessage } from '@shared/room';

import { api, ApiError, OfflineError } from './client';
import { ensureGuest, useSession } from './session';

type RoomStore = {
  /** 들어가 있는 방 (없으면 로비와 배틀 화면은 예시 데이터) */
  code: string | null;
  state: RoomState | null;
  /** 서버 시각 - 이 기기 시각 (ms). 로비 WebSocket ping으로 잰다 */
  offset: number;
  /** 이번 판 시작 시각 (이 기기 시계, epoch ms) */
  startAt: number | null;
  connected: boolean;
};

export const useRoom = create<RoomStore>(() => ({ code: null, state: null, offset: 0, startAt: null, connected: false }));

const LOBBY_SCREENS = ['blb', 'blbg'];
const MESSAGES: Record<string, string> = { room_not_found: '방을 찾을 수 없어요', room_full: '방이 가득 찼어요' };

/** 방 오류를 알림 띠로. 서버에 닿지 못했으면 false (예시 로비로 계속) */
function report(err: unknown): false {
  if (err instanceof ApiError && MESSAGES[err.code]) toast(MESSAGES[err.code]!);
  return false;
}

/** 내 정보 (방의 멤버 중 나) */
export const myMember = (s: RoomState | null) => s?.members.find((m) => m.userId === useSession.getState().me?.id) ?? null;

let socket: WebSocket | null = null;
let bestRtt = Infinity;
let retry = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let warned = false;

let handledStart = 0;

/**
 * 시작 알림 (WebSocket start, 방장의 시작 응답, 시작 알림을 놓친 뒤 받은 방 상태 중 먼저 오는 것).
 * 이번 판 참가자이고 로비에 있으면 배틀 플레이로 간다. 같은 시작은 한 번만.
 */
function handleStart(serverStartAt: number, players: string[]) {
  const me = useSession.getState().me?.id;
  useRoom.setState({ startAt: serverStartAt - useRoom.getState().offset });
  if (handledStart === serverStartAt || !me || !players.includes(me) || !LOBBY_SCREENS.includes(readStackTop() ?? '')) return;
  handledStart = serverStartAt;
  toast('3초 뒤 시작합니다', { keepOnNavigate: true });
  go('bpl');
}

function onMessage(msg: ServerMessage) {
  const st = useRoom.getState();
  if (msg.t === 'state') {
    useRoom.setState({ state: msg.state });
    const s = msg.state;
    // 시작 알림을 놓쳤어도 방이 막 시작됐으면 따라간다
    if (s.status === 'playing' && s.startAt != null && s.startAt - st.offset > Date.now() - 2000) {
      handleStart(
        s.startAt,
        s.members.filter((m) => m.inRound).map((m) => m.userId),
      );
    }
  } else if (msg.t === 'pong') {
    // 가장 빨리 돌아온 ping으로 시계 차이를 잰다
    const now = Date.now();
    const rtt = now - msg.c;
    if (rtt < bestRtt) {
      bestRtt = rtt;
      useRoom.setState({ offset: msg.s - (msg.c + rtt / 2) });
    }
  } else if (msg.t === 'start') {
    handleStart(msg.startAt, msg.players);
  } else if (msg.t === 'error') {
    report(new ApiError(403, msg.code));
    closeSocket();
  }
}

function connect() {
  const { code } = useRoom.getState();
  const token = useSession.getState().token;
  if (!code || !token || socket) return;
  const ws = new WebSocket(`${API_URL.replace(/^http/, 'ws')}/rooms/${code}/ws`);
  socket = ws;
  ws.onopen = () => {
    retry = 0;
    warned = false;
    bestRtt = Infinity;
    useRoom.setState({ connected: true });
    ws.send(JSON.stringify({ t: 'auth', token }));
    // 시계 맞추기: 0.2초 간격으로 다섯 번
    for (let i = 0; i < 5; i++) setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'ping', c: Date.now() })), i * 200);
  };
  ws.onmessage = (e) => {
    try {
      onMessage(JSON.parse(String(e.data)) as ServerMessage);
    } catch {
      // 알 수 없는 메시지는 버린다
    }
  };
  ws.onclose = () => {
    if (socket === ws) socket = null;
    useRoom.setState({ connected: false });
    // 방에 있는 동안은 간격을 늘려 가며 다시 잇는다 (배포 중 인스턴스 교체, 잠깐의 연결 끊김)
    if (!useRoom.getState().code) return;
    if (!warned) {
      warned = true;
      toast('연결이 끊겼어요. 다시 잇는 중');
    }
    clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, Math.min(8000, 500 * 2 ** retry++));
  };
}

function closeSocket() {
  clearTimeout(retryTimer);
  const ws = socket;
  socket = null;
  ws?.close();
}

function enter(state: RoomState) {
  closeSocket();
  useRoom.setState({ code: state.code, state, startAt: null });
  connect();
  return true;
}

/** 방 만들기. 서버에 닿지 못하면 false (예시 로비로 계속) */
export async function createRoom(opts: { songId: string; level: number; maxPlayers: number }): Promise<boolean> {
  const token = await ensureGuest();
  if (!token) return false;
  try {
    return enter(await api<RoomState>('/rooms', { method: 'POST', token, body: opts }));
  } catch (err) {
    return report(err);
  }
}

/** 방에 들어가기 (코드 입력, 방 링크). 없는 방이나 꽉 찬 방은 알림 띠 */
export async function joinRoom(code: string, name?: string): Promise<boolean | 'offline'> {
  const token = await ensureGuest();
  if (!token) return 'offline';
  try {
    return enter(await api<RoomState>(`/rooms/${code}/join`, { method: 'POST', token, body: name ? { name } : {} }));
  } catch (err) {
    if (err instanceof OfflineError) return 'offline';
    return report(err);
  }
}

/** 방 정보 (방 초대 화면). 닿지 못하거나 없으면 null */
export async function fetchRoom(code: string): Promise<RoomState | null> {
  try {
    return await api<RoomState>(`/rooms/${code}`);
  } catch (err) {
    if (err instanceof ApiError) report(err);
    return null;
  }
}

async function action(path: string, body?: object) {
  const { code } = useRoom.getState();
  const token = await ensureGuest();
  if (!code || !token) return;
  try {
    await api(`/rooms/${code}/${path}`, { method: 'POST', token, body });
  } catch (err) {
    report(err);
  }
}

export const setReady = (ready: boolean) => action('ready', { ready });

/** 시작 (방장). 응답의 시작 시각으로 바로 넘어간다 (WebSocket이 늦거나 끊겨도) */
export async function startRound() {
  const { code } = useRoom.getState();
  const token = await ensureGuest();
  if (!code || !token) return;
  try {
    const r = await api<{ startAt: number; players: string[] }>(`/rooms/${code}/start`, { method: 'POST', token });
    handleStart(r.startAt, r.players);
  } catch (err) {
    report(err);
  }
}
export const againRound = () => action('again');

/** 방에서 나간다 (로비와 배틀 결과에서 뒤로) */
export async function leaveRoom() {
  const { code } = useRoom.getState();
  if (!code) return;
  useRoom.setState({ code: null, state: null, startAt: null });
  closeSocket();
  const token = useSession.getState().token;
  if (token) await api(`/rooms/${code}/leave`, { method: 'POST', token }).catch(() => undefined);
}

/** 이번 판 참가자인가 */
export const inRound = (m: RoomMember | null) => !!m?.inRound;
