import { setAudioModeAsync, useAudioPlayer, type AudioSource } from 'expo-audio';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { poseOf } from '@/figures/pose';
import { moveByKey } from '@/data/design';

import { PlayClock } from './clock';
import { transitionBeats } from './cue';
import type { Grade } from '@shared/score';
import { blockAt, type PlayBlock, type Timeline } from './timeline';

/** 음원 플레이어의 소리 끄기 (플레이어는 바깥 객체라 훅 밖에서 바꾼다) */
function setMuted(player: { muted: boolean }, muted: boolean) {
  try {
    player.muted = muted;
  } catch {
    // 음원이 이미 정리됐다
  }
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** 화면이 매 프레임 박을 읽는 손잡이. 아바타와 무브 줄이 구독해 다시 그린다 */
export type Playback = {
  clock: PlayClock;
  beat: () => number;
  subscribe: (fn: () => void) => () => void;
};

export type PlaybackState = {
  /** 지금 무브 */
  idx: number;
  /** 무브가 막 바뀌어 앞 무브 판정을 보여 주는 동안 */
  fresh: boolean;
  /** 지금 무브의 남은 박 */
  left: number;
  /** 옮겨 가기를 마치고 끝 자세를 유지하는 중 */
  hold: boolean;
  /** 진행 (0~100) */
  prog: number;
  /** 판정을 마친 무브 수와 판정 */
  judged: number;
  grades: readonly Grade[];
  ended: boolean;
};

type Options = {
  timeline: Timeline;
  bpm: number;
  source?: AudioSource | null;
  /** 빠르기 (1 = 원래 빠르기). 바뀌면 그 자리에서 빠르기를 바꾼다 */
  rate?: number;
  /** 소리 끔 (설정 "소리와 진동"). 음원은 그대로 재생해 박 시계를 맞추고 소리만 끈다 */
  muted?: boolean;
  /** 이 박에서 끝낸다 (개발용 빨리 끝내기). 남은 무브는 데모 판정 그대로 매긴다 */
  endBeat?: number;
  /**
   * 배틀의 시작 시각 (이 기기 시계, epoch ms). 주면 그 순간에 음원을 기다리지 않고 시작하고,
   * 이미 지났으면 지난 만큼의 박부터 시작한다 (모두 같은 박을 추도록)
   */
  startAt?: number | null;
  /** 무브가 끝날 때 판정한다 */
  judge: (b: PlayBlock, rate: number) => Grade;
  onJudge?: (i: number, grade: Grade, grades: readonly Grade[]) => void;
  onEnd: (grades: Grade[]) => void;
};

/**
 * 플레이 한 판을 돌린다: 음원을 틀고, 박 시계를 매 프레임 돌리며, 무브가 끝날 때마다 판정하고, 끝나면 onEnd.
 * 앱이 뒤로 가면(다른 앱, 화면 꺼짐, 웹 탭 숨김) 멈추고 돌아오면 이어서 한다.
 */
export function usePlayback(opts: Options) {
  const { timeline, bpm, source = null, rate = 1, muted = false } = opts;
  const player = useAudioPlayer(source, { updateInterval: 250 });
  const [clock] = useState(() => new PlayClock({ bpm, segments: timeline.segments, rate, audio: player }));
  const [listeners] = useState(() => new Set<() => void>());
  // 프레임 루프는 한 번만 돌리고, 판정과 끝내기 함수는 늘 최신 것을 부른다
  const latest = useRef(opts);
  useEffect(() => {
    latest.current = opts;
  });
  const grades = useRef<Grade[]>([]);
  const [s, setS] = useState<PlaybackState>({ idx: 0, fresh: false, left: timeline.blocks[0]?.beats ?? 1, hold: false, prog: 0, judged: 0, grades: [], ended: false });

  const trs = useMemo(() => timeline.blocks.map((b) => transitionBeats(poseOf(moveByKey[b.move]!), b.beats)), [timeline]);

  useEffect(() => {
    const { blocks, total } = timeline;
    const end = Math.min(total, latest.current.endBeat ?? total);
    let alive = true;
    let ended = false;
    let frame = 0;
    grades.current = [];
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
    const startAt = latest.current.startAt ?? null;
    const begin = now() + (startAt == null ? 0 : Math.max(0, startAt - Date.now()));
    let begun = false;
    const beginClock = (t: number) => {
      begun = true;
      if (startAt == null) return clock.start(t);
      const late = Math.max(0, Date.now() - startAt) / 1000;
      clock.start(t, { immediate: true, fromBeat: late / clock.beatSec });
    };
    if (begin <= now()) beginClock(now());

    const judgeUpTo = (beat: number) => {
      const g = grades.current;
      while (g.length < blocks.length && blocks[g.length]!.at + blocks[g.length]!.beats <= beat + 1e-6) {
        const i = g.length;
        const grade = latest.current.judge(blocks[i]!, clock.rate);
        g.push(grade);
        latest.current.onJudge?.(i, grade, g);
      }
    };

    const loop = () => {
      if (!alive) return;
      const t = now();
      if (!begun) {
        if (t < begin) {
          listeners.forEach((fn) => fn());
          frame = requestAnimationFrame(loop);
          return;
        }
        beginClock(t);
      }
      clock.tick(t);
      const raw = clock.beat(t);
      const b = Math.min(raw, end);
      judgeUpTo(b);
      if (raw >= end && !ended) {
        ended = true;
        clock.stop(t);
        // 빨리 끝내기: 남은 무브는 그대로 매긴다
        judgeUpTo(Infinity);
        setS((cur) => ({ ...cur, prog: 100, judged: grades.current.length, grades: grades.current.slice(), ended: true }));
        listeners.forEach((fn) => fn());
        latest.current.onEnd(grades.current.slice());
        return;
      }
      const i = blockAt(blocks, b);
      const bk = blocks[i];
      if (bk) {
        const next: PlaybackState = {
          idx: i,
          fresh: i > 0 && b - bk.at < Math.min(1.3, bk.beats * 0.9),
          left: Math.max(1, Math.ceil(bk.at + bk.beats - b)),
          hold: b - bk.at >= (trs[i] ?? 1),
          prog: Math.round((b / total) * 100),
          judged: grades.current.length,
          grades: [],
          ended: false,
        };
        setS((cur) => {
          if (cur.idx === next.idx && cur.fresh === next.fresh && cur.left === next.left && cur.hold === next.hold && cur.prog === next.prog && cur.judged === next.judged) return cur;
          return { ...next, grades: cur.judged === next.judged ? cur.grades : grades.current.slice() };
        });
      }
      listeners.forEach((fn) => fn());
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') clock.resume(now());
      else clock.pause(now());
    });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      sub.remove();
      clock.stop(now());
    };
  }, [clock, listeners, timeline, trs]);

  useEffect(() => {
    setMuted(player, muted);
  }, [player, muted]);

  // 구간 연습에서 빠르기를 바꾸면 그 자리에서 바꾼다
  useEffect(() => {
    if (clock.rate !== rate) clock.setRate(rate, now());
  }, [clock, rate]);

  const playback = useMemo<Playback>(
    () => ({
      clock,
      beat: () => clock.beat(now()),
      subscribe: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    }),
    [clock, listeners],
  );

  return { playback, state: s, trs };
}
