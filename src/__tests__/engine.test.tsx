/**
 * 3단계 플레이 엔진 테스트: 차트 만들기와 전환 검사(원본과 비교), 박 시계, 타임라인, 아바타 자세,
 * 그리고 엔진으로 끝까지 돌린 한 판 (예시 곡 A Lv 2는 4,700점, 별 4개).
 */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import fs from 'fs';
import path from 'path';
import type { ReactElement } from 'react';

import { pendingRecords } from '@/api/records';
import { useToast } from '@/components/Overlay';
import { charts, moves, type LevelKey } from '@/data/design';
import { SONGS, songBlocks, withoutPower } from '@/data/songs';
import { PlayClock, WAIT_MS, type AudioLike } from '@/engine/clock';
import { gen } from '@shared/gen';
import { summarize } from '@/engine/result';
import { hardToRead, judgeDemo, practiceTimeline, songTimeline, varyDemo } from '@/engine/timeline';
import { badTransitions, checkTransition, levelRuleProblems } from '@shared/transitions';
import { livePose } from '@/figures/dance';
import { Dancer } from '@/figures/Dancer';
import { IDLE, poseOf } from '@/figures/pose';
import { useApp } from '@/state/app';
import { DEFAULT_PREFS, usePrefs } from '@/state/prefs';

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

const mockRouter = jest.requireMock<{ router: Record<'push' | 'replace' | 'dismissTo', jest.Mock> }>('expo-router').router;

type CoreBlock = { k: string; len: number; at: number; sec: number; g: string };
type Core = { gen: (seed: number, lv: number) => CoreBlock[]; POSE: Record<string, number[]>; INFO: Record<string, [string, number, string]> };
const TOOLS = path.join(__dirname, '../../design/design/tools');
const CORE = new Function(fs.readFileSync(path.join(TOOLS, 'move-stack-build.js'), 'utf8') + '\nreturn CORE;')()() as Core;
const SECTION_NAMES = ['인트로', '벌스', '후렴', '아웃트로'];

describe('차트 만들기 gen()은 원본과 같다', () => {
  const cases: [number, 1 | 2 | 3][] = [];
  for (const seed of [1, 7, 42, 297, 2683, 19530]) for (const lv of [1, 2, 3] as const) cases.push([seed, lv]);
  it.each(cases)('seed %d, Lv %d', (seed, lv) => {
    const want = CORE.gen(seed, lv).map((b) => ({ at: b.at, beats: b.len, move: b.k, section: SECTION_NAMES[b.sec], demoGrade: b.g }));
    expect(gen(seed, lv)).toEqual(want);
  });
});

describe('전환 검사는 원본 transition-check.mjs와 같다', () => {
  // 원본 검사기의 state()와 check()만 떼어 CORE의 자세로 돌린다
  const src = fs.readFileSync(path.join(TOOLS, 'transition-check.mjs'), 'utf8');
  const body = src.slice(src.indexOf('const FLOOR'), src.indexOf('const chart=')).replace(/export /g, '');
  const original = new Function('POSE', 'INFO', `${body}\nreturn check;`)(CORE.POSE, CORE.INFO) as (a: string, b: string, len: number) => string[];

  it('무브 52종의 모든 연결 (1박, 2박)', () => {
    const diff: string[] = [];
    for (const a of moves) for (const b of moves) for (const len of [1, 2]) if (checkTransition(a.key, b.key, len).join() !== original(a.key, b.key, len).join()) diff.push(`${a.key}→${b.key}/${len}`);
    expect(diff).toEqual([]);
  });

  it.each(['Lv 1', 'Lv 2', 'Lv 3', 'Lv 4', 'Lv 5'] as LevelKey[])('예시 곡 A %s: 무리한 연결 0곳', (lv) => {
    expect(badTransitions(charts.levels[lv])).toEqual([]);
  });
});

