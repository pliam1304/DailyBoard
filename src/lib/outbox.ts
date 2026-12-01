import { getActiveLocalUserEmail } from './storage.ts';
import type {
  CatyStoreData,
  DayEntry,
  DayPhoto,
  FinanceEntry,
  MusicTrack,
  NoteItem,
  ReminderItem,
  UserProfile,
  VoiceMemo,
} from '@/types/catyboard';

export type OutboxOpPayload =
  | { id: string; kind: 'upsert_board'; profile: UserProfile; syncedTrack?: MusicTrack | null }
  | { id: string; kind: 'upsert_day'; entry: DayEntry }
  | { id: string; kind: 'upsert_photo'; photo: DayPhoto }
  | { id: string; kind: 'delete_photo'; itemId: string; storagePath?: string }
  | { id: string; kind: 'upsert_note'; note: NoteItem }
  | { id: string; kind: 'delete_note'; itemId: string }
  | { id: string; kind: 'upsert_reminder'; reminder: ReminderItem }
  | { id: string; kind: 'delete_reminder'; itemId: string }
  | { id: string; kind: 'upsert_finance'; finance: FinanceEntry }
  | { id: string; kind: 'delete_finance'; itemId: string }
  | { id: string; kind: 'upsert_voice'; voice: VoiceMemo }
  | { id: string; kind: 'delete_voice'; itemId: string }
  | { id: string; kind: 'upsert_track'; track: MusicTrack }
  | { id: string; kind: 'delete_track'; itemId: string };

export type OutboxOp = OutboxOpPayload & {
  boardId?: string;
  queuedAt?: number;
};

const OUTBOX_KEY_PREFIX = 'nameboard_sync_outbox_v2_';

// In-memory binary cache so stripped base64 payloads are available in 0ms within the same session
const inMemoryMediaCache = new Map<
  string,
  { dataUrl?: string; backVoice?: string }
>();

export function resolveOutboxKey(userIdentifier?: string | null): string {
  const raw =
    userIdentifier ||
    (typeof window !== 'undefined' ? getActiveLocalUserEmail() : null) ||
    'guest';
  const safe = raw.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_') || 'guest';
  return `${OUTBOX_KEY_PREFIX}${safe}`;
}

/**
 * Strips multi-hundred-KB base64 image/audio strings from Outbox ops before writing to
 * `localStorage` so `saveOutbox` never hits the 5MB Safari/mobile localStorage quota!
 */
export function stripOutboxOpMedia(op: OutboxOp): OutboxOp {
  if (op.kind === 'upsert_photo') {
    const p = op.photo;
    const backVoice = p.comments?.find(
      (c) => c.id === '__polaroid_back_voice__' && c.text.startsWith('data:')
    )?.text;
    if (p.dataUrl.startsWith('data:') || backVoice) {
      const prev = inMemoryMediaCache.get(p.id) ?? {};
      inMemoryMediaCache.set(p.id, {
        dataUrl: p.dataUrl.startsWith('data:') ? p.dataUrl : prev.dataUrl,
        backVoice: backVoice || prev.backVoice,
      });
    }
    return {
      ...op,
      photo: {
        ...p,
        dataUrl: p.dataUrl.startsWith('data:') ? '' : p.dataUrl,
        comments: p.comments?.map((c) =>
          c.id === '__polaroid_back_voice__' && c.text.startsWith('data:')
            ? { ...c, text: '__idb_audio__' }
            : c
        ),
      },
    };
  }

  if (op.kind === 'upsert_voice') {
    const v = op.voice;
    if (v.dataUrl.startsWith('data:')) {
      inMemoryMediaCache.set(v.id, { dataUrl: v.dataUrl });
    }
    return {
      ...op,
      voice: {
        ...v,
        dataUrl: v.dataUrl.startsWith('data:') ? '' : v.dataUrl,
      },
    };
  }

  return op;
}

/**
 * Restores binary `dataUrl` onto a slim OutboxOp from in-memory session cache or IndexedDB store.
 */
export function rehydrateOutboxOpMedia(
  op: OutboxOp,
  fallbackStore?: CatyStoreData | null
): OutboxOp {
  if (op.kind === 'upsert_photo') {
    const p = op.photo;
    const mem = inMemoryMediaCache.get(p.id);
    const storePhoto = fallbackStore?.photos.find((item) => item.id === p.id);
    const restoredUrl = p.dataUrl || mem?.dataUrl || storePhoto?.dataUrl || '';
    const storeBackVoice = storePhoto?.comments?.find(
      (c) => c.id === '__polaroid_back_voice__'
    )?.text;
    const restoredBackVoice = mem?.backVoice || storeBackVoice;

    return {
      ...op,
      photo: {
        ...p,
        dataUrl: restoredUrl,
        comments: p.comments?.map((c) =>
          c.id === '__polaroid_back_voice__' &&
          (c.text === '__idb_audio__' || !c.text) &&
          restoredBackVoice
            ? { ...c, text: restoredBackVoice }
            : c
        ),
      },
    };
  }

  if (op.kind === 'upsert_voice') {
    const v = op.voice;
    const mem = inMemoryMediaCache.get(v.id);
    const storeVoice = fallbackStore?.voiceMemos?.find((item) => item.id === v.id);
    return {
      ...op,
      voice: {
        ...v,
        dataUrl: v.dataUrl || mem?.dataUrl || storeVoice?.dataUrl || '',
      },
    };
  }

  return op;
}

