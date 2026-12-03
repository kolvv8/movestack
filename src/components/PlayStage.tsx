import type { AudioSource } from 'expo-audio';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, Keyframe } from 'react-native-reanimated';

import { MoveLane, type LaneBlock } from '@/components/MoveLane';
import { useScreenInsets } from '@/components/Screen';
import { StarRow } from '@/components/Score';
import { VideoPlaceholder } from '@/components/Stripes';
import { BackButton } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { cue } from '@/engine/cue';
import { judgeHaptic } from '@/engine/feedback';
import { scoreBlocks, type Grade } from '@shared/score';
import { judgeDemo, type Timeline } from '@/engine/timeline';
import { usePlayback } from '@/engine/usePlayback';
import { minePose } from '@/figures/dance';
import { Dancer } from '@/figures/Dancer';
import { poseOf } from '@/figures/pose';
import { usePrefs } from '@/state/prefs';
import { useStage } from '@/theme/stage';
import { alpha, color, radius, type ColorName } from '@/theme/tokens';

const GRADE_TEXT: Record<Grade, string> = { a: '정확', b: '근접', c: '어긋남', d: '놓침', u: '판정 불가' };
/** 배틀 플레이의 다른 참가자: 이름, 내 점수 대비 배율, 점 색 (2단계 예시) */
const RIVALS: [string, number, ColorName][] = [
  ['나', 1, 'ACC'],
  ['지우', 1.08, 'AV1'],
  ['하린', 0.9, 'AV2'],
  ['도윤', 0.62, 'AV3'],
];
const SECTION_FLEX = [
  ['인트로', 8],
  ['벌스', 16],
  ['후렴', 16],
  ['아웃트로', 8],
] as const;

function Pill({ label, bg = 'CHIP' }: { label: string; bg?: ColorName }) {
  return (
    <View style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[bg], justifyContent: 'center' }}>
      <Txt size={14} lh={1.2} color="WHITE">
        {label}
      </Txt>
    </View>
  );
}

function SmallPill({ label }: { label: string }) {
  return (
    <View style={{ alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 9, borderRadius: radius.pill, backgroundColor: color.DK }}>
      <Txt size={13} lh={1.3} color="WHITE">
        {label}
      </Txt>
    </View>
  );
}

type Props = {
  timeline: Timeline;
  bpm: number;
  source: AudioSource | null;
  /** 빠르기 (구간 연습 70%, 85%) */
  rate?: number;
  /** 개발용 빨리 끝내기 */
  endBeat?: number;
  pills: string[];
  onBack: () => void;
  onJudge?: (i: number, grade: Grade, grades: readonly Grade[]) => void;
  onEnd: (grades: Grade[]) => void;
  side?: ReactNode;
  battle?: boolean;
  /** 배틀 시작 시각 (이 기기 시계, epoch ms): 모두 같은 순간에 시작한다 */
  startAt?: number | null;
  /** 실제 방의 참가자 (없으면 예시 참가자). 다른 사람 점수는 곡이 끝나 결과가 들어오기 전까지 "-" */
  rivals?: { name: string; tone: ColorName; me: boolean }[];
};

