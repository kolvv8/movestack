import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { newClientKey, submitRecord } from '@/api/records';
import { toast } from '@/components/Overlay';
import { PlayStage } from '@/components/PlayStage';
import { songBlocks, songById } from '@/data/songs';
import { summarize, type RecordBlock } from '@/engine/result';
import type { Grade } from '@shared/score';
import { practiceTimeline, songTimeline } from '@/engine/timeline';
import { finishPlay, go } from '@/nav/actions';
import { useScreen } from '@/nav/useScreen';
import { app, useApp } from '@/state/app';

/** 구간 연습 빠르기 (구간 연습 화면의 70%, 85%, 원래 빠르기) */
export const PRACTICE_RATES = [0.7, 0.85, 1] as const;
const PRACTICE_LABELS = ['70%', '85%', '원래 빠르기'] as const;
const SLOW_DOWN = '빠르기를 70%로 낮춰 볼까요?';
const OFFLINE_RECORD = '기록은 연결되면 올립니다';

/**
 * 4-5 플레이. 고른 곡과 레벨의 차트를 음원에 맞춰 춘다 (첫 실행의 첫 곡은 첫 실행 화면이 Lv 1로 정해 둔다).
 * 곡이 끝나면 기록을 남기고 결과로 (1대1 모드면 도전 결과, 판정 불가 상황이면 판정 불가 결과).
 * 구간 연습에서 들어오면 고른 무브나 구간만 고른 빠르기로 되풀이하고 구간 연습으로 돌아간다.
 */
export default function Play() {
  const nav = useScreen('play');
  // 한 판을 시작할 때의 설정으로 고정한다
  const [setup] = useState(() => {
    const s = app();
    const song = songById(s.songId);
    const blocks = songBlocks(s.songId, s.level, { noPower: s.noPower });
    const practice = s.practice;
    const timeline = practice ? practiceTimeline(blocks, practice.section, practice.sel, practice.kind) : songTimeline(blocks, { unjudged: s.failure === 'unjudged' });
    return { song, level: s.level, noPower: s.noPower, timeline, practice, endBeat: s.quick && !practice ? 16 : undefined, startedAt: new Date().toISOString() };
  });
  const { song, level, timeline, practice } = setup;
  const speed = useApp((s) => s.practiceSpeed);
  const rate = practice ? PRACTICE_RATES[speed] : 1;
  // 구간 연습에서 같은 무브가 3번 연속 어긋남이나 놓침이면 빠르기를 낮추자고 한다 (README "이동")
  const streak = useRef(new Map<number, number>());
  const asked = useRef(false);

  const leavePractice = () => {
    app().set({ practice: null });
    go('prac', 'back');
  };

  const onJudge = (i: number, grade: Grade) => {
    if (!practice) return;
    const src = timeline.blocks[i]!.src;
    const n = grade === 'c' || grade === 'd' ? (streak.current.get(src) ?? 0) + 1 : 0;
    streak.current.set(src, n);
    if (n >= 3 && !asked.current && app().practiceSpeed !== 0) {
      asked.current = true;
      toast(SLOW_DOWN, { action: () => app().set({ practiceSpeed: 0 }) });
    }
  };

  const onEnd = (grades: Grade[]) => {
    if (practice) return leavePractice();
    const blocks: RecordBlock[] = timeline.blocks.map((b, i) => ({ move: b.move, name: b.name, difficulty: b.difficulty, section: b.section, grade: grades[i] ?? b.grade }));
    const record = { songId: song.id, level, blocks };
    app().set({ lastPlay: record });
    finishPlay('play');
    // 기록 올리기 (개발용 빨리 끝내기는 올리지 않는다). 연결이 없으면 기기에 두었다가 나중에 보낸다
    if (setup.endBeat) return;
    const { r } = summarize(record);
    void submitRecord({
      clientKey: newClientKey(),
      songId: song.id,
      level,
      noPower: setup.noPower || undefined,
      grades: blocks.map((b) => b.grade).join(''),
      score: r.score,
      bestCombo: r.best,
      startedAt: setup.startedAt,
      endedAt: new Date().toISOString(),
    }).then((sent) => !sent && toast(OFFLINE_RECORD));
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <PlayStage
        timeline={timeline}
        bpm={song.bpm}
        source={song.audio}
        rate={rate}
        endBeat={setup.endBeat}
        onJudge={onJudge}
        onEnd={onEnd}
        onBack={practice ? leavePractice : nav.back}
        pills={practice ? ['구간 연습', practice.section, PRACTICE_LABELS[speed]] : [song.title, `Lv ${level}`, `${song.bpm} BPM`]}
      />
    </View>
  );
}
