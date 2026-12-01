/**
 * 화면 이동과 버튼 동작. design/data/screens.json의 버튼 `to` 값을 그대로 받아 처리한다.
 * - 화면 키: 그 화면으로 간다 (이미 스택에 있으면 그 화면까지 돌아간다)
 * - home, my, upl, pub: 역할과 기록 여부에 따라 대상이 바뀐다
 * - start, startB, accept, fixStart, cre: 플레이 시작, 1대1 도전 받기, 역할 바꾸기
 * - t0~t31: 알림 띠 (문구는 screens.json의 "알림 띠: ...")
 * - 나머지(lgN, sheet, rk0, cs1 같은 것)는 화면 안 상태라 화면이 직접 처리한다
 */
import { router, type Href } from 'expo-router';

import type { TabKey } from '@/components/Icons';
import { toast } from '@/components/Overlay';
import { screenByKey, screens } from '@/data/design';
import { app } from '@/state/app';

import { isScreenKey, type ScreenKey } from './screenKeys';
import { systemAction } from './system';

export const BACK_LABEL = '< (뒤로)';

/** 알림 띠 문구: screens.json의 toName "알림 띠: ..."에서 읽는다 */
export const TOASTS: Record<string, string> = Object.fromEntries(
  screens.flatMap((s) => s.buttons.filter((b) => /^t\d+$/.test(b.to)).map((b) => [b.to, b.toName.replace(/^알림 띠: /, '')])),
);

/** 화면 안에서 처리하는 동작 (시트, 화면 안 탭, 자판) */
export const isLocalAction = (to: string) => /^(lgN|lgX|sheet|sheetX|keypad|rkC|rk\d+|rc\d+|st\d|cs\d|mt\d)$/.test(to);

// 지금 스택의 화면 이름. 루트 레이아웃이 내비게이션 상태를 읽는 함수를 넣어 준다
let readStack: () => string[] = () => [];
export function setStackReader(fn: () => string[]) {
  readStack = fn;
}

type NavState = { routes: { name: string; state?: NavState }[] } | undefined;

/**
 * 내비게이션 상태에서 화면 스택의 이름들. expo-router는 앱의 Stack을 루트 경로 하나(__root) 아래에 두므로
 * 경로가 하나뿐이고 안에 상태가 있으면 그 안으로 내려간다.
 */
export function stackNames(state: NavState): string[] {
  let s = state;
  while (s && s.routes.length === 1 && s.routes[0]!.state) s = s.routes[0]!.state;
  return s?.routes.map((r) => r.name) ?? [];
}

/** 지금 맨 위 화면 이름 (방 시작 알림이 로비에 있을 때만 배틀로 넘어가게) */
export const readStackTop = () => readStack().at(-1);

const href = (k: ScreenKey, params?: Record<string, string>) =>
  (params ? { pathname: `/${k}`, params } : `/${k}`) as Href;

/** 역할과 상황에 따라 바뀌는 대상을 화면 키로 바꾼다 */
export function resolve(to: string): ScreenKey | null {
  const s = app();
  const creator = s.role === 'creator';
  switch (to) {
    case 'home':
      return creator ? 'nch' : 'home';
    case 'my':
      return creator ? 'smy' : s.hasRecord ? 'mfm' : 'nem';
    case 'upl':
      return creator ? 'cup' : 'nfc';
    case 'pub':
      return creator ? 'cpb' : 'nfr';
    case 'mchA':
    case 'mchB':
      return 'mch';
    case 'can':
      return s.failure === 'analysis' ? 'nrf' : 'can';
  }
  return isScreenKey(to) ? to : null;
}

/** 하단바 자리마다 가는 화면. 처음 쓰는 팬은 챌린지, 랭킹, MY가 빈 상태로 열린다 */
export function tabTarget(tab: TabKey): ScreenKey {
  const s = app();
  const creator = s.role === 'creator';
  const fresh = !creator && !s.hasRecord;
  switch (tab) {
    case 'home':
      return creator ? 'nch' : 'home';
    case 'challenge':
      return fresh ? 'nec' : 'sch';
    case 'dance':
      return 'song';
    case 'ranking':
      return fresh ? 'nef' : 'brk';
    case 'my':
      return creator ? 'smy' : s.hasRecord ? 'mfm' : 'nem';
  }
}

/** 하단바에서 지금 켜진 자리 */
export function activeTab(k: ScreenKey): TabKey | null {
  if (k === 'home' || k === 'nch') return 'home';
  if (k === 'sch' || k === 'nec') return 'challenge';
  if (k === 'brk' || k === 'nef') return 'ranking';
  if (k === 'mfm' || k === 'smy' || k === 'nem') return 'my';
  return null;
}

type Mode = 'push' | 'replace' | 'back';

/**
 * 화면으로 간다. 스택에 이미 있는 화면이면 그 화면까지 돌아가고(프로토타입처럼 같은 화면이 쌓이지 않게),
 * 없으면 push 또는 replace. back은 정해진 뒤로 대상으로 가며 없으면 지금 화면을 바꾼다.
 */
/** 화면을 떠날 때 정리: 실패 화면을 벗어나면 정상으로, 게스트 결과를 벗어나면 초대 상태를 끈다 */
function leaving(current: string | undefined) {
  const s = app();
  if (current === 'nfb' || current === 'nrf' || current === 'nru') s.set({ failure: 'none' });
  if (current === 'brg') s.set({ invited: false });
}

