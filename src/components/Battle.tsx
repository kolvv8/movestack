import * as Clipboard from 'expo-clipboard';
import { View } from 'react-native';

import { Row } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Card, DarkCard, TipBox } from '@/components/Card';
import { ChartLine } from '@/components/Move';
import { Avatar } from '@/components/People';
import { StarRow } from '@/components/Score';
import { Txt } from '@/components/Txt';
import { tr, useLang } from '@/i18n';
import { DEMO_ROOM, roomLink } from '@/config';
import { songBlocks, songById, type SongId } from '@/data/songs';
import { color, radius, shadow, type ColorName } from '@/theme/tokens';

export type Player = { letter: string; name: string; tone: ColorName };

export const ME: Player = { letter: '나', name: '나', tone: 'ACC' };
export const JIWOO: Player = { letter: '지', name: '지우', tone: 'AV1' };
export const HARIN: Player = { letter: '하', name: '하린', tone: 'AV2' };
export const DOYUN: Player = { letter: '도', name: '도윤', tone: 'AV3' };

/** 참가자 칸: 아바타, 이름, 상태 꼬리표 (준비되면 INK, 아니면 점선) */
export function PlayerTile({ p, status, ready, compact }: { p: Player; status: string; ready: boolean; compact?: boolean }) {
  // 세 칸으로 좁게 놓일 때 영어 이름처럼 긴 이름은 조금 작게
  const lang = useLang((s) => s.lang);
  const small = compact && tr(p.name, lang).length > 3;
  return (
    <View style={{ flex: 1, minWidth: 0, height: 92, borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, padding: 12, justifyContent: 'space-between' }}>
      <Row gap={small ? 8 : 10}>
        <Avatar letter={p.letter} tone={p.tone} size={small ? 32 : 36} />
        <Txt size={small ? 16 : 18} numberOfLines={1} style={{ flexShrink: 1 }}>
          {p.name}
        </Txt>
      </Row>
      <View style={{ alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: ready ? color.INK : 'transparent', borderWidth: ready ? 0 : 1, borderStyle: 'dashed', borderColor: color.MUT }}>
        <Txt size={13} lh={1.3} color={ready ? 'WHITE' : 'MUT'}>
          {status}
        </Txt>
      </View>
    </View>
  );
}

