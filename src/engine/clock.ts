/**
 * 플레이 박 시계 (README "플레이": 한 박은 60000 / BPM ms).
 *
 * 시계는 "타임라인 박"을 센다. 곡 한 판은 타임라인 박이 곧 곡의 박이고,
 * 구간 연습은 곡의 한 토막을 되풀이하므로 타임라인 박을 곡의 박으로 옮기는 토막(Segment) 목록을 둔다.
 *
 * 음원이 재생 중이면 음원 재생 위치를 기준으로 삼는다.
 * - 화면은 매 프레임 시계로 박을 읽고, 시계는 음원 위치와 비교해 어긋남을 고친다 (작으면 조금씩, 크면 한 번에)
 * - 음원이 막혀 있으면(웹의 자동 재생 막기, 불러오기 실패) 기다리다가 시계 혼자 간다. 늦게 소리가 나면 소리를 시계에 맞춘다
 * - 일시정지와 다시 시작, 빠르기 바꾸기(구간 연습 70%, 85%)를 지원한다
 */
export type Segment = {
  /** 이 토막이 시작하는 타임라인 박 */
  at: number;
  /** 곡에서 이 토막이 시작하는 박 */
  song: number;
  beats: number;
};

/** 시계가 쓰는 음원 플레이어 (expo-audio AudioPlayer의 일부) */
export interface AudioLike {
  readonly playing: boolean;
  readonly currentTime: number;
  play(): void;
  pause(): void;
  seekTo(seconds: number): unknown;
  setPlaybackRate(rate: number, pitchCorrectionQuality?: 'low' | 'medium' | 'high'): void;
}

/**
 * 빠르기를 바꿔도 음높이는 그대로 둔다 (구간 연습 70%, 85%). 'high'가 아니면 웹은 음높이까지 내려가
 * 늘어진 소리가 나고, iOS는 품질이 낮은 방식으로 바꾼다
 */
const PITCH = 'high' as const;

/** 음원이 재생되기를 기다리는 최대 시간 */
export const WAIT_MS = 700;
/** 이보다 크게 어긋나면 한 번에 맞춘다 (초) */
const HARD_SEC = 0.25;
/** 이보다 작으면 그대로 둔다 (초) */
const SOFT_SEC = 0.02;
/** 작은 어긋남을 프레임마다 고치는 비율 */
const SLEW = 0.1;
/** 음원 위치를 옮긴 뒤 위치가 자리 잡을 때까지 비교하지 않는 시간 */
const GUARD_MS = 300;

type Phase = 'idle' | 'waiting' | 'running' | 'paused';

export class PlayClock {
  readonly beatSec: number;
  readonly segments: readonly Segment[];
  rate: number;
  private audio: AudioLike | null;
  private phase: Phase = 'idle';
  private anchorBeat = 0;
  private anchorMs = 0;
  private waitFrom = 0;
  private guardUntil = 0;
  /** 음원이 시계를 이끄는가. 시계가 먼저 간 뒤 소리가 나면 한 번 소리를 시계에 맞추고 그다음부터 이끈다 */
  private locked = false;
  private seg = 0;

  constructor({ bpm, segments, rate = 1, audio = null }: { bpm: number; segments: readonly Segment[]; rate?: number; audio?: AudioLike | null }) {
    this.beatSec = 60 / bpm;
    this.segments = segments.length ? segments : [{ at: 0, song: 0, beats: Infinity }];
    this.rate = rate;
    this.audio = audio;
  }

  get state(): Phase {
    return this.phase;
  }

  /** 타임라인 박이 든 토막 번호 */
  segIndex(beat: number): number {
    let i = 0;
    while (i < this.segments.length - 1 && this.segments[i + 1]!.at <= beat) i++;
    return i;
  }

  /** 타임라인 박을 곡의 초로 */
  songSec(beat: number): number {
    const s = this.segments[this.segIndex(beat)]!;
    return (s.song + Math.max(0, Math.min(beat - s.at, s.beats))) * this.beatSec;
  }

  /** 지금 타임라인 박 */
  beat(now: number): number {
    if (this.phase !== 'running') return this.anchorBeat;
    return this.anchorBeat + (((now - this.anchorMs) / 1000) * this.rate) / this.beatSec;
  }