describe('예시 곡 차트가 레벨별 기준을 지킨다 (README 무브 차트 만들기 규칙)', () => {
  const cases = SONGS.flatMap((s) => [1, 2, 3].map((lv) => [s.title, s.id, lv] as const));
  it.each(cases)('%s Lv %d', (_t, id, lv) => {
    const blocks = songBlocks(id, lv);
    expect(blocks.reduce((n, b) => n + b.beats, 0)).toBe(48);
    expect(badTransitions(blocks)).toEqual([]);
    expect(levelRuleProblems(blocks, lv)).toEqual([]);
  });

  it('곡 카드의 "무브 N종"은 Lv 2 차트의 무브 종류 수', () => {
    for (const s of SONGS) expect([s.id, new Set(songBlocks(s.id, 2).map((b) => b.move)).size]).toEqual([s.id, s.kinds]);
  });
});

/** 시계 테스트용 음원: 재생 위치를 손으로 움직인다 */
function fakeAudio(): AudioLike & { t: number; on: boolean; seeks: number[]; rates: number[]; pitch: (string | undefined)[] } {
  const a = {
    t: 0,
    on: false,
    seeks: [] as number[],
    rates: [] as number[],
    pitch: [] as (string | undefined)[],
    get playing() {
      return a.on;
    },
    get currentTime() {
      return a.t;
    },
    play: () => {
      a.on = true;
    },
    pause: () => {
      a.on = false;
    },
    seekTo: (s: number) => {
      a.seeks.push(s);
      a.t = s;
    },
    setPlaybackRate: (r: number, q?: string) => {
      a.rates.push(r);
      a.pitch.push(q);
    },
  };
  return a;
}

describe('박 시계', () => {
  const seg = [{ at: 0, song: 0, beats: 48 }];

  it('빠르기를 바꿔도 음높이는 그대로 (구간 연습 70%가 늘어진 소리로 들리지 않게)', () => {
    const a = fakeAudio();
    const c = new PlayClock({ bpm: 120, segments: seg, rate: 0.7, audio: a });
    c.start(0);
    c.setRate(0.85, 100);
    expect(a.rates).toEqual([0.7, 0.85]);
    expect(a.pitch).toEqual(['high', 'high']);
  });

  it('음원이 막히면 잠깐 기다렸다가 혼자 간다 (120 BPM은 0.5초에 1박)', () => {
    const c = new PlayClock({ bpm: 120, segments: seg });
    c.start(0);
    c.tick(WAIT_MS - 1);
    expect(c.beat(WAIT_MS - 1)).toBe(0);
    c.tick(WAIT_MS);
    expect(c.beat(WAIT_MS + 1000)).toBeCloseTo(2);
  });

  it('음원이 재생되면 재생 위치를 따른다: 작은 어긋남은 조금씩, 큰 어긋남은 한 번에', () => {
    const a = fakeAudio();
    const c = new PlayClock({ bpm: 120, segments: seg, audio: a });
    c.start(0);
    a.t = 0.05;
    c.tick(10); // 재생 시작: 음원 위치에서 출발
    expect(c.beat(10)).toBeCloseTo(0.1);
    // 1초 뒤 음원이 0.05초 늦다 → 조금만 당긴다
    a.t = 1.0;
    c.tick(1010);
    const b = c.beat(1010);
    expect(b).toBeLessThan(2.1);
    expect(b).toBeGreaterThan(2.0);
    // 음원이 0.5초 멈췄다 → 한 번에 맞춘다
    a.t = 1.2;
    c.tick(1710);
    expect(c.beat(1710)).toBeCloseTo(2.4);
  });

  it('일시정지하면 박이 멈추고, 다시 시작하면 그 자리에서 음원을 옮겨 이어 간다', () => {
    const a = fakeAudio();
    const c = new PlayClock({ bpm: 120, segments: seg, audio: a });
    c.start(0);
    c.tick(1);
    a.t = 2;
    c.tick(2001);
    c.pause(2001);
    expect(a.on).toBe(false);
    expect(c.beat(9000)).toBeCloseTo(4);
    c.resume(9000);
    expect(a.on).toBe(true);
    expect(a.seeks.at(-1)).toBeCloseTo(2);
    expect(c.beat(9500)).toBeCloseTo(5);
  });

  it('빠르기를 바꿔도 지금 박은 그대로이고, 그다음부터 느리게 간다', () => {
    const c = new PlayClock({ bpm: 120, segments: seg });
    c.start(0);
    c.tick(WAIT_MS);
    c.setRate(0.5, WAIT_MS + 1000);
    expect(c.beat(WAIT_MS + 1000)).toBeCloseTo(2);
    expect(c.beat(WAIT_MS + 2000)).toBeCloseTo(3);
  });

  it('구간 연습의 토막이 바뀌면 음원을 그 토막의 곡 위치로 옮긴다', () => {
    const a = fakeAudio();
    const segments = [0, 1, 2].map((r) => ({ at: r * 3, song: 27, beats: 3 }));
    const c = new PlayClock({ bpm: 120, segments, audio: a });
    c.start(0);
    expect(a.seeks[0]).toBeCloseTo(13.5); // 27박 = 13.5초
    a.t = 13.5;
    c.tick(1);
    a.t = 15;
    c.tick(1501); // 3박째: 두 번째 토막
    expect(a.seeks.at(-1)).toBeCloseTo(13.5);
  });
});