/** 방 코드 카드: 코드 여섯 칸, 방 링크, 링크 복사(클립보드에 복사), QR 보기, 팔로잉 초대 */
export function RoomCodeCard({ onPress, code = DEMO_ROOM }: { onPress: (to: string) => void; code?: string }) {
  const copy = () => {
    void Clipboard.setStringAsync(`https://${roomLink(code)}`).catch(() => undefined);
    onPress('t4');
  };
  return (
    <Card r={20} padding={14} style={{ paddingHorizontal: 16, gap: 10 }}>
      <Row justify="space-between" align="baseline">
        <Txt size={13} color="MUT">
          방 코드
        </Txt>
        <Txt size={13} color="MUT">
          {roomLink(code)}
        </Txt>
      </Row>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {code.split('').map((c, i) => (
          <View key={i} style={{ flex: 1, height: 50, borderRadius: radius.r10, backgroundColor: color.BG, borderWidth: 1, borderColor: color.LINE, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={26} lh={1}>
              {c}
            </Txt>
          </View>
        ))}
      </View>
      <Row>
        <SmallButton label="링크 복사" variant="outline" style={{ flex: 1 }} onPress={copy} />
        <SmallButton label="QR 보기" variant="outline" style={{ flex: 1 }} onPress={() => onPress('t5')} />
        <SmallButton label="팔로잉 초대" variant="outline" style={{ flex: 1 }} onPress={() => onPress('t6')} />
      </Row>
    </Card>
  );
}

/** 로비 곡 카드 (어두운 카드에 차트 한 줄) */
export function LobbySong({ songId = 'a', level = 2 }: { songId?: SongId; level?: number }) {
  const song = songById(songId);
  const blocks = songBlocks(songId, level);
  return (
    <DarkCard r={18} padding={12} style={{ paddingHorizontal: 16, gap: 8 }}>
      <Row justify="space-between" align="baseline">
        <Txt size={19} color="WHITE">
          {song.title}
        </Txt>
        <Txt size={13} color="DMU">{`${song.bpm} BPM, Lv ${level}, 무브 ${blocks.length}개`}</Txt>
      </Row>
      <ChartLine blocks={blocks} />
    </DarkCard>
  );
}

/**
 * 로비 (3-2 방장, 3-10 게스트). 방에 들어가 있으면 실제 방(code, 곡, onCta), 아니면 예시 데이터로
 * 시작하기가 바로 배틀 플레이로 간다 (startB).
 */
export function Lobby({
  players,
  cta,
  note,
  onPress,
  onCta,
  code,
  songId,
  level,
}: {
  players: { p: Player; status: string; ready: boolean }[];
  cta: string;
  note?: string;
  onPress: (to: string) => void;
  onCta?: () => void;
  code?: string;
  songId?: SongId;
  level?: number;
}) {
  const rows = [players.slice(0, 2), players.slice(2, 4)].filter((r) => r.length);
  return (
    <>
      <RoomCodeCard onPress={onPress} code={code} />
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          {r.map((x, j) => (
            <PlayerTile key={j} {...x} />
          ))}
        </View>
      ))}
      <LobbySong songId={songId} level={level} />
      <TipBox style={{ borderRadius: radius.r16 }}>
        <Txt size={14} lh={1.5}>
          어려운 무브일수록 점수가 크고 후렴은 2배입니다. 점수가 같으면 최고 콤보가 긴 사람이 앞섭니다
        </Txt>
      </TipBox>
      <BottomCTA primary={{ label: cta, onPress: onCta ?? (() => onPress('startB')) }} note={note} />
    </>
  );
}

export type Ranked = { p: Player; score: number; stars: number; combo: number; me?: boolean };

/** 배틀 순위 (점수가 같으면 최고 콤보가 긴 사람이 앞선다) */
export const BATTLE: Ranked[] = [
  { p: JIWOO, score: 5080, stars: 4, combo: 7 },
  { p: ME, score: 4700, stars: 4, combo: 5, me: true },
  { p: HARIN, score: 4230, stars: 3, combo: 4 },
  { p: DOYUN, score: 2910, stars: 2, combo: 3 },
].sort((a, b) => b.score - a.score || b.combo - a.combo);

/** 배틀 순위 줄: 순위, 아바타, 이름과 별, 점수. 내 줄은 ACC 테두리 */
export function RankCard({ r, rank }: { r: Ranked; rank: number }) {
  return (
    <View
      style={{
        minHeight: 62,
        borderRadius: radius.r16,
        backgroundColor: color.CARD,
        borderWidth: r.me ? 2 : 1,
        borderColor: color[r.me ? 'ACC' : 'LINE'],
        boxShadow: shadow.card,
        paddingVertical: r.me ? 7 : 8,
        paddingHorizontal: r.me ? 11 : 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Txt size={22} color={rank === 1 ? 'ACC' : 'INK'} style={{ width: 16 }}>
        {String(rank)}
      </Txt>
      <Avatar letter={r.p.letter} tone={r.p.tone} size={34} />
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Txt size={16}>{r.p.name}</Txt>
        <StarRow count={r.stars} tone="light" size={11} />
      </View>
      <Txt size={22}>{r.score.toLocaleString('en-US')}</Txt>
    </View>
  );
}

/** 배틀 결과 머리 카드 (1위) */
export function WinnerCard({ p, sub, title }: { p: Player; sub: string; title: string }) {
  return (
    <DarkCard r={22} padding={16} style={{ paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Avatar letter={p.letter} tone={p.tone} size={56} />
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={13} color="DMU">
          {sub}
        </Txt>
        <Txt size={36} lh={1.1} color="WHITE">
          {title}
        </Txt>
      </View>
    </DarkCard>
  );
}