  /**
   * 음원을 틀고 재생되기를 기다린다.
   * immediate: 기다리지 않고 바로 시계를 돌린다 (배틀: 모두 같은 순간에 시작해야 하므로 음원이 시계를 따라온다).
   * fromBeat: 이 박부터 시작 (배틀 시작 시각보다 늦게 들어온 기기)
   */
  start(now: number, { immediate = false, fromBeat = 0 }: { immediate?: boolean; fromBeat?: number } = {}) {
    this.phase = 'waiting';
    this.waitFrom = now;
    this.anchorBeat = fromBeat;
    this.anchorMs = now;
    this.seg = this.segIndex(fromBeat);
    this.locked = false;
    const a = this.audio;
    if (a) {
      try {
        a.setPlaybackRate(this.rate, PITCH);
        const from = this.songSec(fromBeat);
        if (from > 0) void a.seekTo(from);
        a.play();
      } catch {
        this.audio = null;
      }
    }
    if (immediate) this.run(now, fromBeat);
  }

  /** 매 프레임 부른다: 기다리기를 끝내고, 토막이 바뀌면 음원을 옮기고, 음원과 어긋남을 고친다 */
  tick(now: number) {
    const a = this.audio;
    if (this.phase === 'waiting') {
      if (a?.playing) {
        this.locked = true;
        const s = this.segments[0]!;
        this.run(now, Math.max(0, a.currentTime / this.beatSec - s.song));
      } else if (now - this.waitFrom >= WAIT_MS) {
        this.run(now, 0);
      }
      return;
    }
    if (this.phase !== 'running') return;
    const b = this.beat(now);
    const i = this.segIndex(b);
    if (i !== this.seg) {
      this.seg = i;
      if (a) this.seekAudio(b, now);
      return;
    }
    if (!a || !a.playing || now < this.guardUntil) return;
    const diff = a.currentTime - this.songSec(b);
    if (!this.locked) {
      this.locked = true;
      if (Math.abs(diff) > SOFT_SEC * 4) this.seekAudio(b, now);
      return;
    }
    const s = this.segments[i]!;
    const audioBeat = b + diff / this.beatSec;
    if (Math.abs(diff) > HARD_SEC) {
      // 음원이 이 토막 안에 있으면 음원을 따르고, 밖으로 나갔으면 음원을 시계로 옮긴다
      if (audioBeat >= s.at && audioBeat < s.at + s.beats) this.run(now, audioBeat);
      else this.seekAudio(b, now);
    } else if (Math.abs(diff) > SOFT_SEC) {
      this.run(now, b + (diff / this.beatSec) * SLEW);
    }
  }

  pause(now: number) {
    if (this.phase === 'running') this.anchorBeat = this.beat(now);
    if (this.phase === 'running' || this.phase === 'waiting') this.phase = 'paused';
    try {
      this.audio?.pause();
    } catch {
      // 음원이 이미 정리됐다
    }
  }

  resume(now: number) {
    if (this.phase !== 'paused') return;
    this.run(now, this.anchorBeat);
    const a = this.audio;
    if (!a) return;
    try {
      void a.seekTo(this.songSec(this.anchorBeat));
      a.play();
      this.guardUntil = now + GUARD_MS * 2;
    } catch {
      this.audio = null;
    }
  }

  /** 빠르기를 바꾼다 (1 = 원래 빠르기). 지금 박은 그대로 둔다 */
  setRate(rate: number, now: number) {
    if (this.phase === 'running') this.run(now, this.beat(now));
    this.rate = rate;
    this.guardUntil = now + GUARD_MS;
    try {
      this.audio?.setPlaybackRate(rate, PITCH);
    } catch {
      // 음원이 이미 정리됐다
    }
  }

  /** 끝내고 소리를 멈춘다 */
  stop(now: number) {
    this.pause(now);
    this.phase = 'idle';
  }

  private run(now: number, beat: number) {
    this.phase = 'running';
    this.anchorBeat = beat;
    this.anchorMs = now;
  }

  private seekAudio(beat: number, now: number) {
    try {
      void this.audio?.seekTo(this.songSec(beat));
    } catch {
      this.audio = null;
    }
    this.guardUntil = now + GUARD_MS;
  }
}