describe('타임라인과 데모 판정', () => {
  const a2 = songBlocks('a', 2);

  it('곡 한 판은 48박, 무브 25개, 토막 하나', () => {
    const tl = songTimeline(a2);
    expect([tl.total, tl.blocks.length, tl.segments.length]).toEqual([48, 25, 1]);
  });

  it('판정 불가 상황은 끝 자세를 읽기 어려운 첫 무브(뒤돌기)를 판정 불가로 둔다', () => {
    const tl = songTimeline(a2, { unjudged: true });
    expect(tl.blocks.filter((b) => b.grade === 'u').map((b) => b.move)).toEqual(['tback']);
    expect(['tback', 'freeze', 'hstand'].every(hardToRead)).toBe(true);
    expect(['jturn', 'dturn', 'wide'].some(hardToRead)).toBe(false);
  });

  it('구간 연습: 한 무브 4번, 앞뒤 무브와 이어서 2번, 구간 전체 1번', () => {
    const chorus = a2.filter((b) => b.section === '후렴');
    const j = chorus.findIndex((b) => b.move === 'jturn');
    const rep = practiceTimeline(a2, '후렴', j, 'repeat');
    expect([rep.blocks.map((b) => b.move), rep.total]).toEqual([['jturn', 'jturn', 'jturn', 'jturn'], 12]);
    // 점프 턴은 곡의 29박에서 시작한다
    expect(rep.segments.map((s) => [s.at, s.song])).toEqual([
      [0, 29],
      [3, 29],
      [6, 29],
      [9, 29],
    ]);
    const link = practiceTimeline(a2, '후렴', j, 'link');
    expect(link.blocks.map((b) => b.move)).toEqual(['lunge', 'jturn', 'kick', 'lunge', 'jturn', 'kick']);
    const all = practiceTimeline(a2, '후렴', j, 'section');
    expect([all.blocks.length, all.total]).toEqual([chorus.length, 16]);
  });

  it('느리게 연습하면 데모 판정이 나아진다: 85%는 한 단계, 70%는 두 단계', () => {
    expect([1, 0.85, 0.7].map((r) => judgeDemo({ grade: 'd' }, r))).toEqual(['d', 'c', 'b']);
    expect(judgeDemo({ grade: 'u' }, 0.7)).toBe('u');
  });

  it('배틀 데모 판정은 사람과 판마다 조금 다르다. 같은 사람, 같은 판이면 같다', () => {
    const base = songTimeline(a2);
    const score = (seed: string) => summarize({ songId: 'a', level: 2, blocks: varyDemo(base, seed).blocks }).r.score;
    expect(score('me:1000')).toBe(score('me:1000'));
    const scores = Array.from({ length: 40 }, (_, i) => score(`user-${i}:1000`));
    // 모두 같은 점수로 비기지 않는다
    expect(new Set(scores).size).toBeGreaterThan(20);
    // 데모 판정(4,700)에서 크게 벗어나지 않는다
    expect(Math.min(...scores)).toBeGreaterThan(3800);
    expect(Math.max(...scores)).toBeLessThan(5600);
    // 무브 차트는 그대로, 판정 불가는 그대로
    const u = songTimeline(a2, { unjudged: true });
    const v = varyDemo(u, 'me:1');
    expect(v.blocks.map((b) => b.move)).toEqual(u.blocks.map((b) => b.move));
    expect(v.blocks.filter((b) => b.grade === 'u').map((b) => b.move)).toEqual(['tback']);
  });

  it('파워 무브 빼고 추기: 파워 무브 자리에 어려움 무브, 연결은 무리 없음', () => {
    const out = withoutPower(a2);
    expect(out.filter((b) => b.difficulty === 4)).toEqual([]);
    expect(out.map((b) => b.beats)).toEqual(a2.map((b) => b.beats));
    expect(badTransitions(out)).toEqual([]);
  });
});

