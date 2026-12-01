import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

// ============================================================================
// 1. Better Auth Core Tables (user, session, account, verification)
// ============================================================================

export const authUsers = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const authSessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
});

export const authAccounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const authVerifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// ============================================================================
// 2. DailyBoard Application Tables (100% aligned with supabase/schema.sql)
// ============================================================================

export const boards = pgTable('boards', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull(),
  boardTitle: text('board_title').notNull().default('Name'),
  catName: text('cat_name').notNull().default('Mochi'),
  partnerCatName: text('partner_cat_name').notNull().default('Latte'),
  catStyle: text('cat_style').notNull().default('hybrid'),
  defaultTheme: text('default_theme').notNull().default('sunlit'),
  boardTexture: text('board_texture').notNull().default('cork'),
  fontStyle: text('font_style').notNull().default('rounded'),
  monthlyBudget: numeric('monthly_budget').notNull().default('8000000'),
  savingGoal: jsonb('saving_goal'),
  activeDecor: jsonb('active_decor'),
  currency: text('currency').notNull().default('VND'),
  journalPinHash: text('journal_pin_hash'),
  activeTrack: jsonb('active_track'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const boardMembers = pgTable(
  'board_members',
  {
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    role: text('role').notNull(),
    email: text('email').notNull().default(''),
    nickname: text('nickname').notNull().default('Him'),
    heartColor: text('heart_color').notNull().default('sky'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.boardId, t.userId] }),
    index('idx_board_members_user').on(t.userId),
  ]
);

export const boardInvitations = pgTable('board_invitations', {
  id: uuid('id').primaryKey().defaultRandom(),
  boardId: uuid('board_id')
    .notNull()
    .references(() => boards.id, { onDelete: 'cascade' }),
  inviterUserId: uuid('inviter_user_id').notNull(),
  inviterNickname: text('inviter_nickname').notNull().default('Him'),
  inviteeEmail: text('invitee_email').notNull(),
  inviteeNickname: text('invitee_nickname').notNull().default('Her'),
  inviteCode: text('invite_code').notNull().unique(),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const dayEntries = pgTable(
  'day_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    entryDate: date('entry_date').notNull(),
    mood: text('mood').notNull().default('chill'),
    partnerMood: text('partner_mood'),
    weather: text('weather').notNull().default('sunny'),
    songTitle: text('song_title'),
    songArtist: text('song_artist'),
    songSource: text('song_source'),
    songUrl: text('song_url'),
    dailyQuote: text('daily_quote'),
    promptAnswers: jsonb('prompt_answers'),
    stickers: jsonb('stickers'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('day_entries_board_id_entry_date_key').on(t.boardId, t.entryDate),
    index('idx_day_entries_board_date').on(t.boardId, t.entryDate),
  ]
);

export const dayPhotos = pgTable(
  'day_photos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').notNull(),
    authorRole: text('author_role').notNull().default('owner'),
    entryDate: date('entry_date').notNull(),
    storagePath: text('storage_path').notNull(),
    caption: text('caption').notNull().default(''),
    washiStyle: text('washi_style').notNull().default('mint-gingham'),
    rotationDeg: numeric('rotation_deg').notNull().default('-2'),
    isCover: boolean('is_cover').notNull().default(true),
    reactions: jsonb('reactions'),
    comments: jsonb('comments'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('idx_day_photos_board_date').on(t.boardId, t.entryDate)]
);

export const notes = pgTable(
  'notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').notNull(),
    authorRole: text('author_role').notNull().default('owner'),
    entryDate: date('entry_date').notNull(),
    kind: text('kind').notNull().default('sticky'),
    title: text('title').notNull().default(''),
    content: text('content').notNull().default(''),
    paperStyle: text('paper_style').notNull().default('cream-torn'),
    isPrivate: boolean('is_private').notNull().default(false),
    unlockDate: date('unlock_date'),
    pinned: boolean('pinned').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('idx_notes_board_date').on(t.boardId, t.entryDate)]
);

export const reminders = pgTable(
  'reminders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').notNull(),
    authorRole: text('author_role').notNull().default('owner'),
    entryDate: date('entry_date').notNull(),
    title: text('title').notNull(),
    dueTime: text('due_time'),
    completed: boolean('completed').notNull().default(false),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    completedByRole: text('completed_by_role'),
    recurrence: text('recurrence').notNull().default('none'),
    category: text('category').notNull().default('life'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('idx_reminders_board_date').on(t.boardId, t.entryDate)]
);

export const financeEntries = pgTable(
  'finance_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').notNull(),
    authorRole: text('author_role').notNull().default('owner'),
    entryDate: date('entry_date').notNull(),
    type: text('type').notNull().default('expense'),
    amount: numeric('amount').notNull(),
    category: text('category').notNull().default('food'),
    moodTag: text('mood_tag').notNull().default('essential'),
    note: text('note').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('idx_finance_board_date').on(t.boardId, t.entryDate)]
);

export const voiceMemos = pgTable(
  'voice_memos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').notNull(),
    authorRole: text('author_role').notNull().default('owner'),
    entryDate: date('entry_date').notNull(),
    title: text('title').notNull().default('Băng thu âm nhỏ'),
    audioDataUrl: text('audio_data_url').notNull(),
    durationSec: integer('duration_sec').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('idx_voice_memos_board_date').on(t.boardId, t.entryDate)]
);

export const musicTracks = pgTable('music_tracks', {
  id: uuid('id').primaryKey().defaultRandom(),
  boardId: uuid('board_id')
    .notNull()
    .references(() => boards.id, { onDelete: 'cascade' }),
  authorId: uuid('author_id').notNull(),
  authorRole: text('author_role').notNull().default('owner'),
  source: text('source').notNull(),
  url: text('url').notNull(),
  embedId: text('embed_id').notNull(),
  isPlaylist: boolean('is_playlist').notNull().default(false),
  spotifyKind: text('spotify_kind'),
  title: text('title').notNull(),
  artistOrChannel: text('artist_or_channel').notNull().default(''),
  vibeTag: text('vibe_tag').notNull().default('chill'),
  isFavorite: boolean('is_favorite').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
