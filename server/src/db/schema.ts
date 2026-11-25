/**
 * Postgres 표. 서버 데이터의 원본이다 (Key Value는 여기서 다시 만들 수 있는 캐시).
 * 바꾸면 `npm run db:generate`로 변경 파일(drizzle/)을 만들고 커밋한다. 배포 직전에 자동으로 적용된다.
 */
import { sql } from 'drizzle-orm';
import { boolean, index, integer, pgTable, primaryKey, smallint, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

/** 사용자. 5-1은 게스트만, 5-2에서 소셜 로그인과 이메일을 같은 계정에 붙인다 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  kind: text('kind', { enum: ['guest'] }).notNull().default('guest'),
  /** 보이는 이름. 게스트는 "게스트 {번호}" */
  name: text('name').notNull(),
  /** 전체 랭킹 참여 (설정의 "전체 랭킹에 이름 보이기") */
  rankOptIn: boolean('rank_opt_in').notNull().default(true),
  createdAt: createdAt(),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
});

/** 방. 코드는 열린 방끼리만 겹치지 않으면 된다 */
export const rooms = pgTable(
  'rooms',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    code: text('code').notNull(),
    hostId: uuid('host_id')
      .notNull()
      .references(() => users.id),
    songId: text('song_id').notNull(),
    level: smallint('level').notNull(),
    mode: text('mode', { enum: ['score'] }).notNull().default('score'),
    status: text('status', { enum: ['open', 'playing', 'finished', 'closed'] }).notNull().default('open'),
    maxPlayers: smallint('max_players').notNull().default(4),
    createdAt: createdAt(),
    startedAt: timestamp('started_at', { withTimezone: true }),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    closedAt: timestamp('closed_at', { withTimezone: true }),
  },
  (t) => [uniqueIndex('rooms_code_open').on(t.code).where(sql`${t.status} <> 'closed'`), index('rooms_status_created').on(t.status, t.createdAt)],
);

/** 방에 들어온 사람과 그 판의 점수 */
export const roomMembers = pgTable(
  'room_members',
  {
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    /** 방에서 쓸 이름 */
    name: text('name').notNull(),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
    /** 로비에서 준비됐어요를 눌렀는가 (방장은 늘 준비) */
    ready: boolean('ready').notNull().default(false),
    /** 이번 판 참가자 (시작할 때 정한다) */
    inRound: boolean('in_round').notNull().default(false),
    recordId: uuid('record_id'),
    score: integer('score'),
    bestCombo: smallint('best_combo'),
    stars: smallint('stars'),
    grades: text('grades'),
  },
  (t) => [primaryKey({ columns: [t.roomId, t.userId] })],
);

/**
 * 한 판의 기록. 판정은 기기에서 하고(README "개인정보와 카메라"), 서버는 판정 목록으로 점수를 다시 계산해 검증한다.
 * 영상은 올리지 않는다.
 */
export const records = pgTable(
  'records',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    /** 앱이 만든 고유 키. 같은 기록을 두 번 올려도 하나만 남는다 */
    clientKey: text('client_key').notNull(),
    songId: text('song_id').notNull(),
    level: smallint('level').notNull(),
    /** 파워 무브 빼고 춘 판 (서버도 같은 차트로 점수를 다시 계산한다) */
    noPower: boolean('no_power').notNull().default(false),
    /** 무브마다 판정 한 글자 (a 정확, b 근접, c 어긋남, d 놓침, u 판정 불가) */
    grades: text('grades').notNull(),
    score: integer('score').notNull(),
    bestCombo: smallint('best_combo').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    endedAt: timestamp('ended_at', { withTimezone: true }).notNull(),
    roomId: uuid('room_id').references(() => rooms.id, { onDelete: 'set null' }),
    status: text('status', { enum: ['pending', 'verified', 'rejected'] })
      .notNull()
      .default('pending'),
    rejectReason: text('reject_reason'),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('records_user_client_key').on(t.userId, t.clientKey), index('records_status_created').on(t.status, t.createdAt), index('records_user_created').on(t.userId, t.createdAt)],
);

/** 주마다 곡별 최고 점수. 전체 랭킹은 이번 주 곡별 최고 점수의 합 (README "랭킹") */
export const weeklyBests = pgTable(
  'weekly_bests',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    /** 한국 시간 월요일 0시에 바뀌는 주 (예: 2026-W48) */
    week: text('week').notNull(),
    songId: text('song_id').notNull(),
    score: integer('score').notNull(),
    recordId: uuid('record_id')
      .notNull()
      .references(() => records.id),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.week, t.songId] }), index('weekly_bests_week').on(t.week)],
);
