/**
 * 방과 로비 (앱): 방 상태를 로비와 배틀 결과 모양으로 바꾸기, 방 만들기와 들어가기, 시작 알림, 시계 차이.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { createRoom, joinRoom, leaveRoom, startRound, useRoom } from '@/api/room';
import { resetSession, useSession } from '@/api/session';
import { lobbyView, resultView } from '@/components/liveRoom';
import { useToast } from '@/components/Overlay';
import { API_URL } from '@/config';
import { setStackReader } from '@/nav/actions';
import { charts } from '@shared/data';
import type { RoomMember, RoomState, ServerMessage } from '@shared/room';

const mockRouter = jest.requireMock<{ router: Record<'push' | 'replace' | 'dismissTo', jest.Mock> }>('expo-router').router;
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() } }));

const member = (over: Partial<RoomMember>): RoomMember => ({ userId: 'x', name: '?', host: false, ready: false, online: true, inRound: false, score: null, bestCombo: null, stars: null, grades: null, ...over });
const room = (members: RoomMember[], over: Partial<RoomState> = {}): RoomState => ({ code: 'K7Q2MX', songId: 'a', level: 2, mode: 'score', status: 'open', maxPlayers: 4, startAt: null, members, ...over });

describe('로비 모양', () => {
  const members = [member({ userId: 'h', name: '도윤', host: true, ready: true }), member({ userId: 'me', name: '게스트 4821' }), member({ userId: 'j', name: '지우', ready: true })];

  it('방장 화면: 나는 "나", 아직 준비하지 않은 사람 안내, 시작하기', () => {
    const v = lobbyView(room([member({ userId: 'me', name: '게스트 1', host: true, ready: true }), member({ userId: 'd', name: '도윤' }), member({ userId: 'j', name: '지우', ready: true })]), 'me');
    expect(v.players.map((p) => [p.p.name, p.status, p.ready])).toEqual([
      ['나', '방장, 준비 완료', true],
      ['도윤', '자리 잡는 중', false],
      ['지우', '준비 완료', true],
    ]);
    expect([v.host, v.cta, v.note]).toEqual([true, '시작하기', '도윤이 자리를 잡는 중입니다. 지금 시작하면 2명으로 진행됩니다']);
    expect(lobbyView(room([member({ userId: 'me', name: '게스트 1', host: true, ready: true }), member({ userId: 'z', name: '지우' })]), 'me').note).toBe('지우가 자리를 잡는 중입니다. 지금 시작하면 1명으로 진행됩니다');
  });

  it('게스트 화면: 준비됐어요, 방장 이름이 든 안내', () => {
    const v = lobbyView(room(members), 'me');
    expect([v.host, v.cta, v.note]).toEqual([false, '준비됐어요', '준비됐어요를 누르면 방장 도윤이 시작할 수 있습니다']);
    expect(v.players[1]).toMatchObject({ status: '게스트, 준비 중', ready: false });
  });
});

describe('배틀 결과 모양', () => {
  const demo = charts.levels['Lv 2'].map((b) => b.demoGrade ?? 'a').join('');
  const perfect = 'a'.repeat(demo.length);

  it('점수 순, 같으면 최고 콤보 순. 결과를 아직 안 낸 사람은 빠진다. 1위와 갈린 무브를 찾는다', () => {
    const s = room(
      [
        member({ userId: 'h', name: '도윤', host: true, inRound: true, score: 4700, bestCombo: 3, stars: 4, grades: demo }),
        member({ userId: 'me', name: '게스트', inRound: true, score: 4700, bestCombo: 5, stars: 4, grades: demo }),
        member({ userId: 'j', name: '지우', inRound: true, score: 6000, bestCombo: 25, stars: 5, grades: perfect }),
        member({ userId: 'w', name: '하린', inRound: true }),
      ],
      { status: 'playing' },
    );
    const v = resultView(s, 'me');
    expect(v.ranked.map((r) => [r.p.name, r.score, r.combo, r.me])).toEqual([
      ['지우', 6000, 25, false],
      ['나', 4700, 5, true],
      ['도윤', 4700, 3, false],
    ]);
    expect([v.winner?.p.name, v.sub, v.hostName]).toEqual(['지우', '예시 곡 A, Lv 2, 점수 배틀', '도윤']);
    expect(v.ranks).toEqual([1, 2, 3]);
    // 점수와 최고 콤보가 모두 같으면 같은 순위
    const tie = resultView(room([member({ userId: 'a', inRound: true, score: 4700, bestCombo: 5 }), member({ userId: 'me', inRound: true, score: 4700, bestCombo: 5 })], { status: 'finished' }), 'me');
    expect(tie.ranks).toEqual([1, 1]);
    // 데모 판정에서 놓친 점프 턴(후렴, 파워)과 어긋난 무브가 가장 큰 차이
    expect(v.tip).toMatch(/^점프 턴과 .+에서 점수 차이가 났습니다$/);
  });
});

/** 흉내 낸 서버와 WebSocket */
type Reply = { status: number; body?: unknown };
function fakeServer(handler: (method: string, path: string) => Reply) {
  (global.fetch as jest.Mock).mockImplementation(async (url: string, init: RequestInit = {}) => {
    const r = handler(init.method ?? 'GET', url.replace(API_URL, ''));
    return { ok: r.status < 400, status: r.status, json: async () => r.body };
  });
}
class FakeSocket {
  static last: FakeSocket | null = null;
  readyState = 0;
  sent: unknown[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  constructor(readonly url: string) {
    FakeSocket.last = this;
  }
  send(m: string) {
    this.sent.push(JSON.parse(m));
  }
  close() {
    this.readyState = 3;
    this.onclose?.();
  }
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  receive(m: ServerMessage) {
    this.onmessage?.({ data: JSON.stringify(m) });
  }
}

const ME = { id: 'me', name: '게스트 1', rankOptIn: true };
const guestReply = (path: string): Reply | null => (path === '/auth/guest' ? { status: 201, body: { token: 't1', me: ME } } : null);

describe('방 만들기, 들어가기, 시작', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await resetSession();
    await AsyncStorage.clear();
    await leaveRoom();
    (global as unknown as { WebSocket: unknown }).WebSocket = FakeSocket;
    mockRouter.push.mockClear();
    useToast.getState().hide();
  });
  afterEach(() => jest.useRealTimers());

  it('방을 만들면 로비 WebSocket에 붙어 인증하고, ping으로 시계 차이를 잰다', async () => {
    fakeServer((m, p) => guestReply(p) ?? { status: 201, body: room([member({ userId: 'me', name: '게스트 1', host: true, ready: true })]) });
    expect(await createRoom({ songId: 'a', level: 2, maxPlayers: 4 })).toBe(true);
    expect(useRoom.getState().code).toBe('K7Q2MX');
    const ws = FakeSocket.last!;
    expect(ws.url).toBe(`${API_URL.replace(/^http/, 'ws')}/rooms/K7Q2MX/ws`);
    ws.open();
    expect(ws.sent[0]).toEqual({ t: 'auth', token: 't1' });
    jest.advanceTimersByTime(1000);
    const ping = ws.sent.find((m) => (m as { t: string }).t === 'ping') as { c: number };
    // 서버 시계가 이 기기보다 5초 빠르고, 왕복 0ms
    ws.receive({ t: 'pong', c: ping.c, s: ping.c + 5000 });
    expect(Math.round(useRoom.getState().offset)).toBe(5000 - Math.round((Date.now() - ping.c) / 2));
  });

  it('없는 방, 꽉 찬 방은 알림 띠. 서버에 닿지 못하면 offline (예시 로비로)', async () => {
    fakeServer((m, p) => guestReply(p) ?? { status: 404, body: { error: 'room_not_found' } });
    expect(await joinRoom('ZZZZZZ')).toBe(false);
    expect(useToast.getState().message).toBe('방을 찾을 수 없어요');
    fakeServer((m, p) => guestReply(p) ?? { status: 409, body: { error: 'room_full' } });
    expect(await joinRoom('ZZZZZZ')).toBe(false);
    expect(useToast.getState().message).toBe('방이 가득 찼어요');
    await resetSession();
    (global.fetch as jest.Mock).mockImplementation(() => Promise.reject(new TypeError('offline')));
    expect(await joinRoom('ZZZZZZ')).toBe('offline');
  });

  it('시작 알림을 받으면 참가자는 로비에서 배틀 플레이로 (시작 시각은 이 기기 시계로 바꿔 둔다)', async () => {
    fakeServer((m, p) => guestReply(p) ?? { status: 200, body: room([member({ userId: 'h', name: '도윤', host: true, ready: true }), member({ userId: 'me', name: '게스트 1' })]) });
    await joinRoom('K7Q2MX');
    const ws = FakeSocket.last!;
    ws.open();
    setStackReader(() => ['home', 'nci', 'blb']);
    useRoom.setState({ offset: 2000 });
    const startAt = Date.now() + 5000;
    ws.receive({ t: 'start', startAt, players: ['h', 'me'] });
    expect(useRoom.getState().startAt).toBe(startAt - 2000);
    expect(mockRouter.push).toHaveBeenCalledWith('/bpl');
    expect(useToast.getState().message).toBe('3초 뒤 시작합니다');
    // 같은 시작을 방 상태로 또 받아도 한 번만 넘어간다
    ws.receive({ t: 'state', state: room([member({ userId: 'h', host: true, ready: true, inRound: true }), member({ userId: 'me', inRound: true })], { status: 'playing', startAt }) });
    expect(mockRouter.push).toHaveBeenCalledTimes(1);
  });

  it('참가자가 아니면 시작해도 로비에 남는다. 방장은 시작 응답으로 바로 넘어간다', async () => {
    fakeServer((m, p) => guestReply(p) ?? (p.endsWith('/start') ? { status: 200, body: { startAt: Date.now() + 3000, players: ['me'] } } : { status: 201, body: room([member({ userId: 'me', host: true, ready: true })]) }));
    await createRoom({ songId: 'a', level: 2, maxPlayers: 2 });
    FakeSocket.last!.open();
    setStackReader(() => ['blb']);
    FakeSocket.last!.receive({ t: 'start', startAt: Date.now() + 3000, players: ['someone-else'] });
    expect(mockRouter.push).not.toHaveBeenCalled();
    await startRound();
    expect(mockRouter.push).toHaveBeenCalledWith('/bpl');
    expect(useSession.getState().me?.id).toBe('me');
  });

  it('연결이 끊기면 알림 띠를 한 번 띄우고 다시 잇는다', async () => {
    fakeServer((m, p) => guestReply(p) ?? { status: 201, body: room([member({ userId: 'me', host: true, ready: true })]) });
    await createRoom({ songId: 'a', level: 2, maxPlayers: 2 });
    const first = FakeSocket.last!;
    first.open();
    first.close();
    expect(useToast.getState().message).toBe('연결이 끊겼어요. 다시 잇는 중');
    jest.advanceTimersByTime(600);
    expect(FakeSocket.last).not.toBe(first);
  });
});