describe('움직이는 아바타 자세', () => {
  const pose = (k: string) => poseOf(moves.find((m) => m.key === k)!);

  it('옮겨 가기를 마치면 팔다리가 끝 자세에 닿는다', () => {
    const to = pose('wide');
    const p = livePose(IDLE, to, 1, 0.5, 3.5);
    for (const i of [1, 3, 4, 5, 6, 7]) expect(p[i]).toBeCloseTo(to[i]!);
  });

  it('점프 무브는 중간에 뜨고, 회전 무브는 옮겨 가는 동안 몸이 돈다', () => {
    expect(livePose(IDLE, pose('star'), 0.55, 0.5, 0.5)[10]).toBeGreaterThan(30);
    expect(livePose(IDLE, pose('star'), 1, 1, 1)[10]).toBe(0);
    const spin = pose('spin');
    const yaw = (u: number) => livePose(IDLE, spin, u, u, 0)[12]!;
    expect(yaw(0.45)).toBeGreaterThan(90);
    expect(yaw(1)).toBeCloseTo(360);
  });
});

describe('아바타는 박 시계를 따라 다시 그린다', () => {
  it('박이 바뀌면 그림이 바뀐다 (자동 메모이제이션에 걸리지 않는다)', async () => {
    let beat = 0;
    const fns = new Set<() => void>();
    const playback = { clock: null as never, beat: () => beat, subscribe: (fn: () => void) => (fns.add(fn), () => void fns.delete(fn)) };
    const blocks = [{ at: 0, beats: 2 }];
    const targets = [poseOf(moves.find((m) => m.key === 'wide')!)];
    await render(<Dancer playback={playback} blocks={blocks} targets={targets} trs={[1]} height={100} />);
    const before = JSON.stringify(screen.toJSON());
    beat = 1;
    await act(async () => fns.forEach((fn) => fn()));
    expect(JSON.stringify(screen.toJSON())).not.toBe(before);
  });
});

