import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';

import { newClientKey, submitRecord } from '@/api/records';
import { myMember, useRoom } from '@/api/room';
import { useSession } from '@/api/session';
import { players } from '@/components/liveRoom';
import { PlayStage } from '@/components/PlayStage';
import { DEMO_ROOM } from '@/config';
import { songBlocks, songById, type SongId } from '@/data/songs';
import { summarize } from '@/engine/result';
import type { Grade } from '@shared/score';
import { songTimeline, varyDemo } from '@/engine/timeline';
import { finishPlay } from '@/nav/actions';
import { useScreen } from '@/nav/useScreen';
import { app } from '@/state/app';

/**
 * 3-3 배틀 플레이. 실제 방이면 방의 곡과 레벨을 방장이 정한 시작 시각에 모두 같은 순간에 시작하고,
 * 끝나면 기록을 방 코드와 함께 올린다. 방이 없으면 예시(예시 곡 A Lv 2, 예시 참가자).
 * 곡이 끝나면 배틀 결과로 (게스트면 게스트 결과)
 */
export default function BattlePlay() {
  const nav = useScreen('bpl');
  const [setup] = useState(() => {
    const room = useRoom.getState();
    const meId = useSession.getState().me?.id ?? null;
    const live = room.state && room.startAt && myMember(room.state)?.inRound ? room.state : null;
    const songId = (live?.songId ?? 'a') as SongId;
    const level = live?.level ?? 2;
    const ps = live ? players(live, meId) : null;
    const rivals = live
      ? live.members
          .filter((m) => m.inRound)
          .map((m) => ({ ...ps!.get(m.userId)!, me: m.userId === meId }))
          .sort((a, b) => Number(b.me) - Number(a.me))
          .map((p) => ({ name: p.name, tone: p.tone, me: p.me }))
      : undefined;
    return {
      live,
      song: songById(songId),
      level,
      // 실제 방에서는 사람마다 데모 판정을 조금 다르게 (모두 같은 점수로 비기지 않게)
      timeline: live ? varyDemo(songTimeline(songBlocks(songId, level)), `${meId}:${room.startAt}`) : songTimeline(songBlocks(songId, level)),
      startAt: live ? room.startAt : null,
      rivals,
      endBeat: app().quick ? 16 : undefined,
      startedAt: new Date().toISOString(),
    };
  });
  const { live, song, level, timeline } = setup;

  const onEnd = (grades: Grade[]) => {
    finishPlay('bpl');
    if (!live || setup.endBeat) return;
    const blocks = timeline.blocks.map((b, i) => ({ move: b.move, name: b.name, difficulty: b.difficulty, section: b.section, grade: grades[i] ?? b.grade }));
    const { r } = summarize({ songId: song.id, level, blocks });
    void submitRecord({
      clientKey: newClientKey(),
      songId: song.id,
      level,
      grades: blocks.map((b) => b.grade).join(''),
      score: r.score,
      bestCombo: r.best,
      startedAt: setup.startedAt,
      endedAt: new Date().toISOString(),
      roomCode: live.code,
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <PlayStage
        battle
        timeline={timeline}
        bpm={song.bpm}
        source={song.audio}
        endBeat={setup.endBeat}
        startAt={setup.startAt}
        rivals={setup.rivals}
        onEnd={onEnd}
        onBack={nav.back}
        pills={[`방 ${live?.code ?? DEMO_ROOM}`, `Lv ${level}`, `${song.bpm} BPM`]}
      />
    </View>
  );
}
