/**
 * 예시 곡과 음원. 곡 데이터와 차트는 서버와 함께 쓰므로 shared/songs.ts에 있고, 여기는 음원을 붙인다.
 * 음원은 3단계 임시 음원이다 (tools/build-audio.mjs로 만든 드럼과 베이스, 첫 박이 0초).
 */
import type { AudioSource } from 'expo-audio';

import { SONGS as SONG_DATA, type Song as SongData, type SongId } from '@shared/songs';

export { chartStats, featuredMoves, levelKey, moveName, nextMoveIn, SONG_BEATS, songBlocks, songSeconds, songSections, whereMove, withoutPower, type SongBlock, type SongId } from '@shared/songs';

export type Song = SongData & { audio: AudioSource };

const AUDIO: Record<SongId, AudioSource> = {
  a: require('../../assets/audio/song-a.mp3'),
  b: require('../../assets/audio/song-b.mp3'),
  c: require('../../assets/audio/song-c.mp3'),
};

export const SONGS: Song[] = SONG_DATA.map((s) => ({ ...s, audio: AUDIO[s.id] }));

export const songById = (id: SongId): Song => SONGS.find((s) => s.id === id)!;