export function loadOutbox(userIdentifier?: string | null): OutboxOp[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(resolveOutboxKey(userIdentifier));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as OutboxOp[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOutbox(ops: OutboxOp[], userIdentifier?: string | null): void {
  if (typeof window === 'undefined') return;
  const slimmed = ops.map(stripOutboxOpMedia);
  try {
    window.localStorage.setItem(
      resolveOutboxKey(userIdentifier),
      JSON.stringify(slimmed)
    );
  } catch {
    // Slimmed ops are <15KB; ignore only if private browsing blocks storage completely
  }
}

export function enqueueOutboxOp(
  op: OutboxOp,
  userIdentifier?: string | null,
  boardId?: string
): OutboxOp[] {
  const stamped: OutboxOp = {
    ...op,
    boardId: op.boardId ?? boardId,
    queuedAt: op.queuedAt ?? Date.now(),
  };
  const existing = loadOutbox(userIdentifier);
  let filtered = existing.filter((item) => item.id !== stamped.id);

  if (stamped.kind === 'delete_photo') {
    inMemoryMediaCache.delete(stamped.itemId);
    filtered = filtered.filter(
      (item) => !(item.kind === 'upsert_photo' && item.photo.id === stamped.itemId)
    );
  } else if (stamped.kind === 'delete_note') {
    filtered = filtered.filter(
      (item) => !(item.kind === 'upsert_note' && item.note.id === stamped.itemId)
    );
  } else if (stamped.kind === 'delete_reminder') {
    filtered = filtered.filter(
      (item) =>
        !(item.kind === 'upsert_reminder' && item.reminder.id === stamped.itemId)
    );
  } else if (stamped.kind === 'delete_finance') {
    filtered = filtered.filter(
      (item) =>
        !(item.kind === 'upsert_finance' && item.finance.id === stamped.itemId)
    );
  } else if (stamped.kind === 'delete_voice') {
    inMemoryMediaCache.delete(stamped.itemId);
    filtered = filtered.filter(
      (item) => !(item.kind === 'upsert_voice' && item.voice.id === stamped.itemId)
    );
  } else if (stamped.kind === 'upsert_photo') {
    filtered = filtered.filter(
      (item) => !(item.kind === 'delete_photo' && item.itemId === stamped.photo.id)
    );
  } else if (stamped.kind === 'upsert_note') {
    filtered = filtered.filter(
      (item) => !(item.kind === 'delete_note' && item.itemId === stamped.note.id)
    );
  } else if (stamped.kind === 'upsert_reminder') {
    filtered = filtered.filter(
      (item) =>
        !(item.kind === 'delete_reminder' && item.itemId === stamped.reminder.id)
    );
  } else if (stamped.kind === 'upsert_finance') {
    filtered = filtered.filter(
      (item) =>
        !(item.kind === 'delete_finance' && item.itemId === stamped.finance.id)
    );
  } else if (stamped.kind === 'upsert_voice') {
    filtered = filtered.filter(
      (item) => !(item.kind === 'delete_voice' && item.itemId === stamped.voice.id)
    );
  }

  const next = [...filtered, stripOutboxOpMedia(stamped)];
  saveOutbox(next, userIdentifier);
  return next;
}

/**
 * Safely removes only operations whose `queuedAt` timestamp is `<=` the timestamp that was
 * actually sent. If the user typed a newer edit while a request was in flight, the newer
 * edit has a higher `queuedAt` and is preserved untouched in the queue!
 */
export function removeCompletedOutboxOps(
  completedMaxQueuedAtById: Map<string, number>,
  userIdentifier?: string | null
): OutboxOp[] {
  if (completedMaxQueuedAtById.size === 0) {
    return loadOutbox(userIdentifier);
  }
  const latest = loadOutbox(userIdentifier);
  const remaining = latest.filter((item) => {
    const sentAt = completedMaxQueuedAtById.get(item.id);
    if (sentAt === undefined) return true;
    const itemQueuedAt = item.queuedAt ?? 0;
    return itemQueuedAt > sentAt;
  });
  saveOutbox(remaining, userIdentifier);
  return remaining;
}

export function hasPendingOutboxTarget(
  targetItemId: string,
  userIdentifier?: string | null
): boolean {
  if (!targetItemId) return false;
  const ops = loadOutbox(userIdentifier);
  return ops.some((op) => {
    switch (op.kind) {
      case 'upsert_photo':
        return op.photo.id === targetItemId;
      case 'delete_photo':
      case 'delete_note':
      case 'delete_reminder':
      case 'delete_finance':
      case 'delete_voice':
      case 'delete_track':
        return op.itemId === targetItemId;
      case 'upsert_note':
        return op.note.id === targetItemId;
      case 'upsert_reminder':
        return op.reminder.id === targetItemId;
      case 'upsert_finance':
        return op.finance.id === targetItemId;
      case 'upsert_voice':
        return op.voice.id === targetItemId;
      case 'upsert_track':
        return op.track.id === targetItemId;
      default:
        return false;
    }
  });
}