/**
 * 뒤로 돌아오면 안 되는 화면은 다음 화면으로 갈 때 기록에서 뺀다 (push 대신 replace).
 * - 처음 들어가는 길(소개 → 로그인 → 첫 실행 → 첫 판): 첫 판을 마치고 뒤로를 눌러도 첫 실행으로 돌아가지 않게
 * - 시작 전 확인과 자리 잡기 실패 → 플레이: 곡을 마친 뒤 결과에서 뒤로가 시작 전 확인으로 가지 않게 (무브 차트로)
 */
export const PASS_THROUGH: Partial<Record<ScreenKey, readonly ScreenKey[]>> = {
  nob: ['nlg'],
  nlg: ['mfr'],
  nle: ['mfr'],
  nsu: ['mfr'],
  mfr: ['play'],
  safe: ['play'],
  nfb: ['play'],
};

export function go(key: ScreenKey, mode: Mode = 'push', params?: Record<string, string>) {
  const s = app();
  const stack = readStack();
  const current = stack[stack.length - 1];
  leaving(current);
  if (mode === 'push' && current && PASS_THROUGH[current as ScreenKey]?.includes(key)) mode = 'replace';
  // 1대1 모드는 홈, 챌린지, 곡 고르기로 가면 끝난다
  if (s.duel && (key === 'home' || key === 'nch' || key === 'sch' || key === 'song')) s.set({ duel: false });

  if (mode === 'back' || (stack.includes(key) && !params)) router.dismissTo(href(key, params));
  else if (mode === 'replace') router.replace(href(key, params));
  else router.push(href(key, params));
}

/** 플레이 시작. 전신 인식 실패 상황이면 자리 잡기 실패 화면이 먼저 나온다 */
export function start(kind: 'play' | 'bpl' = 'play', force = false) {
  if (kind === 'play' && !force && app().failure === 'body') return go('nfb');
  go(kind);
}

/** 플레이가 끝나면 결과로. 1대1 모드면 도전 결과, 판정 불가 상황이면 판정 불가 결과, 게스트 배틀이면 게스트 결과 */
export function finishPlay(kind: 'play' | 'bpl') {
  const s = app();
  const next: ScreenKey = kind === 'bpl' ? (s.invited ? 'brg' : 'brs') : s.duel ? 'mdu' : s.failure === 'unjudged' ? 'nru' : 'result';
  const first = kind === 'play' && !s.hasRecord;
  s.set({ duel: false, ...(first ? { hasRecord: true } : {}) });
  go(next, 'replace');
  if (first) toast('첫 기록이 생겨 챌린지, 랭킹, MY가 채워집니다', { keepOnNavigate: true });
}

/** 팬 화면과 크리에이터 화면 바꾸기 */
export function toggleRole() {
  const creator = app().role === 'creator';
  app().set({ role: creator ? 'fan' : 'creator', duel: false });
  go(creator ? 'home' : 'nch', 'replace');
}

/** 화면에 정해진 뒤로 대상 (screens.json의 "< (뒤로)" 버튼) */
export function backTarget(k: ScreenKey): string | null {
  return screenByKey[k]?.buttons.find((b) => b.label === BACK_LABEL)?.to ?? null;
}

/**
 * 뒤로. 들어온 화면이 있으면 그 화면으로 돌아간다 (< 버튼과 Android 뒤로 키 모두).
 * 링크로 바로 들어와 이전 화면이 없을 때만 screens.json에 적힌 뒤로 대상으로 바꾼다.
 * 대상이 화면 안 상태(시트 닫기)면 false를 돌려 화면이 처리하게 한다
 */
export function back(k: ScreenKey): boolean {
  const to = backTarget(k);
  if (to && isLocalAction(to)) return false;
  const stack = readStack();
  if (stack.length > 1 && stack[stack.length - 1] === k) {
    leaving(k);
    router.back();
    return true;
  }
  const key = to ? resolve(to) : null;
  if (!key) return false;
  go(key, 'replace');
  return true;
}

/**
 * 배틀에서 나가기 (배틀 결과의 뒤로). 판이 끝났으니 로비에 멈추지 않고 배틀을 시작한 화면(로비 앞)으로 돌아간다.
 * 로비가 스택에 없으면(링크로 바로 연 결과 화면) 보통 뒤로와 같다
 */
export function exitBattle(k: ScreenKey) {
  const stack = readStack();
  const lobby = Math.max(stack.lastIndexOf('blb'), stack.lastIndexOf('blbg'));
  const before = lobby > 0 ? stack[lobby - 1] : undefined;
  if (before && isScreenKey(before)) {
    leaving(k);
    router.dismissTo(href(before));
    return;
  }
  back(k);
}

/**
 * 버튼 하나를 누른다. 처리했으면 true, 화면 안 상태라 화면이 처리해야 하면 false.
 */
export function press(to: string, opts: { back?: boolean } = {}): boolean {
  if (isLocalAction(to)) return false;
  if (to === 'start') return start(), true;
  if (to === 'startB') return start('bpl'), true;
  if (to === 'accept') {
    app().set({ duel: true });
    go('chart');
    return true;
  }
  if (to === 'fixStart') {
    app().set({ failure: 'none' });
    start('play', true);
    return true;
  }
  if (to === 'cre') return toggleRole(), true;
  if (systemAction(to)) return true;
  const message = TOASTS[to];
  if (message) return toast(message), true;
  const key = resolve(to);
  if (!key) return false;
  if (to === 'mchA' || to === 'mchB') go(key, 'push', { tab: to === 'mchA' ? '0' : '1' });
  else go(key, opts.back ? 'back' : 'push');
  return true;
}
