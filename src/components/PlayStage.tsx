import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { MoveLane, type LaneBlock } from '@/components/MoveLane';
import { useScreenInsets } from '@/components/Screen';
import { StarRow } from '@/components/Score';
import { VideoPlaceholder } from '@/components/Stripes';
import { BackButton } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { levelBlocks, type DemoGrade, type LevelKey } from '@/data/design';
import { cue } from '@/engine/cue';
import { scoreBlocks } from '@/engine/score';
import { usePlayClock } from '@/engine/usePlayClock';
import { PoseFigure } from '@/figures/PoseFigure';
import { poseOf } from '@/figures/pose';
import { moveByKey } from '@/data/design';
import { alpha, color, radius, type ColorName } from '@/theme/tokens';

const GRADE_TEXT: Record<DemoGrade, string> = { a: '정확', b: '근접', c: '어긋남', d: '놓침' };
/** 데모 판정에 따라 내 아바타가 끝 자세를 얼마나 따라갔는지 */
const AMOUNT: Record<DemoGrade, number> = { a: 1, b: 0.8, c: 0.55, d: 0.15 };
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

/**
 * 플레이 화면 (4-5 플레이, 3-3 배틀 플레이가 함께 쓴다).
 * 박에 맞춰 지금 무브가 바뀌고, 무브가 끝날 때 판정이 잠깐 뜨며, 점수와 콤보가 쌓인다.
 * 2단계는 데모 판정(charts.json demoGrade)이고, 가이드 아바타의 움직임과 카메라 판정은 3단계와 4단계에서 붙인다.
 */
export function PlayStage({ level, onBack, pills, side, battle }: { level: number; onBack: () => void; pills: string[]; side?: ReactNode; battle?: boolean }) {
  const { top, rawBottom } = useScreenInsets();
  const lk = `Lv ${level}` as LevelKey;
  const blocks = useMemo(() => levelBlocks(lk), [lk]);
  const clockBlocks = useMemo(() => blocks.map((b) => ({ at: b.at, beats: b.beats, pose: poseOf(moveByKey[b.move]!) })), [blocks]);
  const lane: LaneBlock[] = useMemo(() => blocks.map((b) => ({ at: b.at, beats: b.beats, move: b.move, name: b.name, difficulty: b.difficulty })), [blocks]);
  const scored = useMemo(() => blocks.map((b) => ({ difficulty: b.difficulty, section: b.section, grade: b.demoGrade ?? ('a' as DemoGrade) })), [blocks]);
  const clock = usePlayClock(clockBlocks, 118);
  const { idx, fresh, left, hold } = clock;
  const bk = blocks[idx]!;
  const nx = blocks[(idx + 1) % blocks.length]!;
  const last = idx > 0 ? scored[idx - 1] : undefined;
  const sc = useMemo(() => scoreBlocks(scored, idx), [scored, idx]);
  const judgeOn = fresh && !!last;
  const g = (last?.grade ?? 'a') as DemoGrade;
  const nowCue = cue(poseOf(moveByKey[bk.move]!));
  const nextCue = cue(poseOf(moveByKey[nx.move]!));
  const soon = nextCue.icons.length > 0 && left <= 2;
  const myPose = useMemo(() => {
    const p = poseOf(moveByKey[bk.move]!);
    return p;
  }, [bk.move]);
  const mineAmount = AMOUNT[scored[idx]?.grade as DemoGrade] ?? 1;
  const glow = judgeOn ? (g === 'a' ? color.ACL : g === 'b' ? alpha('WHITE', 0.75) : alpha('WHITE', 0.18)) : null;
  const prog = Math.round((bk.at / clock.total) * 100);
  // 어긋남이나 놓침이 두 번 이어지면 멈추지 말고 계속 추라고 알린다
  const missed = (i: number) => scored[i]?.grade === 'c' || scored[i]?.grade === 'd';
  const nudge = idx > 1 && missed(idx - 1) && missed(idx - 2);
  const bottom = Math.max(rawBottom, 34) + 10;

  return (
    <VideoPlaceholder tone="dark" style={{ flex: 1 }}>
      {glow ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: 6, borderColor: glow, zIndex: 20 }]} /> : null}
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
          {RIVALS.map(([name, k, dot], n) => (
            <View key={name} style={{ flex: 1, height: 52, borderRadius: radius.r12, backgroundColor: color.DK, borderWidth: 2, borderColor: n === 0 ? color.ACL : 'transparent', paddingHorizontal: 8, justifyContent: 'center', gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[dot] }} />
                <Txt size={13} color="DMU">
                  {name}
                </Txt>
              </View>
              <Txt size={18} lh={1} color="WHITE">
                {(Math.round((sc.score * k) / 10) * 10).toLocaleString('en-US')}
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
            <StarRow count={sc.stars} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {judgeOn ? (
              <View style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[g === 'a' ? 'ACL' : g === 'b' ? 'WHITE' : 'CHIP'], justifyContent: 'center' }}>
                <Txt size={15} lh={1.2} color={g === 'a' || g === 'b' ? 'DK' : 'WHITE'}>
                  {GRADE_TEXT[g]}
                </Txt>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <Txt size={13} color="DMU">
                콤보
              </Txt>
              <Txt size={34} lh={1} color="ACL">
                {String(sc.combo)}
              </Txt>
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
              <Txt size={18} lh={1.2} color="ACL">
                {String(sc.combo)}
              </Txt>
            </View>
            {judgeOn ? (
              <View style={{ height: 28, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color[g === 'a' ? 'ACL' : g === 'b' ? 'WHITE' : 'CHIP'], justifyContent: 'center' }}>
                <Txt size={15} lh={1.2} color={g === 'a' || g === 'b' ? 'DK' : 'WHITE'}>
                  {GRADE_TEXT[g]}
                </Txt>
              </View>
            ) : null}
          </View>
        ) : (
          <>
            <SmallPill label="거울 모드" />
            <SmallPill label="소리와 진동 켬" />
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
              {nextCue.short}
            </Txt>
          </View>
        ) : null}
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 64, top: top + (battle ? 278 : 282) }}>
        <PoseFigure move={bk.move} height={330} tone="WHITE" />
      </View>
      {side ?? (
        <View style={{ position: 'absolute', right: 20, top: top + (battle ? 152 : 160), zIndex: 3, width: 104, height: 136, borderRadius: radius.r14, backgroundColor: color.DK, borderWidth: 2, borderColor: color.CHIP, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 6, top: 6, zIndex: 5, paddingVertical: 2, paddingHorizontal: 7, borderRadius: radius.pill, backgroundColor: color.CHIP }}>
            <Txt size={13} lh={1.3} color="WHITE">
              내 카메라
            </Txt>
          </View>
          <PoseFigure pose={myPose} amount={mineAmount} height={100} tone="ME" mark="WHITE" />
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
          <Txt size={13} color="DMU" style={{ marginLeft: 'auto' }}>
            다음
          </Txt>
          <Txt size={13} color="WHITE">
            {nx.name}
          </Txt>
        </View>
        <MoveLane blocks={lane} beat={clock.beat} total={clock.total} idx={idx} />
      </View>
    </VideoPlaceholder>
  );
}
