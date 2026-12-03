import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Row } from '@/components/Bits';
import { BottomCTA } from '@/components/Buttons';
import { Segmented } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { nextMoveIn, whereMove } from '@/data/songs';
import { PoseFigure } from '@/figures/PoseFigure';
import { IDLE, mix, poseOf, SPECIAL_POSES } from '@/figures/pose';
import { tr } from '@/i18n';
import { useScreen } from '@/nav/useScreen';
import { useApp } from '@/state/app';
import { usePrefs } from '@/state/prefs';
import { color, radius } from '@/theme/tokens';

/** 무브 팁. 지금은 예시 데이터로 더블 턴만 있다 (README: 실제 무브는 크리에이터 영상에서 읽는다) */
const TIPS: Record<string, string> = { dturn: '시선을 한 점에 두고 머리를 마지막에 돌리세요' };
const VIEW_YAW = [0, 90, 180];

/** 4-3 무브 배우기. 처음 보는 무브를 익히고 차트로 돌아간다 */
export default function LearnMove() {
  const nav = useScreen('learn');
  const move = useApp((s) => s.focusMove) ?? 'dturn';
  const m = moveByKey[move] ?? moveByKey.dturn!;
  const [view, setView] = useState(0);
  const [speed, setSpeed] = useState(0);
  const end = poseOf(m);
  const turn = Math.abs(end[11] ?? 0) >= 1 || Math.abs(end[12] ?? 0) >= 150;
  // 보는 방향을 바꾸면 그림의 몸 방향(yaw)을 그만큼 돌린다
  const turned = (p: number[]) => p.map((v, i) => (i === 12 ? v + (VIEW_YAW[view] ?? 0) : v));
  const frames = [
    { pose: turned(SPECIAL_POSES.vfront ?? IDLE), label: '1 준비' },
    { pose: turned(turn ? (SPECIAL_POSES.vback ?? IDLE) : mix(IDLE, end, 0.5)), label: turn ? '2 반 바퀴' : '2 이동' },
    { pose: turned(end), label: '3 끝 자세' },
  ];
  const mirror = usePrefs((p) => p.mirror);
  const where = whereMove(m.key);
  const tip = TIPS[m.key];
  return (
    <Screen>
      <TopBar title="무브 배우기" onBack={nav.back} />
      <Row justify="space-between">
        <Row gap={10} align="baseline">
          <Txt size={28}>{m.name}</Txt>
          <View style={{ paddingVertical: 2, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: color.INK }}>
            <Txt size={13}>{m.pack}</Txt>
          </View>
        </Row>
        <View style={{ flexDirection: 'row', gap: 3 }} accessibilityLabel={tr(`난이도 ${m.difficulty}`)}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color[n <= m.difficulty ? 'ACC' : 'GRY'] }} />
          ))}
        </View>
      </Row>
      <VideoPlaceholder tone="dark" style={{ height: 236, borderRadius: radius.r20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4, paddingBottom: 10 }}>
        {mirror ? (
          <View style={{ position: 'absolute', left: 10, top: 10, zIndex: 5 }}>
            <Badge label="거울 모드" bg="DK" />
          </View>
        ) : null}
        <View style={{ position: 'absolute', right: 10, top: 10, zIndex: 5 }}>
          <Badge label="반복 재생" />
        </View>
        {frames.map((f) => (
          <View key={f.label} style={{ alignItems: 'center', gap: 4 }}>
            {/* 거울 모드를 끄면 좌우로 뒤집어 앞에서 마주 본 모습으로 (플레이 화면과 같게) */}
            <View style={mirror ? undefined : { transform: [{ scaleX: -1 }] }}>
              <PoseFigure pose={f.pose} height={140} tone="WHITE" />
            </View>
            <Txt size={13} color="DMU">
              {f.label}
            </Txt>
          </View>
        ))}
      </VideoPlaceholder>
      <Txt size={13} color="MUT">
        보는 방향
      </Txt>
      <Segmented options={['정면', '옆', '뒤']} value={view} onChange={setView} />
      <Txt size={13} color="MUT">
        빠르기
      </Txt>
      <Segmented options={['50%', '75%', '원래 빠르기']} value={speed} onChange={setSpeed} />
      {tip ? (
        <View style={{ borderRadius: radius.r16, backgroundColor: color.SOFT, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Badge label="무브 팁" />
          <Txt size={14} lh={1.35} style={{ flex: 1 }}>
            {tip}
          </Txt>
        </View>
      ) : null}
      {where ? (
        <Txt size={13} lh={1.5} color="MUT">{`예시 곡 A에서 나오는 곳: Lv ${where.lv} ${where.section}`}</Txt>
      ) : null}
      <BottomCTA
        primary={{ label: '카메라로 따라 해 보기', onPress: () => nav.press('prac') }}
        secondary={[
          { label: '차트로 돌아가기', onPress: () => nav.press('chart') },
          { label: '다음 무브', onPress: () => useApp.getState().set({ focusMove: nextMoveIn(useApp.getState().songId, useApp.getState().level, m.key) }) },
        ]}
      />
    </Screen>
  );
}