/** 판정이 뜰 때 튀어나오기 */
const POP = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  60: { opacity: 1, transform: [{ scale: 1.12 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(260);
/** 콤보가 오를 때 숫자 튀기기. 10콤보마다 더 크게 */
const BUMP = new Keyframe({ 0: { transform: [{ scale: 1.35 }] }, 100: { transform: [{ scale: 1 }] } }).duration(220);
const BIG_BUMP = new Keyframe({ 0: { transform: [{ scale: 1.8 }] }, 100: { transform: [{ scale: 1 }] } }).duration(380);
const bump = (combo: number) => (combo === 0 ? undefined : combo % 10 === 0 ? BIG_BUMP : BUMP);

/** 아래 무브 줄 묶음 높이: 지금과 다음 줄 18, 간격 6, 무브 줄 128, 여유 10 */
const LANE_STACK = 162;

/**
 * 플레이 화면 (4-5 플레이, 3-3 배틀 플레이가 함께 쓴다).
 * 음원과 박 시계에 맞춰 지금 무브가 바뀌고, 무브가 끝날 때 판정이 잠깐 뜨며, 점수와 콤보가 쌓인다.
 * 가이드와 내 아바타는 끝 자세 사이를 이어 움직인다. 판정은 데모 판정(4단계에서 카메라 판정으로 바꾼다).
 */
export function PlayStage({ timeline, bpm, source, rate = 1, endBeat, pills, onBack, onJudge, onEnd, side, battle, startAt, rivals }: Props) {
  const { top, rawBottom } = useScreenInsets();
  const { height: winH } = useStage();
  const blocks = timeline.blocks;
  // 설정의 플레이 켜고 끄기: 소리와 진동, 거울 모드(가이드를 거울처럼), 가이드를 크게
  const sound = usePrefs((p) => p.sound);
  const mirror = usePrefs((p) => p.mirror);
  const bigGuide = usePrefs((p) => p.bigGuide);
  const judged1 = (i: number, grade: Grade, all: readonly Grade[]) => {
    if (sound) judgeHaptic(grade);
    onJudge?.(i, grade, all);
  };
  const { playback, state, trs } = usePlayback({ timeline, bpm, source, rate, muted: !sound, endBeat, startAt, judge: judgeDemo, onJudge: judged1, onEnd });
  const { idx, fresh, left, hold, judged, grades } = state;
  const lane: LaneBlock[] = useMemo(() => blocks.map((b) => ({ at: b.at, beats: b.beats, move: b.move, name: b.name, difficulty: b.difficulty })), [blocks]);
  const guide = useMemo(() => blocks.map((b) => poseOf(moveByKey[b.move]!)), [blocks]);
  // 내 아바타는 판정이 나쁠수록 끝 자세를 덜 따라간다 (판정 전 무브는 지금 빠르기의 데모 판정으로)
  const mine = useMemo(() => blocks.map((b, i) => minePose(guide[i]!, grades[i] ?? judgeDemo(b, rate))), [blocks, guide, grades, rate]);
  const scored = useMemo(() => blocks.map((b, i) => ({ difficulty: b.difficulty, section: b.section, grade: grades[i] ?? b.grade })), [blocks, grades]);
  const sc = useMemo(() => scoreBlocks(scored, judged), [scored, judged]);
  const bk = blocks[idx]!;
  const nx = blocks[idx + 1];
  const last = idx > 0 ? grades[idx - 1] : undefined;
  const judgeOn = fresh && !!last;
  const g: Grade = last ?? 'a';
  const nowCue = cue(guide[idx]!);
  const nextCue = nx ? cue(guide[idx + 1]!) : null;
  const soon = !!nextCue && nextCue.icons.length > 0 && left <= 2;
  const glow = judgeOn ? (g === 'a' ? color.ACL : g === 'b' ? alpha('WHITE', 0.75) : alpha('WHITE', 0.18)) : null;
  const prog = state.prog;
  // 어긋남이나 놓침이 두 번 이어지면 멈추지 말고 계속 추라고 알린다
  const missed = (i: number) => grades[i] === 'c' || grades[i] === 'd';
  const nudge = idx > 1 && missed(idx - 1) && missed(idx - 2);
  const bottom = Math.max(rawBottom, 34) + 10;
  // 가이드 아바타 크기: 위쪽 칸(점수, 내 카메라) 아래부터 무브 줄 위까지 들어가게.
  // 키 큰 폰(820 이상)은 디자인대로 330, 작은 폰은 조금 위로 올리고 줄인다 (무브 줄에 가리지 않게)
  const laneTop = winH - bottom - LANE_STACK;
  const dancerTop = top + (winH >= 820 ? (battle ? 278 : 282) : battle ? 226 : 232);
  const fitH = Math.max(170, Math.min(330, laneTop - dancerTop - 8));
  const dancerH = Math.round(bigGuide ? fitH : fitH * 0.8);

  return (
    <VideoPlaceholder tone="dark" style={{ flex: 1 }}>
      {glow ? <Animated.View key={idx} entering={FadeIn.duration(80)} exiting={FadeOut.duration(260)} pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: 6, borderColor: glow, zIndex: 20 }]} /> : null}
      <View style={{ position: 'absolute', top, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ marginRight: 4 }}>
          <BackButton tone="dark" onPress={onBack} />
        </View>
        {pills.map((p, i) => (
          <Pill key={p} label={p} bg={i === 0 ? 'ACC' : 'CHIP'} />
        ))}
      </View>
      <View style={{ position: 'absolute', top: top + 52, left: 20, right: 20, gap: 5 }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: color.CHIP, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${prog}%`, backgroundColor: color.WHITE }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 2 }}>
          {SECTION_FLEX.map(([name, f]) => (
            <Txt key={name} size={13} color={name === '후렴' ? 'ACL' : 'DMU'} style={{ flex: f }}>
              {name}
            </Txt>
          ))}
        </View>
      </View>
      {battle ? (
        <View style={{ position: 'absolute', top: top + 88, left: 20, right: 20, flexDirection: 'row', gap: 6 }}>
          {(rivals ? rivals.map((r) => [r.name, r.me ? 1 : null, r.tone] as const) : RIVALS).map(([name, k, dot], n) => (
            <View key={name} style={{ flex: 1, height: 52, borderRadius: radius.r12, backgroundColor: color.DK, borderWidth: 2, borderColor: n === 0 ? color.ACL : 'transparent', paddingHorizontal: 8, justifyContent: 'center', gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[dot] }} />
                <Txt size={13} color="DMU">
                  {name}
                </Txt>
              </View>
              <Txt size={18} lh={1} color="WHITE">
                {k == null ? '-' : (Math.round((sc.score * k) / 10) * 10).toLocaleString('en-US')}
              </Txt>
            </View>
          ))}
        </View>
      ) : (
      <View style={{ position: 'absolute', top: top + 88, left: 20, right: 20, height: 60, borderRadius: radius.r16, backgroundColor: color.DK, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 6 }}>
            <Txt size={28} lh={1} color="WHITE">
              {sc.score.toLocaleString('en-US')}
            </Txt>
            <StarRow count={sc.stars} animate />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {judgeOn ? (
              <Animated.View key={idx} entering={POP} style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[g === 'a' ? 'ACL' : g === 'b' ? 'WHITE' : 'CHIP'], justifyContent: 'center' }}>
                <Txt size={15} lh={1.2} color={g === 'a' || g === 'b' ? 'DK' : 'WHITE'}>
                  {GRADE_TEXT[g]}
                </Txt>
              </Animated.View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <Txt size={13} color="DMU">
                콤보
              </Txt>
              <Animated.View key={sc.combo} entering={bump(sc.combo)}>
                <Txt size={34} lh={1} color="ACL">
                  {String(sc.combo)}
                </Txt>
              </Animated.View>
            </View>
          </View>
        </View>
      )}
      <View style={{ position: 'absolute', left: 20, top: top + (battle ? 152 : 160), zIndex: 4, gap: 8 }}>
        {battle ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color.DK, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Txt size={13} color="WHITE">
                콤보
              </Txt>
              <Animated.View key={sc.combo} entering={bump(sc.combo)}>
                <Txt size={18} lh={1.2} color="ACL">
                  {String(sc.combo)}
                </Txt>
              </Animated.View>
            </View>
            {judgeOn ? (
              <Animated.View key={idx} entering={POP} style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[g === 'a' ? 'ACL' : g === 'b' ? 'WHITE' : 'CHIP'], justifyContent: 'center' }}>
                <Txt size={15} lh={1.2} color={g === 'a' || g === 'b' ? 'DK' : 'WHITE'}>
                  {GRADE_TEXT[g]}
                </Txt>
              </Animated.View>
            ) : null}
          </View>
        ) : (
          <>
            {mirror ? <SmallPill label="거울 모드" /> : null}
            {sound ? <SmallPill label="소리와 진동 켬" /> : null}
          </>
        )}
        {nowCue.text ? (
          <View style={{ height: 30, paddingLeft: 10, paddingRight: 14, borderRadius: radius.pill, backgroundColor: color.ACC, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <Txt size={15} lh={1.2} color="WHITE">
              {nowCue.text}
            </Txt>
          </View>
        ) : null}
        {soon ? (
          <View style={{ height: 30, paddingLeft: 10, paddingRight: 14, borderRadius: radius.pill, backgroundColor: color.DK, borderWidth: 1.5, borderColor: color.WHITE, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
            <Txt size={13} color="DMU">
              곧
            </Txt>
            <Txt size={15} lh={1.2} color="WHITE">
              {nextCue?.short}
            </Txt>
          </View>
        ) : null}
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: dancerTop, alignItems: 'center' }}>
        {/* 거울 모드를 끄면 가이드를 좌우로 뒤집어 앞에서 마주 본 모습으로 */}
        <View style={mirror ? undefined : { transform: [{ scaleX: -1 }] }}>
          <Dancer playback={playback} blocks={blocks} targets={guide} trs={trs} height={dancerH} tone="WHITE" />
        </View>
      </View>
      {side ?? (
        <View style={{ position: 'absolute', right: 20, top: top + (battle ? 152 : 160), zIndex: 3, width: 104, height: 136, borderRadius: radius.r14, backgroundColor: color.DK, borderWidth: 2, borderColor: color.CHIP, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 6, top: 6, zIndex: 5, paddingVertical: 2, paddingHorizontal: 7, borderRadius: radius.pill, backgroundColor: color.CHIP }}>
            <Txt size={13} lh={1.3} color="WHITE">
              내 카메라
            </Txt>
          </View>
          <Dancer playback={playback} blocks={blocks} targets={mine} trs={trs} height={100} tone="ME" mark="WHITE" />
        </View>
      )}
      <View style={{ position: 'absolute', left: 20, right: 20, bottom, zIndex: 4, gap: 6 }}>
        {nudge && !battle ? (
          <View style={{ position: 'absolute', left: 0, right: 0, top: -36, height: 28, borderRadius: radius.pill, backgroundColor: color.DK, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={13} color="WHITE">
              계속 추세요. 끝나고 느리게 연습할 수 있어요
            </Txt>
          </View>
        ) : null}
        <View style={{ height: 18, flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Txt size={13} color="DMU">
            지금
          </Txt>
          <Txt size={15} lh={1.2} color="WHITE">
            {bk.name}
          </Txt>
          <View style={{ alignSelf: 'center', paddingHorizontal: 8, borderRadius: radius.pill, backgroundColor: color[hold ? 'WHITE' : 'CHIP'] }}>
            <Txt size={13} lh={1.25} color={hold ? 'DK' : 'WHITE'}>
              {hold ? '유지' : '이동'}
            </Txt>
          </View>
          {nx ? (
            <>
              <Txt size={13} color="DMU" style={{ marginLeft: 'auto' }}>
                다음
              </Txt>
              <Txt size={13} color="WHITE">
                {nx.name}
              </Txt>
            </>
          ) : null}
        </View>
        <MoveLane blocks={lane} playback={playback} total={timeline.total} idx={idx} />
      </View>
    </VideoPlaceholder>
  );
}