describe('엔진으로 끝까지 춘 한 판', () => {
  const Play = require('@/app/play').default as () => ReactElement;

  beforeEach(() => {
    jest.useFakeTimers();
    mockRouter.replace.mockClear();
    mockRouter.dismissTo.mockClear();
    useApp.getState().reset();
    useApp.getState().set({ hasRecord: true });
  });
  afterEach(() => jest.useRealTimers());

  const run = async (ms: number) => {
    for (let t = 0; t < ms; t += 500) {
      await act(async () => {
        jest.advanceTimersByTime(500);
      });
    }
  };

  it('예시 곡 A Lv 2: 4,700점, 별 4개, 최고 콤보 5. 곡이 끝나면 결과로', async () => {
    await render(<Play />);
    await run(24000);
    expect(mockRouter.replace).not.toHaveBeenCalled();
    await run(2000); // 48박 = 24.4초 + 음원 기다리기 0.7초
    const rec = useApp.getState().lastPlay!;
    const { r } = summarize(rec);
    expect([rec.songId, rec.level, r.score, r.stars, r.best]).toEqual(['a', 2, 4700, 4, 5]);
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/result');
    // 기록을 올린다. 테스트는 서버에 닿지 않으므로 기기 대기열에 남고 알림 띠가 뜬다
    await run(500);
    const queued = await pendingRecords();
    expect(queued.map((q) => [q.songId, q.level, q.score, q.bestCombo, q.grades.length])).toEqual([['a', 2, 4700, 5, 25]]);
    expect(useToast.getState().message).toBe('기록은 연결되면 올립니다');
  });

  it('판정 불가 상황: 4,550점(만점 5,850), 판정 불가 결과로', async () => {
    useApp.getState().set({ failure: 'unjudged' });
    await render(<Play />);
    await run(26000);
    const { r } = summarize(useApp.getState().lastPlay!);
    expect([r.score, r.max, r.counts.u, r.stars]).toEqual([4550, 5850, 1, 4]);
    expect(mockRouter.replace).toHaveBeenLastCalledWith('/nru');
  });

  it('첫 실행의 첫 곡은 Lv 1 (2,840점, 별 5개), 첫 기록이 생긴다', async () => {
    useApp.getState().set({ hasRecord: false });
    const FirstRun = require('@/app/mfr').default as () => ReactElement;
    await render(<FirstRun />);
    await fireEvent.press(screen.getByText('첫 곡 바로 추기'));
    expect(useApp.getState().level).toBe(1);
    await screen.unmount();
    await render(<Play />);
    await run(26000);
    const rec = useApp.getState().lastPlay!;
    const { r } = summarize(rec);
    expect([rec.level, r.score, r.stars]).toEqual([1, 2840, 5]);
    expect(useApp.getState().hasRecord).toBe(true);
  });

  it('설정의 소리와 진동, 거울 모드: 켜면 표시와 진동, 끄면 표시를 빼고 소리를 끈다', async () => {
    const haptics = require('expo-haptics') as { impactAsync: jest.Mock };
    const audio = require('expo-audio') as { useAudioPlayer: () => { muted: boolean } };
    haptics.impactAsync.mockClear();
    usePrefs.setState(DEFAULT_PREFS);
    await render(<Play />);
    expect(screen.getByText('소리와 진동 켬')).toBeTruthy();
    expect(screen.getByText('거울 모드')).toBeTruthy();
    expect(audio.useAudioPlayer().muted).toBe(false);
    await run(6000);
    expect(haptics.impactAsync).toHaveBeenCalled();
    await screen.unmount();

    haptics.impactAsync.mockClear();
    usePrefs.setState({ sound: false, mirror: false });
    await render(<Play />);
    expect(screen.queryByText('소리와 진동 켬')).toBeNull();
    expect(screen.queryByText('거울 모드')).toBeNull();
    expect(audio.useAudioPlayer().muted).toBe(true);
    await run(6000);
    expect(haptics.impactAsync).not.toHaveBeenCalled();
    await screen.unmount();
    usePrefs.setState(DEFAULT_PREFS);
  });

  it('곡 B는 96 BPM의 만든 차트로 춘다', async () => {
    useApp.getState().set({ songId: 'b' });
    await render(<Play />);
    await run(32000); // 48박 = 30초
    const rec = useApp.getState().lastPlay!;
    expect([rec.songId, rec.blocks.map((b) => b.move)]).toEqual(['b', songBlocks('b', 2).map((b) => b.move)]);
  });

  it('구간 연습: 점프 턴을 원래 빠르기로 3번 놓치면 70%로 낮추자고 하고, 누르면 70%로 바뀐다. 끝나면 구간 연습으로', async () => {
    const chorus = songBlocks('a', 2).filter((b) => b.section === '후렴');
    useApp.getState().set({ practiceSpeed: 2, practice: { section: '후렴', sel: chorus.findIndex((b) => b.move === 'jturn'), kind: 'repeat' } });
    await render(<Play />);
    await run(5500); // 점프 턴 3박 × 3번 = 9박 = 4.6초
    expect(useToast.getState().message).toBe('빠르기를 70%로 낮춰 볼까요?');
    await act(async () => useToast.getState().action?.());
    expect(useApp.getState().practiceSpeed).toBe(0);
    await run(6000);
    expect(mockRouter.dismissTo).toHaveBeenLastCalledWith('/prac');
    expect(useApp.getState().practice).toBeNull();
    expect(useApp.getState().lastPlay).toBeNull();
  });
});
