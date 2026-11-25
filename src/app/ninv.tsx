import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { fetchRoom, joinRoom } from '@/api/room';
import { DOYUN, HARIN, JIWOO, PlayerTile, type Player } from '@/components/Battle';
import { players } from '@/components/liveRoom';
import { BottomCTA } from '@/components/Buttons';
import { DarkCard, SongBanner } from '@/components/Card';
import { Avatar } from '@/components/People';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { songBlocks, songById, type SongId } from '@/data/songs';
import { josa } from '@/i18n/josa';
import { useScreen } from '@/nav/useScreen';
import type { RoomState } from '@shared/room';
import { cleanName } from '@shared/user';

/**
 * 3-9 방 초대. 친구가 보낸 방 링크를 열면 소개와 로그인을 건너뛰고 바로 나온다.
 * 가입 없이 이름만 정해 게스트로 들어간다. 링크의 방을 서버에서 읽어 방장, 곡, 방에 있는 사람을 보여 주고
 * (닿지 못하면 예시), 방에 들어가기는 그 방에 들어가 게스트 로비로.
 */
export default function RoomInvite() {
  const nav = useScreen('ninv');
  const [name, setName] = useState('');
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [room, setRoom] = useState<RoomState | null>(null);
  useEffect(() => {
    if (code) void fetchRoom(code).then(setRoom);
  }, [code]);
  const host = room?.members.find((m) => m.host);
  const ps = room ? players(room, null) : null;
  const song = songById((room?.songId ?? 'a') as SongId);
  const level = room?.level ?? 2;
  const tiles: { p: Player; status: string; ready: boolean }[] = room
    ? room.members.slice(0, 3).map((m) => ({ p: ps!.get(m.userId)!, status: m.host ? '방장' : m.ready ? '준비 완료' : '자리 잡는 중', ready: m.host || m.ready }))
    : [
        { p: DOYUN, status: '방장', ready: true },
        { p: JIWOO, status: '준비 완료', ready: true },
        { p: HARIN, status: '준비 완료', ready: true },
      ];
  const enter = () => {
    if (!room) return nav.press('blbg');
    void joinRoom(room.code, cleanName(name) ?? undefined).then((ok) => ok && nav.press('blbg'));
  };
  return (
    <Screen>
      <TopBar title="방 초대" onBack={nav.back} />
      <DarkCard r={22} padding={16} style={{ paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar letter={host ? ([...host.name][0] ?? '?') : '도'} tone={host ? ps!.get(host.userId)!.tone : 'AV3'} size={56} />
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt size={13} color="DMU">{`방 ${room?.code ?? DEMO_ROOM}, 점수 배틀`}</Txt>
          <Txt size={26} lh={1.2} color="WHITE">
            {`${josa(host?.name ?? '도윤', '이', '가')} 방에 초대했어요`}
          </Txt>
        </View>
      </DarkCard>
      <SongBanner bpm={song.bpm} title={song.title} sub={`Lv ${level}, 무브 ${songBlocks(song.id, level).length}개, ${song.length}`} />
      <Txt size={13} color="MUT">
        방에 있는 사람
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {tiles.map((x, i) => (
          <PlayerTile key={i} {...x} compact />
        ))}
      </View>
      <TextField label="방에서 쓸 이름" placeholder="게스트 4" value={name} onChangeText={setName} maxLength={12} />
      <Txt size={13} lh={1.5} color="MUT">
        가입 없이 들어갑니다. 영상은 이 기기에만 남고, 배틀이 끝나면 계정을 만들 수 있어요. 자리 잡기는 로비에서 안내합니다
      </Txt>
      <BottomCTA primary={{ label: '방에 들어가기', onPress: enter }} secondary={[{ label: '먼저 연습하기', onPress: () => nav.press('prac') }]} />
    </Screen>
  );
}
