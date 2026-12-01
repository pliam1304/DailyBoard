import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { and, desc, eq } from 'drizzle-orm';
import { getDrizzleDb, isDrizzleConfigured, schema } from '@/db';
import { getBetterAuth } from '@/lib/auth';
import { isUuid } from '@/lib/sharing';

export const runtime = 'nodejs';

async function resolveAuthenticatedIdentity(request: Request): Promise<{
  userId: string;
  email: string;
} | null> {
  // 1. Check Better Auth session cookie/header first when Better Auth is enabled
  const betterAuth = getBetterAuth();
  if (betterAuth) {
    try {
      const session = await betterAuth.api.getSession({
        headers: request.headers,
      });
      if (session?.user?.id && session.user.email) {
        return {
          userId: session.user.id,
          email: session.user.email.toLowerCase(),
        };
      }
    } catch {
      // Fall through to Supabase Bearer token verification
    }
  }

  // 2. Verify Supabase Auth Bearer JWT token (seamless compatibility with existing accounts)
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : '';
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (token && supabaseUrl && supabaseAnon) {
    const supabase = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data.user) {
      return {
        userId: data.user.id,
        email: (data.user.email || '').toLowerCase(),
      };
    }
  }

  return null;
}

export async function GET(request: Request) {
  if (!isDrizzleConfigured()) {
    return NextResponse.json({ drizzleConfigured: false }, { status: 200 });
  }

  const db = getDrizzleDb();
  if (!db) {
    return NextResponse.json({ drizzleConfigured: false }, { status: 200 });
  }

  const identity = await resolveAuthenticatedIdentity(request);
  if (!identity) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const boardId = url.searchParams.get('boardId') || '';
  if (!isUuid(boardId)) {
    return NextResponse.json({ drizzleConfigured: true, ready: true });
  }

  // Verify board membership via Drizzle ORM before returning board rows
  const memberships = await db
    .select()
    .from(schema.boardMembers)
    .where(eq(schema.boardMembers.boardId, boardId));

  const isMember = memberships.some(
    (m) =>
      m.userId === identity.userId ||
      (identity.email && m.email.toLowerCase() === identity.email)
  );
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [boardRow, entries, photos, boardNotes, boardReminders, finances, voices, tracks] =
    await Promise.all([
      db
        .select()
        .from(schema.boards)
        .where(eq(schema.boards.id, boardId))
        .limit(1),
      db
        .select()
        .from(schema.dayEntries)
        .where(eq(schema.dayEntries.boardId, boardId)),
      db
        .select()
        .from(schema.dayPhotos)
        .where(eq(schema.dayPhotos.boardId, boardId))
        .orderBy(desc(schema.dayPhotos.createdAt)),
      db
        .select()
        .from(schema.notes)
        .where(eq(schema.notes.boardId, boardId))
        .orderBy(desc(schema.notes.createdAt)),
      db
        .select()
        .from(schema.reminders)
        .where(eq(schema.reminders.boardId, boardId)),
      db
        .select()
        .from(schema.financeEntries)
        .where(eq(schema.financeEntries.boardId, boardId))
        .orderBy(desc(schema.financeEntries.createdAt)),
      db
        .select()
        .from(schema.voiceMemos)
        .where(eq(schema.voiceMemos.boardId, boardId))
        .orderBy(desc(schema.voiceMemos.createdAt)),
      db
        .select()
        .from(schema.musicTracks)
        .where(eq(schema.musicTracks.boardId, boardId))
        .orderBy(desc(schema.musicTracks.createdAt)),
    ]);

  // Enforce private note ownership at the Drizzle Server layer as well
  const visibleNotes = boardNotes.filter(
    (n) => !n.isPrivate || n.authorId === identity.userId
  );

  return NextResponse.json({
    drizzleConfigured: true,
    board: boardRow[0] ?? null,
    members: memberships,
    dayEntries: entries,
    photos,
    notes: visibleNotes,
    reminders: boardReminders,
    finance: finances,
    voiceMemos: voices,
    tracks,
  });
}

export async function POST(request: Request) {
  const db = getDrizzleDb();
  if (!db) {
    return NextResponse.json({ drizzleConfigured: false }, { status: 503 });
  }

  const identity = await resolveAuthenticatedIdentity(request);
  if (!identity) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    boardId?: string;
    action?: 'ping' | 'delete_item';
    table?: 'notes' | 'reminders' | 'finance_entries' | 'voice_memos' | 'music_tracks';
    itemId?: string;
  } | null;

  if (!body?.boardId || !isUuid(body.boardId)) {
    return NextResponse.json({ error: 'Invalid boardId' }, { status: 400 });
  }

  const membership = await db
    .select()
    .from(schema.boardMembers)
    .where(eq(schema.boardMembers.boardId, body.boardId));

  const isMember = membership.some(
    (m) =>
      m.userId === identity.userId ||
      (identity.email && m.email.toLowerCase() === identity.email)
  );
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (body.action === 'delete_item' && body.itemId && isUuid(body.itemId)) {
    switch (body.table) {
      case 'notes':
        await db
          .delete(schema.notes)
          .where(
            and(
              eq(schema.notes.id, body.itemId),
              eq(schema.notes.boardId, body.boardId)
            )
          );
        break;
      case 'reminders':
        await db
          .delete(schema.reminders)
          .where(
            and(
              eq(schema.reminders.id, body.itemId),
              eq(schema.reminders.boardId, body.boardId)
            )
          );
        break;
      case 'finance_entries':
        await db
          .delete(schema.financeEntries)
          .where(
            and(
              eq(schema.financeEntries.id, body.itemId),
              eq(schema.financeEntries.boardId, body.boardId)
            )
          );
        break;
      case 'voice_memos':
        await db
          .delete(schema.voiceMemos)
          .where(
            and(
              eq(schema.voiceMemos.id, body.itemId),
              eq(schema.voiceMemos.boardId, body.boardId)
            )
          );
        break;
      case 'music_tracks':
        await db
          .delete(schema.musicTracks)
          .where(
            and(
              eq(schema.musicTracks.id, body.itemId),
              eq(schema.musicTracks.boardId, body.boardId)
            )
          );
        break;
    }
  }

  return NextResponse.json({ ok: true, engine: 'drizzle-orm' });
}
