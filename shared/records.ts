/**
 * 한 판의 기록과 검증 규칙 (서버의 기록 검증 작업이 쓴다).
 * 판정은 기기에서 한다. 서버는 판정 목록으로 점수를 다시 계산해 보낸 점수와 맞는지, 춘 시간이 곡 길이와 비슷한지 본다.
 * 기기 판정을 서버가 다시 할 수는 없으므로 "그럴듯한지"까지만 본다.
 */
import { scoreBlocks, type Grade } from './score';
import { SONGS, songBlocks, songSeconds, type SongId } from './songs';

export type RecordInput = {
  /** 앱이 만든 고유 키. 같은 기록을 다시 보내도 하나만 남는다 */
  clientKey: string;
  songId: SongId;
  level: number;
  noPower?: boolean;
  /** 무브마다 판정 한 글자 (a 정확, b 근접, c 어긋남, d 놓침, u 판정 불가) */
  grades: string;
  score: number;
  bestCombo: number;
  startedAt: string;
  endedAt: string;
  /** 방에서 춘 판이면 방 코드 */
  roomCode?: string;
};

export type RecordCheck = { ok: true; score: number; max: number; judged: number; total: number; rankable: boolean } | { ok: false; reason: RejectReason };

export type RejectReason = 'unknown_song' | 'locked_level' | 'bad_grades' | 'score_mismatch' | 'bad_time' | 'too_short' | 'too_long' | 'future' | 'too_many';

/** 1시간에 검증하는 기록 수 (기기 하나가 곡을 계속 춰도 넘지 않을 만큼) */
export const RECORDS_PER_HOUR = 60;

export function checkRecord(r: Omit<RecordInput, 'clientKey'>, now: Date = new Date()): RecordCheck {
  const song = SONGS.find((s) => s.id === r.songId);
  if (!song) return { ok: false, reason: 'unknown_song' };
  // Lv 4와 Lv 5는 화면에서 준비 중이다
  if (![1, 2, 3].includes(r.level)) return { ok: false, reason: 'locked_level' };
  const blocks = songBlocks(song.id, r.level, { noPower: r.noPower });
  if (r.grades.length !== blocks.length || !/^[abcdu]+$/.test(r.grades)) return { ok: false, reason: 'bad_grades' };
  const res = scoreBlocks(blocks.map((b, i) => ({ difficulty: b.difficulty, section: b.section, grade: r.grades[i] as Grade })));
  if (res.score !== r.score || res.best !== r.bestCombo) return { ok: false, reason: 'score_mismatch' };
  const start = Date.parse(r.startedAt);
  const end = Date.parse(r.endedAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return { ok: false, reason: 'bad_time' };
  if (end > now.getTime() + 5 * 60_000) return { ok: false, reason: 'future' };
  const secs = (end - start) / 1000;
  if (secs < songSeconds(song) * 0.9) return { ok: false, reason: 'too_short' };
  if (secs > 3600) return { ok: false, reason: 'too_long' };
  return { ok: true, score: res.score, max: res.max, judged: res.judged, total: res.total, rankable: res.rankable };
}
