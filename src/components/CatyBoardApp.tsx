'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  CalendarDays,
  Heart,
  History,
  LayoutGrid,
  Lock,
  NotebookPen,
  RotateCcw,
  Shield,
  Unlock,
  X,
} from 'lucide-react';
import type { RealtimeChannel, User } from '@supabase/supabase-js';
import { ambientEngine } from '@/lib/audio';
import { BoardRepository } from '@/lib/boardRepository';
import { isPureCapsuleNote } from '@/lib/capsules';
import { getCatOutfitFromProfile } from '@/lib/catWardrobe';
import type { ClosetSectionId } from '@/components/cat/CatWardrobeModal';
import { formatShortDate, formatVnd, toLocalDateKey } from '@/lib/date';
import { type OutboxOp } from '@/lib/outbox';
import { calculateStreakDetails } from '@/lib/prompts';
import { registerServiceWorker, sendLocalNotification } from '@/lib/pwa';
import {
  computeFishPoints,
  getRemindersForDateWithRecurrence,
  pickThrowbackPhoto,
  type SearchHit,
} from '@/lib/search';
import {
  checkRateLimit,
  DEV_ADMIN_PASSWORD_HASH,
  hashJournalPin,
  isDevAdminEmail,
  recordRateLimitFailure,
  resetRateLimit,
  verifyJournalPin,
} from '@/lib/security';
import {
  applySharingSyncMetaToDecor,
  buildInviteUrl,
  createUuid,
  DEFAULT_BOARD_TITLE,
  DEFAULT_OWNER_NICKNAME,
  extractInviteCodeFromInput,
  extractSharingSyncMetaFromDecor,
  getMemberHeart,
  getMemberNickname,
  inviteSecondPerson,
  isItemVisibleToViewer,
  isSharedDuo,
  loadPendingInviteCode,
  renameMember,
  revertToSoloBoard,
  savePendingInviteCode,
  shouldAutoJoinPendingInvite,
} from '@/lib/sharing';
import {
  createEmptyStore,
  createFreshAccountStore,
  ensureDayEntry,
  getActiveLocalUserEmail,
  loadCloudConfig,
  loadLocalAccounts,
  loadStore,
  saveDevCloudConfig,
  saveLocalAccounts,
  saveStore,
  scheduleSaveStore,
  setActiveLocalUserEmail,
} from '@/lib/storage';
import type {
  InvitationPreview,
  OnlineMemberPresence,
} from '@/lib/supabaseSync';
import { AuthScreen, type SignupPayload } from '@/components/auth/AuthScreen';
import { DailyPromptCard } from '@/components/board/DailyPromptCard';
import { FinancePanel } from '@/components/board/FinancePanel';
import { NotesAndLetters } from '@/components/board/NotesAndLetters';
import { PolaroidGallery } from '@/components/board/PolaroidGallery';
import {
  QuickCheckinCard,
  type QuickComposerKind,
} from '@/components/board/QuickCheckinCard';
import { RemindersPanel } from '@/components/board/RemindersPanel';
import { VoiceMemoCard } from '@/components/board/VoiceMemoCard';
import { MiniCapsuleJarCard } from '@/components/capsule/MiniCapsuleJarCard';
import { CatCompanion } from '@/components/cat/CatCompanion';
import { FocusPomodoroCard } from '@/components/cat/FocusPomodoroCard';
import { AppTopBar } from '@/components/layout/AppTopBar';
import { MobileDock, type DockTab } from '@/components/layout/MobileDock';
import { LofiPlayer } from '@/components/music/LofiPlayer';
import type {
  BoardInvitation,
  BoardTexture,
  CatMood,
  CatyStoreData,
  CloudConfig,
  DayPhoto,
  FinanceEntry,
  HeartColor,
  MemberRole,
  MusicTrack,
  NoteItem,
  ReminderItem,
  SavingGoal,
  SyncScopeMode,
  ThemeMode,
  UserProfile,
  VoiceMemo,
  WeatherType,
} from '@/types/catyboard';

const SearchCommandModal = dynamic(
  () =>
    import('@/components/board/SearchCommandModal').then(
      (m) => m.SearchCommandModal
    ),
  { ssr: false }
);
const ScrapbookCalendar = dynamic(
  () =>
    import('@/components/calendar/ScrapbookCalendar').then(
      (m) => m.ScrapbookCalendar
    ),
  { ssr: false }
);
const DailySnapshotModal = dynamic(
  () =>
    import('@/components/snapshot/DailySnapshotModal').then(
      (m) => m.DailySnapshotModal
    ),
  { ssr: false }
);
const EndOfDayWizardModal = dynamic(
  () =>
    import('@/components/snapshot/EndOfDayWizardModal').then(
      (m) => m.EndOfDayWizardModal
    ),
  { ssr: false }
);
const SyncSettingsModal = dynamic(
  () =>
    import('@/components/sync/SyncSettingsModal').then(
      (m) => m.SyncSettingsModal
    ),
  { ssr: false }
);
const SharedBoardModal = dynamic(
  () =>
    import('@/components/sync/SharedBoardModal').then(
      (m) => m.SharedBoardModal
    ),
  { ssr: false }
);
const CapsuleJarModal = dynamic(
  () =>
    import('@/components/capsule/CapsuleJarModal').then(
      (m) => m.CapsuleJarModal
    ),
  { ssr: false }
);
const CozyDeskModal = dynamic(
  () =>
    import('@/components/desk/CozyDeskModal').then((m) => m.CozyDeskModal),
  { ssr: false }
);
const LetGoBonfireModal = dynamic(
  () =>
    import('@/components/capsule/LetGoBonfireModal').then(
      (m) => m.LetGoBonfireModal
    ),
  { ssr: false }
);
const CatWardrobeModal = dynamic(
  () =>
    import('@/components/cat/CatWardrobeModal').then(
      (m) => m.CatWardrobeModal
    ),
  { ssr: false }
);

type BoardTab = DockTab;
type PlannerSection = 'all' | 'reminders' | 'finance' | 'notes';

const SURFACE_CLASS_BY_TEXTURE: Record<BoardTexture, string> = {
  cork: 'corkboard-surface',
  linen: 'surface-linen',
  'grid-paper': 'surface-grid-paper',
  walnut: 'surface-walnut',
};

export function CatyBoardApp() {
  const [cloudConfig, setCloudConfig] = useState<CloudConfig>(() =>
    loadCloudConfig()
  );
  const repo = useMemo(() => new BoardRepository(cloudConfig), [cloudConfig]);

  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [localUserEmail, setLocalUserEmail] = useState<string | null>(null);

  const [store, setStore] = useState<CatyStoreData | null>(null);
  const storeRef = useRef<CatyStoreData | null>(null);
  useEffect(() => {
    storeRef.current = store;
  }, [store]);

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    toLocalDateKey()
  );
  const [theme, setTheme] = useState<ThemeMode>('sunlit');
  const [activeTab, setActiveTab] = useState<BoardTab>('overview');
  const [plannerSection, setPlannerSection] = useState<PlannerSection>('all');

  // Calm mobile home screen: composers stay closed until toggled or Quick-Add tapped
  const [quickComposers, setQuickComposers] = useState<
    Record<QuickComposerKind, boolean>
  >({
    photo: false,
    note: false,
    reminder: false,
    voice: false,
  });

  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(null);
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [windDownOpen, setWindDownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [closetSection, setClosetSection] = useState<ClosetSectionId>('body');
  const [capsuleJarOpen, setCapsuleJarOpen] = useState(false);
  const [capsuleJarMode, setCapsuleJarMode] = useState<'jar' | 'compose'>('jar');
  const [bonfireOpen, setBonfireOpen] = useState(false);
  const [cozyDeskOpen, setCozyDeskOpen] = useState(false);
  const [warmAmberOn, setWarmAmberOn] = useState(false);
  const [privacyShieldOn, setPrivacyShieldOn] = useState(false);
  const [shieldPinInput, setShieldPinInput] = useState('');
  const [shieldPinError, setShieldPinError] = useState('');
  const [deskTreat, setDeskTreat] = useState<{
    emoji: string;
    label: string;
    fromNickname?: string;
  } | null>(null);

  const [syncStatus, setSyncStatus] = useState<string>('Đã đồng bộ ✓');
  const [incomingInvites, setIncomingInvites] = useState<BoardInvitation[]>([]);
  const [urlInviteCode, setUrlInviteCode] = useState<string>('');
  const [invitePreview, setInvitePreview] = useState<InvitationPreview | null>(
    null
  );
  const [inviteBannerError, setInviteBannerError] = useState<string>('');
  const [inviteJoinBusy, setInviteJoinBusy] = useState<boolean>(false);
  const [onlineMembers, setOnlineMembers] = useState<OnlineMemberPresence[]>(
    []
  );
  const [heartToast, setHeartToast] = useState<string | null>(null);
  const [undoToast, setUndoToast] = useState<
    | { label: string; kind: 'reminder'; item: ReminderItem }
    | { label: string; kind: 'finance'; item: FinanceEntry }
    | { label: string; kind: 'note'; item: NoteItem }
    | { label: string; kind: 'voice'; item: VoiceMemo }
    | null
  >(null);
  const [passwordRecoveryOpen, setPasswordRecoveryOpen] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [recoveryMsg, setRecoveryMsg] = useState('');

  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepMusicQueueRef = useRef<(() => void) | null>(null);
  const realtimeChannelRef = useRef<RealtimeChannel | null>(null);
  const notifiedRemindersRef = useRef<Set<string>>(new Set());
  const hydratedUserIdRef = useRef<string | null>(null);
  const inviteJoinInFlightRef = useRef<boolean>(false);
  const rememberLoginRef = useRef<boolean>(true);
  const manualThemeToggledRef = useRef<boolean>(false);
  const pendingSignupMetaRef = useRef<{
    boardTitle: string;
    nickname: string;
  } | null>(null);

  const activeAccountEmail = cloudUser?.email?.toLowerCase() || localUserEmail;

  const clearPendingInviteState = useCallback(() => {
    setUrlInviteCode('');
    setInvitePreview(null);
    setInviteBannerError('');
    savePendingInviteCode(null);
    if (
      typeof window !== 'undefined' &&
      window.location.search.includes('invite=')
    ) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('invite');
      window.history.replaceState(
        null,
        '',
        `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`
      );
    }
  }, []);

  const applyLoadedStore = useCallback(
    (loaded: CatyStoreData, emailKey: string | null) => {
      setStore(loaded);
      storeRef.current = loaded;
      if (!manualThemeToggledRef.current) {
        const currentHour =
          typeof window !== 'undefined' ? new Date().getHours() : 12;
        const autoNight =
          loaded.profile.defaultTheme === 'cozy-night' ||
          currentHour >= 19 ||
          currentHour < 5;
        setTheme(autoNight ? 'cozy-night' : 'sunlit');
      }
      if (loaded.syncedTrack) {
        setActiveTrack(loaded.syncedTrack);
      }
      if (emailKey) {
        setActiveLocalUserEmail(emailKey, rememberLoginRef.current);
        void saveStore(loaded, emailKey);
      }
    },
    []
  );

  const hydrateCloudUserBoard = useCallback(
    async (
      user: User,
      customInitialMeta?: {
        boardTitle?: string;
        nickname?: string;
        joinInviteCode?: string;
      }
    ) => {
      const client = repo.getClient();
      if (!client) return;

      hydratedUserIdRef.current = user.id;
      const emailKey = (user.email || user.id).toLowerCase();
      setCloudUser(user);
      setLocalUserEmail(emailKey);
      setActiveLocalUserEmail(emailKey, rememberLoginRef.current);
      setSyncStatus('Đang tải dữ liệu...');

      const metaFromAuth = user.user_metadata as
        | { board_title?: string; nickname?: string }
        | undefined;
      const initialTitle =
        customInitialMeta?.boardTitle ||
        pendingSignupMetaRef.current?.boardTitle ||
        metaFromAuth?.board_title ||
        DEFAULT_BOARD_TITLE;
      const initialNickname =
        customInitialMeta?.nickname ||
        pendingSignupMetaRef.current?.nickname ||
        metaFromAuth?.nickname ||
        DEFAULT_OWNER_NICKNAME;

      const localBase = await loadStore(emailKey, {
        email: emailKey,
        boardTitle: initialTitle,
        nickname: initialNickname,
      });
      applyLoadedStore(localBase, emailKey);

      const autoJoinCode = extractInviteCodeFromInput(
        customInitialMeta?.joinInviteCode ||
          (shouldAutoJoinPendingInvite() ? loadPendingInviteCode() : '')
      );

      try {
        const pending = await repo.listMyPendingInvites();
        setIncomingInvites(pending);

        if (autoJoinCode && !inviteJoinInFlightRef.current) {
          inviteJoinInFlightRef.current = true;
          try {
            const joinedBoardId = await repo.acceptInvitation(
              autoJoinCode,
              initialNickname
            );
            clearPendingInviteState();
            const pulledShared = await repo.pullBoard(
              user,
              joinedBoardId,
              localBase
            );
            applyLoadedStore(pulledShared, emailKey);
            setIncomingInvites([]);
            setSyncStatus('Đã kết nối không gian chung ✓');
            setHeartToast('Đã kết nối vào không gian đồng hành!');
            setTimeout(() => setHeartToast(null), 3200);
            return;
          } catch (joinErr) {
            const msg =
              joinErr instanceof Error
                ? joinErr.message
                : 'Không thể tham gia bảng chung.';
            savePendingInviteCode(autoJoinCode, { autoJoin: false });
            setUrlInviteCode(autoJoinCode);
            setInviteBannerError(msg);
          } finally {
            inviteJoinInFlightRef.current = false;
          }
        }

        let boardId = localBase.sharing.boardId || '';
        try {
          boardId = await repo.ensureBoard(localBase);
        } catch (ensureErr) {
          if (!boardId) throw ensureErr;
        }

        const baseWithBoardId: CatyStoreData = {
          ...localBase,
          sharing: {
            ...localBase.sharing,
            boardId,
          },
        };
        applyLoadedStore(baseWithBoardId, emailKey);

        if (
          !localBase.sharing.boardId ||
          localBase.sharing.boardId === boardId
        ) {
          await repo.flushQueue(
            user,
            boardId,
            baseWithBoardId.sharing.activeRole,
            baseWithBoardId
          );
        }
        const pulled = await repo.pullBoard(user, boardId, baseWithBoardId);
        applyLoadedStore(pulled, emailKey);
        setSyncStatus('Đã đồng bộ ✓');
      } catch {
        setSyncStatus('Đã lưu trên máy ✓');
      } finally {
        pendingSignupMetaRef.current = null;
      }
    },
    [repo, applyLoadedStore, clearPendingInviteState]
  );

  // Boot: register Service Worker, check ?invite=CODE, and restore persistent login session
  useEffect(() => {
    registerServiceWorker();
    let detectedInvite = '';
    if (typeof window !== 'undefined') {
      const rawParam = new URLSearchParams(window.location.search).get(
        'invite'
      );
      if (rawParam) {
        detectedInvite = extractInviteCodeFromInput(rawParam);
        if (detectedInvite) {
          savePendingInviteCode(detectedInvite);
        }
      } else {
        detectedInvite = loadPendingInviteCode();
      }
      if (detectedInvite) {
        setUrlInviteCode(detectedInvite);
      }
    }

    let cancelled = false;

    if (detectedInvite) {
      void repo
        .previewInvitation(detectedInvite)
        .then((preview) => {
          if (!cancelled && preview) {
            setInvitePreview(preview);
          }
        })
        .catch(() => {});
    }

    void (async () => {
      const savedEmail = getActiveLocalUserEmail();
      if (savedEmail) {
        const accounts = loadLocalAccounts();
        const localMeta = accounts[savedEmail];
        setLocalUserEmail(savedEmail);
        const loaded = await loadStore(savedEmail, {
          email: savedEmail,
          boardTitle: localMeta?.boardTitle || DEFAULT_BOARD_TITLE,
          nickname: localMeta?.nickname || DEFAULT_OWNER_NICKNAME,
        });
        if (!cancelled) {
          applyLoadedStore(loaded, savedEmail);
          setAuthChecking(false);
        }
      }

      const client = repo.getClient();
      if (client) {
        try {
          const { data: sessionData } = await client.auth.getSession();
          const sessionUser = sessionData?.session?.user;
          if (sessionUser && !cancelled) {
            await hydrateCloudUserBoard(sessionUser);
          }
        } catch {
          // Offline or token expired: keep remembered local session intact
        }
      }

      if (!cancelled) {
        setAuthChecking(false);
      }
    })();

    const client = repo.getClient();
    if (client) {
      const { data: sub } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setPasswordRecoveryOpen(true);
        }
        if (
          session?.user &&
          hydratedUserIdRef.current !== session.user.id
        ) {
          void hydrateCloudUserBoard(session.user);
        } else if (event === 'SIGNED_OUT') {
          hydratedUserIdRef.current = null;
          setCloudUser(null);
          setOnlineMembers([]);
          setIncomingInvites([]);
        }
      });

      return () => {
        cancelled = true;
        sub.subscription.unsubscribe();
      };
    }

    return () => {
      cancelled = true;
    };
  }, [repo, hydrateCloudUserBoard, applyLoadedStore]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void import('@/components/cat/CatWardrobeModal');
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for instant search & Cmd+Shift+L for Privacy Shield
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'l'
      ) {
        e.preventDefault();
        setPrivacyShieldOn(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const updateStore = useCallback(
    (updater: (prev: CatyStoreData) => CatyStoreData) => {
      setStore((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        storeRef.current = next;
        scheduleSaveStore(next, activeAccountEmail);
        return next;
      });
    },
    [activeAccountEmail]
  );

  const flushCloudQueue = useCallback(
    async (user: User, boardId: string, role: MemberRole) => {
      setSyncStatus('Đang đồng bộ...');
      const res = await repo.flushQueue(user, boardId, role, storeRef.current);
      if (res.syncedPhotoIds.length > 0) {
        const syncedSet = new Set(res.syncedPhotoIds);
        updateStore((prev) => ({
          ...prev,
          photos: prev.photos.map((p) =>
            syncedSet.has(p.id)
              ? {
                  ...p,
                  syncState: 'synced',
                  storagePath: res.syncedPhotoPaths[p.id] || p.storagePath,
                }
              : p
          ),
        }));
      }
      setSyncStatus(
        res.remaining > 0 ? 'Đã lưu trên máy ✓' : 'Đã đồng bộ ✓'
      );
    },
    [repo, updateStore]
  );

  const queueSync = useCallback(
    (op: OutboxOp) => {
      const currentBoardId = storeRef.current?.sharing.boardId;
      repo.queueOperation(op, activeAccountEmail, currentBoardId);
      const currentStore = storeRef.current;
      if (!cloudUser || !currentStore) {
        if (op.kind === 'upsert_photo') {
          updateStore((prev) => ({
            ...prev,
            photos: prev.photos.map((p) =>
              p.id === op.photo.id ? { ...p, syncState: 'synced' } : p
            ),
          }));
        }
        return;
      }
      if (currentStore.sharing.boardId) {
        void flushCloudQueue(
          cloudUser,
          currentStore.sharing.boardId,
          currentStore.sharing.activeRole
        );
        return;
      }
      void repo
        .ensureBoard(currentStore)
        .then((newBoardId) => {
          updateStore((prev) => ({
            ...prev,
            sharing: { ...prev.sharing, boardId: newBoardId },
          }));
          return flushCloudQueue(
            cloudUser,
            newBoardId,
            currentStore.sharing.activeRole
          );
        })
        .catch(() => {
          setSyncStatus('Đã lưu trên máy ✓');
        });
    },
    [activeAccountEmail, cloudUser, repo, flushCloudQueue, updateStore]
  );

  useEffect(() => {
    const onOnline = () => {
      const s = storeRef.current;
      if (cloudUser && s?.sharing.boardId) {
        void flushCloudQueue(
          cloudUser,
          s.sharing.boardId,
          s.sharing.activeRole
        );
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [cloudUser, flushCloudQueue]);

  // Continuous Realtime subscription (Delta row patching + Presence + Heart Ping)
  const cloudBoardId = store?.sharing.boardId;
  const myNickname = store
    ? getMemberNickname(store.sharing, store.sharing.activeRole)
    : DEFAULT_OWNER_NICKNAME;
  const myRole = store?.sharing.activeRole || 'owner';

  useEffect(() => {
    if (!cloudUser || !cloudBoardId) return;
    const client = repo.getClient();
    if (!client) return;

    let pullDebounce: ReturnType<typeof setTimeout> | null = null;
    const channel = repo.subscribeRealtime(
      cloudBoardId,
      {
        userId: cloudUser.id,
        nickname: myNickname,
        role: myRole,
      },
      {
        onDataChanged: (delta) => {
          const emailKey = (cloudUser.email || cloudUser.id).toLowerCase();
          if (delta) {
            let requiresFullPull = false;
            setStore((current) => {
              if (!current) return current;
              const patched = repo.applyDelta(current, delta, emailKey);
              requiresFullPull = patched.needsFullPull;
              if (!patched.needsFullPull && patched.next !== current) {
                storeRef.current = patched.next;
                void saveStore(patched.next, emailKey);
                setSyncStatus('Vừa đồng bộ ✓');
                return patched.next;
              }
              return current;
            });
            if (!requiresFullPull) return;
          }

          if (pullDebounce) clearTimeout(pullDebounce);
          pullDebounce = setTimeout(() => {
            const latest = storeRef.current;
            if (!latest) return;
            void repo
              .pullBoard(cloudUser, cloudBoardId, latest)
              .then((pulled) => {
                applyLoadedStore(pulled, emailKey);
                setSyncStatus('Vừa đồng bộ ✓');
              });
          }, 350);
        },
        onPresenceChange: (online) => {
          setOnlineMembers(online);
        },
        onHeartPing: (fromNickname) => {
          ambientEngine.playPurrChime();
          const msg = `${fromNickname} vừa gửi cho bạn một trái tim ♡`;
          setHeartToast(msg);
          sendLocalNotification('💌 Nhật Kí', msg);
          setTimeout(() => setHeartToast(null), 3500);
        },
        onDeskTreat: (treat) => {
          ambientEngine.playPurrChime();
          setDeskTreat(treat);
          const msg = `${treat.emoji} ${treat.fromNickname} vừa đặt ${treat.label.toLowerCase()} lên bệ cửa sổ!`;
          setHeartToast(msg);
          setTimeout(() => setHeartToast(null), 3800);
        },
      }
    );

    realtimeChannelRef.current = channel;
    return () => {
      if (pullDebounce) clearTimeout(pullDebounce);
      realtimeChannelRef.current = null;
      if (channel) {
        void client.removeChannel(channel);
      }
    };
  }, [cloudUser, cloudBoardId, repo, myNickname, myRole, applyLoadedStore]);

  // Minute-level local reminder notification scheduler
  useEffect(() => {
    if (!store) return;
    const checkDueReminders = () => {
      const now = new Date();
      const today = toLocalDateKey(now);
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const todaysList = getRemindersForDateWithRecurrence(
        store.reminders,
        today
      );
      for (const rem of todaysList) {
        if (
          !rem.completed &&
          !rem.cancelled &&
          rem.dueTime === hhmm &&
          !notifiedRemindersRef.current.has(rem.id)
        ) {
          notifiedRemindersRef.current.add(rem.id);
          ambientEngine.playPurrChime();
          sendLocalNotification(
            `🐾 ${store.profile.catName} nhắc bạn:`,
            rem.title
          );
        }
      }
    };
    const timer = setInterval(checkDueReminders, 30000);
    return () => clearInterval(timer);
  }, [store]);

  // --- User Auth Flows ---

  const handleUserLogin = async (
    email: string,
    password: string,
    remember = true
  ) => {
    rememberLoginRef.current = remember;
    const activeInvite = extractInviteCodeFromInput(
      urlInviteCode || loadPendingInviteCode()
    );
    if (activeInvite) {
      savePendingInviteCode(activeInvite, { autoJoin: true });
    }

    const client = repo.getClient();
    if (client) {
      const res = await client.auth.signInWithPassword({ email, password });
      if (!res.error && res.data.user) {
        const accounts = loadLocalAccounts();
        const pwHash = await hashJournalPin(password);
        accounts[email] = {
          email,
          passwordHash: pwHash,
          boardTitle:
            accounts[email]?.boardTitle ||
            (res.data.user.user_metadata?.board_title as string | undefined) ||
            DEFAULT_BOARD_TITLE,
          nickname:
            accounts[email]?.nickname ||
            (res.data.user.user_metadata?.nickname as string | undefined) ||
            DEFAULT_OWNER_NICKNAME,
          verified: true,
          createdAt: accounts[email]?.createdAt || new Date().toISOString(),
        };
        saveLocalAccounts(accounts);

        if (hydratedUserIdRef.current !== res.data.user.id) {
          await hydrateCloudUserBoard(res.data.user, {
            joinInviteCode: activeInvite || undefined,
          });
        }
        return;
      }

      if (
        isDevAdminEmail(email) &&
        (await verifyJournalPin(password, DEV_ADMIN_PASSWORD_HASH))
      ) {
        const signUpRes = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              board_title: DEFAULT_BOARD_TITLE,
              nickname: DEFAULT_OWNER_NICKNAME,
            },
          },
        });
        if (!signUpRes.error && signUpRes.data.session && signUpRes.data.user) {
          await hydrateCloudUserBoard(signUpRes.data.user, {
            joinInviteCode: activeInvite || undefined,
          });
          return;
        }
      } else if (res.error && !loadLocalAccounts()[email]) {
        throw res.error;
      }
    }

    const accounts = loadLocalAccounts();
    const acc = accounts[email];
    if (!acc) {
      throw new Error('Email này chưa được đăng ký.');
    }
    const ok = await verifyJournalPin(password, acc.passwordHash);
    if (!ok) {
      throw new Error('Mật khẩu chưa chính xác.');
    }
    if (!acc.verified) {
      throw new Error('Tài khoản chưa xác nhận email.');
    }
    setLocalUserEmail(email);
    setActiveLocalUserEmail(email, remember);
    const loaded = await loadStore(email, {
      email,
      boardTitle: acc.boardTitle || DEFAULT_BOARD_TITLE,
      nickname: acc.nickname || DEFAULT_OWNER_NICKNAME,
    });
    applyLoadedStore(loaded, email);
  };

  const handleSignupRequestOtp = async (
    payload: SignupPayload
  ): Promise<{ autoLoggedIn: boolean; demoCode?: string }> => {
    pendingSignupMetaRef.current = {
      boardTitle: payload.boardTitle || DEFAULT_BOARD_TITLE,
      nickname: payload.nickname || DEFAULT_OWNER_NICKNAME,
    };

    const activeInvite = extractInviteCodeFromInput(
      urlInviteCode || loadPendingInviteCode()
    );
    if (activeInvite) {
      savePendingInviteCode(activeInvite, { autoJoin: true });
    }

    const client = repo.getClient();
    if (client) {
      const redirectOrigin =
        typeof window !== 'undefined'
          ? activeInvite
            ? buildInviteUrl(window.location.origin, activeInvite)
            : window.location.origin
          : undefined;
      const res = await client.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          emailRedirectTo: redirectOrigin,
          data: {
            board_title: payload.boardTitle || DEFAULT_BOARD_TITLE,
            nickname: payload.nickname || DEFAULT_OWNER_NICKNAME,
          },
        },
      });
      if (res.error) {
        const rawMsg = res.error.message || '';
        if (/rate limit/i.test(rawMsg)) {
          throw new Error(
            'Máy chủ gửi mail miễn phí của Supabase đang chạm giới hạn gửi/giờ. Vui lòng kiểm tra hộp thư (cả mục Thư rác/Spam) hoặc tắt "Confirm email" trong Supabase Authentication → Providers → Email để đăng ký vào ngay.'
          );
        }
        throw res.error;
      }

      if (
        res.data.user &&
        Array.isArray(res.data.user.identities) &&
        res.data.user.identities.length === 0
      ) {
        throw new Error(
          'Email này đã được đăng ký trước đó. Hãy chuyển sang tab Đăng nhập nhé!'
        );
      }

      const freshBoard = createFreshAccountStore({
        email: payload.email,
        boardTitle: payload.boardTitle || DEFAULT_BOARD_TITLE,
        nickname: payload.nickname || DEFAULT_OWNER_NICKNAME,
      });
      await saveStore(freshBoard, payload.email);

      if (res.data.session && res.data.user) {
        if (hydratedUserIdRef.current !== res.data.user.id) {
          await hydrateCloudUserBoard(res.data.user, {
            boardTitle: payload.boardTitle || DEFAULT_BOARD_TITLE,
            nickname: payload.nickname || DEFAULT_OWNER_NICKNAME,
            joinInviteCode: activeInvite || undefined,
          });
        }
        return { autoLoggedIn: true };
      }

      return { autoLoggedIn: false };
    }

    const accounts = loadLocalAccounts();
    if (accounts[payload.email]?.verified) {
      throw new Error(
        'Email này đã được đăng ký rồi. Bạn hãy chuyển sang Đăng nhập nhé!'
      );
    }
    const demoCode = String(Math.floor(100000 + Math.random() * 900000));
    const pwHash = await hashJournalPin(payload.password);
    accounts[payload.email] = {
      email: payload.email,
      passwordHash: pwHash,
      boardTitle: payload.boardTitle || DEFAULT_BOARD_TITLE,
      nickname: payload.nickname || DEFAULT_OWNER_NICKNAME,
      verified: false,
      pendingOtp: demoCode,
      createdAt: new Date().toISOString(),
    };
    saveLocalAccounts(accounts);
    return { autoLoggedIn: false, demoCode };
  };

  const handleVerifyOtp = async (
    email: string,
    otpCode: string,
    passwordFallback?: string
  ) => {
    const activeInvite = extractInviteCodeFromInput(
      urlInviteCode || loadPendingInviteCode()
    );
    if (activeInvite) {
      savePendingInviteCode(activeInvite, { autoJoin: true });
    }

    const client = repo.getClient();
    if (client) {
      let verifiedUser: User | null = null;

      if (otpCode === '__LINK_CONFIRMED__') {
        const current = await client.auth.getUser();
        if (current.data.user) {
          verifiedUser = current.data.user;
        } else if (passwordFallback) {
          const loginAfterLink = await client.auth.signInWithPassword({
            email,
            password: passwordFallback,
          });
          if (!loginAfterLink.error && loginAfterLink.data.user) {
            verifiedUser = loginAfterLink.data.user;
          }
        }
        if (!verifiedUser) {
          throw new Error(
            'Chưa nhận được xác nhận từ Gmail. Hãy mở thư từ Supabase (kiểm tra cả mục Thư rác / Spam), bấm vào link "Confirm your mail" rồi thử lại nhé!'
          );
        }
      } else {
        const signupVerify = await client.auth.verifyOtp({
          email,
          token: otpCode,
          type: 'signup',
        });

        if (!signupVerify.error && signupVerify.data.user) {
          verifiedUser = signupVerify.data.user;
        } else {
          const emailVerify = await client.auth.verifyOtp({
            email,
            token: otpCode,
            type: 'email',
          });
          if (!emailVerify.error && emailVerify.data.user) {
            verifiedUser = emailVerify.data.user;
          } else if (passwordFallback) {
            const loginFallback = await client.auth.signInWithPassword({
              email,
              password: passwordFallback,
            });
            if (!loginFallback.error && loginFallback.data.user) {
              verifiedUser = loginFallback.data.user;
            }
          }
        }
      }

      if (!verifiedUser) {
        throw new Error('Mã xác thực Gmail chưa chính xác hoặc đã hết hạn.');
      }

      const meta = pendingSignupMetaRef.current ?? {
        boardTitle: DEFAULT_BOARD_TITLE,
        nickname: DEFAULT_OWNER_NICKNAME,
      };
      const freshBoard = createFreshAccountStore({
        email,
        boardTitle: meta.boardTitle,
        nickname: meta.nickname,
      });
      await saveStore(freshBoard, email);

      if (hydratedUserIdRef.current !== verifiedUser.id) {
        await hydrateCloudUserBoard(verifiedUser, {
          boardTitle: meta.boardTitle,
          nickname: meta.nickname,
          joinInviteCode: activeInvite || undefined,
        });
      }
      return;
    }

    const accounts = loadLocalAccounts();
    const acc = accounts[email];
    if (!acc || acc.pendingOtp !== otpCode.trim()) {
      throw new Error(
        'Mã xác thực chưa đúng. Vui lòng kiểm tra lại mã 6 chữ số!'
      );
    }
    acc.verified = true;
    delete acc.pendingOtp;
    accounts[email] = acc;
    saveLocalAccounts(accounts);

    const freshBoard = createFreshAccountStore({
      email,
      boardTitle: acc.boardTitle || DEFAULT_BOARD_TITLE,
      nickname: acc.nickname || DEFAULT_OWNER_NICKNAME,
    });
    setLocalUserEmail(email);
    applyLoadedStore(freshBoard, email);
  };

  const handleResendOtp = async (
    email: string
  ): Promise<{ demoCode?: string }> => {
    const client = repo.getClient();
    if (client) {
      const res = await client.auth.resend({
        type: 'signup',
        email,
      });
      if (res.error) throw res.error;
      return {};
    }

    const accounts = loadLocalAccounts();
    const acc = accounts[email];
    if (!acc) throw new Error('Không tìm thấy yêu cầu đăng ký cho email này.');
    const demoCode = String(Math.floor(100000 + Math.random() * 900000));
    acc.pendingOtp = demoCode;
    accounts[email] = acc;
    saveLocalAccounts(accounts);
    return { demoCode };
  };

  const handleRequestPasswordReset = async (email: string) => {
    const client = repo.getClient();
    if (!client) {
      throw new Error('Không thể kết nối máy chủ đặt lại mật khẩu.');
    }
    const redirectTo =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
  };

  const handleSaveRecoveredPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryMsg('');
    if (newPasswordInput.length < 8) {
      setRecoveryMsg('Mật khẩu mới cần ít nhất 8 ký tự.');
      return;
    }
    const client = repo.getClient();
    if (!client) return;
    const { error } = await client.auth.updateUser({
      password: newPasswordInput,
    });
    if (error) {
      setRecoveryMsg(error.message || 'Không thể đổi mật khẩu.');
      return;
    }
    if (activeAccountEmail) {
      const accounts = loadLocalAccounts();
      if (accounts[activeAccountEmail]) {
        accounts[activeAccountEmail].passwordHash =
          await hashJournalPin(newPasswordInput);
        saveLocalAccounts(accounts);
      }
    }
    setNewPasswordInput('');
    setPasswordRecoveryOpen(false);
  };

  const handleSignOut = async () => {
    const client = repo.getClient();
    if (client) await client.auth.signOut();
    hydratedUserIdRef.current = null;
    clearPendingInviteState();
    setCloudUser(null);
    setLocalUserEmail(null);
    setActiveLocalUserEmail(null);
    setStore(null);
    storeRef.current = null;
    setOnlineMembers([]);
    setIncomingInvites([]);
  };

  const handleSwitchAccountForInvite = async (inviteCodeToKeep: string) => {
    const cleanCode = extractInviteCodeFromInput(inviteCodeToKeep);
    const client = repo.getClient();
    if (client) await client.auth.signOut();
    hydratedUserIdRef.current = null;
    setInviteBannerError('');
    if (cleanCode) {
      savePendingInviteCode(cleanCode, { autoJoin: true });
      setUrlInviteCode(cleanCode);
    }
    setCloudUser(null);
    setLocalUserEmail(null);
    setActiveLocalUserEmail(null);
    setStore(null);
    storeRef.current = null;
    setOnlineMembers([]);
    setIncomingInvites([]);
  };

  // Visibility-filtered view of `store` (respects `solo` items + `from_join_onward` boundary!)
  const visibleStore = useMemo<CatyStoreData | null>(() => {
    if (!store) return null;
    if (!isSharedDuo(store.sharing)) return store;
    return {
      ...store,
      photos: store.photos.filter((p) =>
        isItemVisibleToViewer(p, store.sharing, store.profile)
      ),
      notes: store.notes.filter((n) =>
        isItemVisibleToViewer(n, store.sharing, store.profile)
      ),
      reminders: store.reminders.filter((r) =>
        isItemVisibleToViewer(r, store.sharing, store.profile)
      ),
      finance: store.finance.filter((f) =>
        isItemVisibleToViewer(f, store.sharing, store.profile)
      ),
      voiceMemos: (store.voiceMemos ?? []).filter((v) =>
        isItemVisibleToViewer(v, store.sharing, store.profile)
      ),
    };
  }, [store]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#efe4d2] text-[#382619]">
        <div className="stationery-card rounded-2xl border border-[#d5bc99] bg-[#fbf5e9] px-6 py-4 text-sm font-semibold">
          Đang mở sổ nhật ký... 🐾
        </div>
      </div>
    );
  }

  if (!activeAccountEmail || !store || !visibleStore) {
    return (
      <AuthScreen
        inviteCode={urlInviteCode || undefined}
        invitePreview={invitePreview}
        onDismissInvite={clearPendingInviteState}
        onLogin={handleUserLogin}
        onSignupRequestOtp={handleSignupRequestOtp}
        onVerifyOtp={handleVerifyOtp}
        onResendOtp={handleResendOtp}
        onRequestPasswordReset={handleRequestPasswordReset}
      />
    );
  }

  const todayKey = toLocalDateKey();
  const isDuo = isSharedDuo(store.sharing);
  const ownerNick = getMemberNickname(store.sharing, 'owner');
  const partnerNick = getMemberNickname(store.sharing, 'partner');
  const ownerHeart = getMemberHeart(store.sharing, 'owner');
  const partnerHeart = getMemberHeart(store.sharing, 'partner');
  const partnerOnline =
    onlineMembers.length >= 2 ||
    onlineMembers.some((m) => m.userId !== cloudUser?.id);

  const outfit1 = getCatOutfitFromProfile(store.profile, 1);
  const outfit2 = getCatOutfitFromProfile(store.profile, 2);
  const sharingSyncMeta = extractSharingSyncMetaFromDecor(
    store.profile.activeDecor
  );

  const dayEntry = ensureDayEntry(visibleStore, selectedDate);
  const dayPhotos = visibleStore.photos.filter(
    (p) => p.entryDate === selectedDate
  );
  const dayNotes = visibleStore.notes.filter(
    (n) => n.entryDate === selectedDate && !isPureCapsuleNote(n)
  );
  const dayReminders = getRemindersForDateWithRecurrence(
    visibleStore.reminders,
    selectedDate
  );
  const dayFinance = visibleStore.finance.filter(
    (f) => f.entryDate === selectedDate
  );
  const dayVoices = (visibleStore.voiceMemos ?? []).filter(
    (v) => v.entryDate === selectedDate
  );

  const activeDayRemindersCount = dayReminders.filter(
    (r) => !r.cancelled
  ).length;
  const completedRemindersCount = dayReminders.filter(
    (r) => r.completed && !r.cancelled
  ).length;
  const pendingDayReminders = dayReminders.filter(
    (r) => !r.completed && !r.cancelled
  );
  const streakDetails = calculateStreakDetails(visibleStore, todayKey);
  const streakCount = streakDetails.streak;
  const fishPoints = computeFishPoints(visibleStore, todayKey);
  const throwbackPhoto = pickThrowbackPhoto(visibleStore, selectedDate);
  const dayExpense = dayFinance
    .filter((f) => f.type === 'expense')
    .reduce((acc, f) => acc + f.amount, 0);

  const showUndoToast = (
    payload:
      | { label: string; kind: 'reminder'; item: ReminderItem }
      | { label: string; kind: 'finance'; item: FinanceEntry }
      | { label: string; kind: 'note'; item: NoteItem }
      | { label: string; kind: 'voice'; item: VoiceMemo }
  ) => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }
    setUndoToast(payload);
    undoTimerRef.current = setTimeout(() => {
      setUndoToast(null);
      undoTimerRef.current = null;
    }, 5000);
  };

  const handleUndoDelete = () => {
    if (!undoToast) return;
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    const target = undoToast;
    setUndoToast(null);

    if (target.kind === 'reminder') {
      updateStore((prev) => ({
        ...prev,
        reminders: prev.reminders.some((r) => r.id === target.item.id)
          ? prev.reminders
          : [...prev.reminders, target.item],
      }));
      queueSync({
        id: `rem-${target.item.id}`,
        kind: 'upsert_reminder',
        reminder: target.item,
      });
    } else if (target.kind === 'finance') {
      updateStore((prev) => ({
        ...prev,
        finance: prev.finance.some((f) => f.id === target.item.id)
          ? prev.finance
          : [target.item, ...prev.finance],
      }));
      queueSync({
        id: `fin-${target.item.id}`,
        kind: 'upsert_finance',
        finance: target.item,
      });
    } else if (target.kind === 'note') {
      updateStore((prev) => ({
        ...prev,
        notes: prev.notes.some((n) => n.id === target.item.id)
          ? prev.notes
          : [target.item, ...prev.notes],
      }));
      queueSync({
        id: `note-${target.item.id}`,
        kind: 'upsert_note',
        note: target.item,
      });
    } else if (target.kind === 'voice') {
      updateStore((prev) => ({
        ...prev,
        voiceMemos: (prev.voiceMemos ?? []).some((v) => v.id === target.item.id)
          ? prev.voiceMemos
          : [target.item, ...(prev.voiceMemos ?? [])],
      }));
      queueSync({
        id: `voice-${target.item.id}`,
        kind: 'upsert_voice',
        voice: target.item,
      });
    }
  };

  const updateProfileWithSync = (
    patch: Partial<UserProfile>,
    rotatedNotes?: { updatedNotes: NoteItem[]; changedNotes: NoteItem[] }
  ) => {
    const nextProfile: UserProfile = { ...store.profile, ...patch };
    setStore((prev) => {
      if (!prev) return prev;
      const next: CatyStoreData = {
        ...prev,
        profile: nextProfile,
        notes: rotatedNotes ? rotatedNotes.updatedNotes : prev.notes,
      };
      storeRef.current = next;
      if (rotatedNotes) {
        void saveStore(next, activeAccountEmail);
      } else {
        scheduleSaveStore(next, activeAccountEmail);
      }
      return next;
    });
    queueSync({
      id: 'board-meta',
      kind: 'upsert_board',
      profile: nextProfile,
      syncedTrack: store.syncedTrack,
    });
    if (rotatedNotes) {
      for (const changed of rotatedNotes.changedNotes) {
        queueSync({
          id: `note-${changed.id}`,
          kind: 'upsert_note',
          note: changed,
        });
      }
    }
  };

  const updateDayEntry = (patch: Partial<typeof dayEntry>) => {
    const nextEntry = {
      ...ensureDayEntry(store, selectedDate),
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    updateStore((prev) => ({
      ...prev,
      dayEntries: {
        ...prev.dayEntries,
        [selectedDate]: nextEntry,
      },
    }));
    queueSync({
      id: `day-${selectedDate}`,
      kind: 'upsert_day',
      entry: nextEntry,
    });
  };

  const handleAddPhoto = (photo: DayPhoto) => {
    updateStore((prev) => ({
      ...prev,
      hasSampleData: false,
      photos: [photo, ...prev.photos],
    }));
    queueSync({ id: `photo-${photo.id}`, kind: 'upsert_photo', photo });
  };

  const handleUpdatePhoto = (id: string, patch: Partial<DayPhoto>) => {
    const existing = store.photos.find((p) => p.id === id);
    if (!existing) return;
    const updated: DayPhoto = { ...existing, ...patch };
    updateStore((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => {
        if (patch.isCover && p.entryDate === selectedDate) {
          return p.id === id ? updated : { ...p, isCover: false };
        }
        return p.id === id ? updated : p;
      }),
    }));
    queueSync({ id: `photo-${id}`, kind: 'upsert_photo', photo: updated });
  };

  const handleDeletePhoto = (id: string) => {
    const target = store.photos.find((p) => p.id === id);
    updateStore((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
    }));
    queueSync({
      id: `photo-${id}`,
      kind: 'delete_photo',
      itemId: id,
      storagePath: target?.storagePath,
    });
  };

  const handleAddNote = (note: NoteItem) => {
    updateStore((prev) => ({
      ...prev,
      hasSampleData: false,
      notes: [note, ...prev.notes],
    }));
    queueSync({ id: `note-${note.id}`, kind: 'upsert_note', note });
  };

  const handleUpdateNote = (id: string, patch: Partial<NoteItem>) => {
    const existing = store.notes.find((n) => n.id === id);
    if (!existing) return;
    const updated: NoteItem = { ...existing, ...patch };
    updateStore((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? updated : n)),
    }));
    queueSync({ id: `note-${id}`, kind: 'upsert_note', note: updated });
  };

  const handleDeleteNote = (id: string) => {
    const removed = store.notes.find((n) => n.id === id);
    updateStore((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
    queueSync({ id: `note-${id}`, kind: 'delete_note', itemId: id });
    if (removed && !isPureCapsuleNote(removed)) {
      showUndoToast({
        label: 'Đã xóa ghi chú',
        kind: 'note',
        item: removed,
      });
    }
  };

  const handleAddReminder = (item: ReminderItem) => {
    updateStore((prev) => ({
      ...prev,
      hasSampleData: false,
      reminders: [...prev.reminders, item],
    }));
    queueSync({
      id: `rem-${item.id}`,
      kind: 'upsert_reminder',
      reminder: item,
    });
  };

  const handleToggleReminder = (id: string) => {
    const virtual = dayReminders.find((r) => r.id === id);
    if (id.startsWith('rec-') && virtual) {
      const materialized: ReminderItem = {
        ...virtual,
        id: createUuid(),
        entryDate: selectedDate,
        completed: true,
        cancelled: false,
        completedAt: new Date().toISOString(),
        completedByRole: store.sharing.activeRole,
        recurrence: 'none',
      };
      updateStore((prev) => ({
        ...prev,
        reminders: [...prev.reminders, materialized],
      }));
      queueSync({
        id: `rem-${materialized.id}`,
        kind: 'upsert_reminder',
        reminder: materialized,
      });
      return;
    }

    const existing = store.reminders.find((r) => r.id === id);
    if (!existing) return;
    const updated: ReminderItem = {
      ...existing,
      completed: !existing.completed,
      cancelled: false,
      completedAt: !existing.completed ? new Date().toISOString() : undefined,
      completedByRole: !existing.completed
        ? store.sharing.activeRole
        : undefined,
    };
    updateStore((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? updated : r)),
    }));
    queueSync({ id: `rem-${id}`, kind: 'upsert_reminder', reminder: updated });
  };

  const handleUpdateReminder = (id: string, patch: Partial<ReminderItem>) => {
    const virtual = dayReminders.find((r) => r.id === id);
    if (id.startsWith('rec-') && virtual) {
      const materialized: ReminderItem = {
        ...virtual,
        ...patch,
        id: createUuid(),
        entryDate: selectedDate,
        recurrence: patch.recurrence ?? 'none',
      };
      updateStore((prev) => ({
        ...prev,
        reminders: [...prev.reminders, materialized],
      }));
      queueSync({
        id: `rem-${materialized.id}`,
        kind: 'upsert_reminder',
        reminder: materialized,
      });
      return;
    }

    const existing = store.reminders.find((r) => r.id === id);
    if (!existing) return;
    const updated: ReminderItem = { ...existing, ...patch };
    updateStore((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? updated : r)),
    }));
    queueSync({ id: `rem-${id}`, kind: 'upsert_reminder', reminder: updated });
  };

  const handleDeleteReminder = (id: string) => {
    if (id.startsWith('rec-')) return;
    const removed = store.reminders.find((r) => r.id === id);
    updateStore((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
    queueSync({ id: `rem-${id}`, kind: 'delete_reminder', itemId: id });
    if (removed) {
      showUndoToast({
        label: 'Đã xóa lời nhắc',
        kind: 'reminder',
        item: removed,
      });
    }
  };

  const handleAddFinance = (item: FinanceEntry) => {
    updateStore((prev) => ({
      ...prev,
      hasSampleData: false,
      finance: [item, ...prev.finance],
    }));
    queueSync({ id: `fin-${item.id}`, kind: 'upsert_finance', finance: item });
  };

  const handleUpdateFinance = (id: string, patch: Partial<FinanceEntry>) => {
    const existing = store.finance.find((f) => f.id === id);
    if (!existing) return;
    const updated: FinanceEntry = { ...existing, ...patch };
    updateStore((prev) => ({
      ...prev,
      finance: prev.finance.map((f) => (f.id === id ? updated : f)),
    }));
    queueSync({ id: `fin-${id}`, kind: 'upsert_finance', finance: updated });
  };

  const handleDeleteFinance = (id: string) => {
    const removed = store.finance.find((f) => f.id === id);
    updateStore((prev) => ({
      ...prev,
      finance: prev.finance.filter((f) => f.id !== id),
    }));
    queueSync({ id: `fin-${id}`, kind: 'delete_finance', itemId: id });
    if (removed) {
      showUndoToast({
        label: 'Đã xóa khoản chi',
        kind: 'finance',
        item: removed,
      });
    }
  };

  const handleAddVoiceMemo = (memo: VoiceMemo) => {
    updateStore((prev) => ({
      ...prev,
      hasSampleData: false,
      voiceMemos: [memo, ...(prev.voiceMemos ?? [])],
    }));
    queueSync({ id: `voice-${memo.id}`, kind: 'upsert_voice', voice: memo });
  };

  const handleDeleteVoiceMemo = (id: string) => {
    const removed = (store.voiceMemos ?? []).find((v) => v.id === id);
    updateStore((prev) => ({
      ...prev,
      voiceMemos: (prev.voiceMemos ?? []).filter((v) => v.id !== id),
    }));
    queueSync({ id: `voice-${id}`, kind: 'delete_voice', itemId: id });
    if (removed) {
      showUndoToast({
        label: 'Đã xóa thu âm',
        kind: 'voice',
        item: removed,
      });
    }
  };

  const handleSelectTrack = (trk: MusicTrack | null) => {
    setActiveTrack(trk);
    if (isDuo) {
      updateStore((prev) => ({
        ...prev,
        syncedTrack: trk,
      }));
      queueSync({
        id: 'board-meta',
        kind: 'upsert_board',
        profile: store.profile,
        syncedTrack: trk,
      });
    }
  };

  const handleAddTracksBatch = (batch: MusicTrack[]) => {
    if (batch.length === 0) return;
    updateStore((prev) => ({
      ...prev,
      hasSampleData: false,
      tracks: [...batch, ...prev.tracks],
      syncedTrack: isDuo ? batch[0] : prev.syncedTrack,
    }));
    for (const trk of batch) {
      queueSync({
        id: `trk-${trk.id}`,
        kind: 'upsert_track',
        track: trk,
      });
    }
  };

  const handleRenamePlaylist = (oldName: string, newName: string) => {
    const affected = store.tracks.filter((t) => t.vibeTag === oldName);
    if (affected.length === 0) return;
    updateStore((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) =>
        t.vibeTag === oldName ? { ...t, vibeTag: newName } : t
      ),
    }));
    for (const trk of affected) {
      queueSync({
        id: `trk-${trk.id}`,
        kind: 'upsert_track',
        track: { ...trk, vibeTag: newName },
      });
    }
  };

  const handleDeletePlaylist = (name: string, deleteTracks: boolean) => {
    const affected = store.tracks.filter((t) => t.vibeTag === name);
    if (affected.length === 0) return;
    if (deleteTracks) {
      const removedIds = new Set(affected.map((t) => t.id));
      updateStore((prev) => ({
        ...prev,
        tracks: prev.tracks.filter((t) => !removedIds.has(t.id)),
      }));
      if (activeTrack && removedIds.has(activeTrack.id)) {
        setActiveTrack(null);
      }
      for (const trk of affected) {
        queueSync({
          id: `trk-${trk.id}`,
          kind: 'delete_track',
          itemId: trk.id,
        });
      }
      return;
    }

    updateStore((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) =>
        t.vibeTag === name ? { ...t, vibeTag: 'chill' } : t
      ),
    }));
    for (const trk of affected) {
      queueSync({
        id: `trk-${trk.id}`,
        kind: 'upsert_track',
        track: { ...trk, vibeTag: 'chill' },
      });
    }
  };

  const handleStepMiniPlayerNext = () => {
    if (stepMusicQueueRef.current) {
      stepMusicQueueRef.current();
      return;
    }
    if (store.tracks.length === 0) return;
    const idx = store.tracks.findIndex((t) => t.id === activeTrack?.id);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % store.tracks.length;
    handleSelectTrack(store.tracks[nextIdx]);
  };

  const handleSendHeartPing = () => {
    ambientEngine.playPurrChime();
    if (realtimeChannelRef.current) {
      void realtimeChannelRef.current.send({
        type: 'broadcast',
        event: 'heart_ping',
        payload: { fromNickname: myNickname },
      });
    }
    setHeartToast(
      `Đã gửi ♡ tới ${myRole === 'owner' ? partnerNick : ownerNick}!`
    );
    setTimeout(() => setHeartToast(null), 2600);
  };

  const handlePlaceDeskTreat = (treat: { emoji: string; label: string }) => {
    ambientEngine.playPurrChime();
    setDeskTreat({ ...treat, fromNickname: myNickname });
    if (realtimeChannelRef.current && isDuo) {
      void realtimeChannelRef.current.send({
        type: 'broadcast',
        event: 'desk_treat',
        payload: {
          fromNickname: myNickname,
          emoji: treat.emoji,
          label: treat.label,
        },
      });
      setHeartToast(
        `${treat.emoji} Đã đặt ${treat.label.toLowerCase()} lên cửa sổ chung!`
      );
      setTimeout(() => setHeartToast(null), 2600);
    }
  };

  const handleUnlockPrivacyShield = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!store.profile.journalPin) {
      setPrivacyShieldOn(false);
      setShieldPinError('');
      return;
    }
    const rate = checkRateLimit('journal_pin');
    if (!rate.allowed) {
      setShieldPinError(`Thử sai nhiều lần — chờ ${rate.retryAfterSec}s nhé!`);
      return;
    }
    const ok = await verifyJournalPin(
      shieldPinInput,
      store.profile.journalPin
    );
    if (ok) {
      resetRateLimit('journal_pin');
      setPrivacyShieldOn(false);
      setShieldPinInput('');
      setShieldPinError('');
    } else {
      const lim = recordRateLimitFailure('journal_pin');
      setShieldPinError(
        lim.locked
          ? `Sai PIN — tạm khóa ${lim.retryAfterSec}s!`
          : 'Mã PIN chưa chính xác!'
      );
    }
  };

  const handleUpdateSyncScope = (nextScope: SyncScopeMode) => {
    const sinceIso =
      nextScope === 'from_join_onward'
        ? store.sharing.sharedSince ||
          sharingSyncMeta.sharedSince ||
          new Date().toISOString()
        : undefined;
    const nextDecor = applySharingSyncMetaToDecor(
      store.profile.activeDecor,
      nextScope,
      sinceIso
    );
    updateStore((prev) => ({
      ...prev,
      sharing: {
        ...prev.sharing,
        syncScope: nextScope,
        sharedSince: sinceIso,
      },
    }));
    updateProfileWithSync({ activeDecor: nextDecor });
  };

  const handleInviteByEmail = async (
    email: string,
    ownerNickname: string,
    partnerNickname: string,
    syncScope: SyncScopeMode = 'all_history'
  ) => {
    const sinceIso =
      syncScope === 'from_join_onward' ? new Date().toISOString() : undefined;
    const nextDecor = applySharingSyncMetaToDecor(
      store.profile.activeDecor,
      syncScope,
      sinceIso
    );
    const updatedProfile: UserProfile = {
      ...store.profile,
      activeDecor: nextDecor,
    };

    if (cloudUser) {
      const hadBoardId = Boolean(store.sharing.boardId);
      const boardId =
        store.sharing.boardId ||
        (await repo.ensureBoard({ ...store, profile: updatedProfile }));
      const nextStoreForSync: CatyStoreData = {
        ...store,
        profile: updatedProfile,
        sharing: renameMember(
          {
            ...store.sharing,
            boardId,
            syncScope,
            sharedSince: sinceIso,
          },
          'owner',
          ownerNickname
        ),
      };
      await repo.flushQueue(
        cloudUser,
        boardId,
        store.sharing.activeRole,
        nextStoreForSync
      );
      if (!hadBoardId) {
        await repo.pushFullBoard(cloudUser, boardId, nextStoreForSync);
      } else {
        queueSync({
          id: 'board-meta',
          kind: 'upsert_board',
          profile: updatedProfile,
          syncedTrack: store.syncedTrack,
        });
      }
      const inv = await repo.createInvitation(
        cloudUser,
        boardId,
        email,
        ownerNickname,
        partnerNickname
      );
      updateStore((prev) => ({
        ...prev,
        profile: updatedProfile,
        sharing: inviteSecondPerson(prev.sharing, email, {
          ownerNickname,
          partnerNickname,
          boardId,
          inviteCode: inv.inviteCode,
          syncScope,
          sharedSince: sinceIso,
          activateDuoImmediately: false,
        }),
      }));
      return;
    }

    updateStore((prev) => ({
      ...prev,
      profile: updatedProfile,
      sharing: inviteSecondPerson(prev.sharing, email, {
        ownerNickname,
        partnerNickname,
        syncScope,
        sharedSince: sinceIso,
        activateDuoImmediately: true,
      }),
    }));
  };

  const handleRevokeInvite = async () => {
    if (cloudUser && store.sharing.boardId) {
      await repo.revokeInvitation(store.sharing.boardId);
    }
    updateStore((prev) => ({
      ...prev,
      sharing: {
        ...prev.sharing,
        pendingInvite: null,
      },
    }));
  };

  const joinSharedBoardByCode = async (rawInviteInput: string) => {
    if (!cloudUser) {
      throw new Error(
        'Bạn cần đăng nhập tài khoản đồng bộ trực tuyến trước khi tham gia bảng chung.'
      );
    }
    setInviteBannerError('');
    setSyncStatus('Đang tham gia bảng chung...');
    try {
      const joinedBoardId = await repo.acceptInvitation(
        rawInviteInput,
        myNickname
      );
      const pulled = await repo.pullBoard(cloudUser, joinedBoardId, store);
      applyLoadedStore(pulled, activeAccountEmail);
      setIncomingInvites([]);
      clearPendingInviteState();
      setSyncStatus('Đã kết nối không gian chung ✓');
      setHeartToast('Đã kết nối vào không gian đồng hành!');
      setTimeout(() => setHeartToast(null), 3200);
    } catch (err) {
      setSyncStatus('Đã đồng bộ ✓');
      throw err;
    }
  };

  const handleBannerAcceptInvite = async (inviteCode: string) => {
    setInviteJoinBusy(true);
    setInviteBannerError('');
    try {
      await joinSharedBoardByCode(inviteCode);
    } catch (err) {
      setInviteBannerError(
        err instanceof Error
          ? err.message
          : 'Không thể tham gia bảng chung. Kiểm tra lại đường link nhé!'
      );
    } finally {
      setInviteJoinBusy(false);
    }
  };

  const handleRevertToSolo = async () => {
    const wasPartner = store.sharing.activeRole === 'partner';
    if (cloudUser && store.sharing.boardId) {
      await repo.leaveOrDisconnectPartner(store.sharing.boardId);
    }
    if (wasPartner && cloudUser && activeAccountEmail) {
      const soloBase = createFreshAccountStore({
        email: activeAccountEmail,
        boardTitle: DEFAULT_BOARD_TITLE,
        nickname: myNickname || DEFAULT_OWNER_NICKNAME,
      });
      await saveStore(soloBase, activeAccountEmail);
      await hydrateCloudUserBoard(cloudUser, {
        boardTitle: DEFAULT_BOARD_TITLE,
        nickname: myNickname || DEFAULT_OWNER_NICKNAME,
      });
      return;
    }
    updateStore((prev) => ({
      ...prev,
      sharing: revertToSoloBoard(prev.sharing),
    }));
  };

  const toggleTheme = () => {
    manualThemeToggledRef.current = true;
    const next: ThemeMode = theme === 'sunlit' ? 'cozy-night' : 'sunlit';
    setTheme(next);
    updateProfileWithSync({ defaultTheme: next });
  };

  const handleSyncNow = async () => {
    if (!cloudUser) return;
    setSyncStatus('Đang đồng bộ...');
    const boardId =
      store.sharing.boardId || (await repo.ensureBoard(store));
    await repo.flushQueue(cloudUser, boardId, store.sharing.activeRole, store);
    await repo.pushFullBoard(cloudUser, boardId, store);
    const pulled = await repo.pullBoard(cloudUser, boardId, store);
    applyLoadedStore(pulled, activeAccountEmail);
    setSyncStatus('Đã đồng bộ ✓');
  };

  const handleSelectSearchHit = (hit: SearchHit) => {
    setSelectedDate(hit.entryDate);
    if (hit.kind === 'photo') {
      setActiveTab('memories');
    } else if (hit.kind === 'note' || hit.kind === 'voice') {
      setPlannerSection('notes');
      setActiveTab('planner');
    } else if (hit.kind === 'reminder') {
      setPlannerSection('reminders');
      setActiveTab('planner');
    } else if (hit.kind === 'finance') {
      setPlannerSection('finance');
      setActiveTab('planner');
    }
  };

  const isNight = theme === 'cozy-night';
  const surfaceClass =
    SURFACE_CLASS_BY_TEXTURE[store.profile.boardTexture || 'cork'];

  const hasOwnPendingInvite =
    !isDuo && store.sharing.pendingInvite?.status === 'pending';
  const ownPendingInviteCode = hasOwnPendingInvite
    ? extractInviteCodeFromInput(store.sharing.pendingInvite?.inviteCode || '')
    : '';
  const cleanUrlInviteCode = extractInviteCodeFromInput(urlInviteCode);
  const isOwnInviteLink = Boolean(
    cleanUrlInviteCode &&
      ownPendingInviteCode &&
      cleanUrlInviteCode === ownPendingInviteCode
  );
  const bannerInviteCode = incomingInvites[0]?.inviteCode || cleanUrlInviteCode;

  const desktopTabs: { id: BoardTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Hôm nay',
      icon: <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />,
    },
    {
      id: 'memories',
      label: 'Kỷ niệm',
      icon: <CalendarDays className="h-4 w-4" strokeWidth={1.75} />,
    },
    {
      id: 'planner',
      label: 'Sổ tay',
      icon: <NotebookPen className="h-4 w-4" strokeWidth={1.75} />,
    },
  ];

  return (
    <div
      className={`min-h-screen transition-colors md:pb-8 ${
        activeTrack ? 'pb-36' : 'pb-24'
      } ${
        isNight
          ? 'theme-cozy-night bg-[#1e1713] text-[#f4e8d6]'
          : 'bg-[#efe4d2] text-[#382619]'
      }`}
    >
      {heartToast && (
        <div className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-2xl border border-[#EAC5CC] bg-[#FFF8F9] px-4 py-2.5 text-xs font-semibold text-[#7A303E] shadow-xl">
          <Heart className="h-4 w-4 fill-[#D96B7D] text-[#D96B7D]" />
          {heartToast}
        </div>
      )}

      {undoToast && (
        <div className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-[#3C332B] bg-[#211C18]/95 px-4 py-2.5 text-xs font-semibold text-[#F5EDE4] shadow-2xl backdrop-blur-md md:bottom-6">
          <span>{undoToast.label}</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 rounded-xl bg-[#B86B4B] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#A35C3E]"
          >
            <RotateCcw className="h-3 w-3" /> Hoàn tác
          </button>
          <button
            type="button"
            onClick={() => {
              if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
              setUndoToast(null);
            }}
            aria-label="Đóng thông báo"
            className="rounded-full p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-5">
        {/* Own Invite Link Notice */}
        {isOwnInviteLink && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#E6CBB0] bg-[#FAF2E6] px-4 py-3 text-xs text-[#5E4024]">
            <div className="space-y-0.5">
              <div className="font-bold">
                Đây là link mời của bảng bạn đang đồng sở hữu (
                {cleanUrlInviteCode})
              </div>
              <p className="text-[11px] opacity-85">
                Gửi link này cho người đồng hành mở trên thiết bị của họ — hoặc
                đổi sang tài khoản thứ 2 nếu bạn muốn thử ngay.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  void handleSwitchAccountForInvite(cleanUrlInviteCode)
                }
                className="rounded-xl bg-[#B86B4B] px-3 py-1.5 font-semibold text-white hover:bg-[#A35C3E]"
              >
                Đổi tài khoản để tham gia
              </button>
              <button
                type="button"
                onClick={clearPendingInviteState}
                aria-label="Đóng thông báo"
                className="rounded-xl bg-black/5 p-1.5 hover:bg-black/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Incoming Invitation Banner */}
        {!isOwnInviteLink &&
          (incomingInvites.length > 0 || (cleanUrlInviteCode && !isDuo)) && (
            <div className="mb-3 space-y-2 rounded-2xl border border-[#BFD6EA] bg-[#F2F7FC] px-4 py-3 text-xs text-[#1E3F5E]">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="space-y-0.5">
                  <div className="font-bold">
                    💌{' '}
                    {incomingInvites[0]
                      ? `${incomingInvites[0].inviterNickname} mời bạn đồng sở hữu bảng "${incomingInvites[0].boardTitle || DEFAULT_BOARD_TITLE}"`
                      : invitePreview
                        ? `${invitePreview.inviterNickname} mời bạn đồng sở hữu bảng "${invitePreview.boardTitle || DEFAULT_BOARD_TITLE}"`
                        : `Lời mời tham gia không gian chung (${bannerInviteCode})`}
                  </div>
                  <div className="text-[11px] opacity-80">
                    Đang đăng nhập với <strong>{activeAccountEmail}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={inviteJoinBusy}
                    onClick={() =>
                      void handleBannerAcceptInvite(bannerInviteCode)
                    }
                    className="rounded-xl bg-[#487A58] px-3.5 py-1.5 font-semibold text-white hover:bg-[#3B6649] disabled:opacity-55"
                  >
                    {inviteJoinBusy ? 'Đang vào...' : 'Tham gia ngay'}
                  </button>
                  <button
                    type="button"
                    disabled={inviteJoinBusy}
                    onClick={() =>
                      void handleSwitchAccountForInvite(bannerInviteCode)
                    }
                    className="rounded-xl border border-[#C5DCF0] bg-white px-3 py-1.5 font-semibold text-[#1E3F5E] hover:bg-[#F5FAFF]"
                  >
                    Đổi tài khoản
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIncomingInvites([]);
                      clearPendingInviteState();
                    }}
                    aria-label="Đóng lời mời"
                    className="rounded-xl p-1.5 text-[#2F5375] hover:bg-black/5"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {inviteBannerError && (
                <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-xs font-semibold text-[#B8524B]">
                  {inviteBannerError}
                </p>
              )}
            </div>
          )}

        {/* Warm Wooden Corkboard Studio Frame */}
        <div
          className={`${surfaceClass} relative rounded-[24px] border-[4px] p-3 sm:rounded-[32px] sm:border-[8px] sm:p-6 ${
            isNight ? 'border-[#332319]' : 'border-[#b68655]'
          }`}
        >
          <AppTopBar
            boardTitle={store.profile.boardTitle || DEFAULT_BOARD_TITLE}
            selectedDate={selectedDate}
            todayKey={todayKey}
            theme={theme}
            isDuo={isDuo}
            hasOwnPendingInvite={hasOwnPendingInvite}
            ownerNick={ownerNick}
            partnerNick={partnerNick}
            ownerHeart={ownerHeart}
            partnerHeart={partnerHeart}
            partnerOnline={partnerOnline}
            streakCount={streakCount}
            shieldsAvailable={streakDetails.shieldsAvailable}
            isCloudSignedIn={Boolean(cloudUser)}
            syncStatus={syncStatus}
            isDevAdmin={isDevAdminEmail(activeAccountEmail)}
            warmAmberOn={warmAmberOn}
            onSelectDate={setSelectedDate}
            onOpenShare={() => setShareOpen(true)}
            onOpenWardrobe={() => {
              setClosetSection('body');
              setWardrobeOpen(true);
            }}
            onOpenSearch={() => setSearchOpen(true)}
            onActivatePrivacyShield={() => {
              setShieldPinInput('');
              setShieldPinError('');
              setPrivacyShieldOn(true);
            }}
            onOpenCozyDesk={() => setCozyDeskOpen(true)}
            onToggleTheme={toggleTheme}
            onToggleWarmAmber={() => setWarmAmberOn((v) => !v)}
            onOpenWindDown={() => setWindDownOpen(true)}
            onOpenSnapshot={() => setSnapshotOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          {/* Main 2-Column Studio Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Desk Column (Music Studio & Cat Window — stays mounted so music never interrupts!) */}
            <aside
              className={`space-y-4 lg:col-span-4 ${
                activeTab === 'music' ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="hidden lg:block">
                <CatCompanion
                  catName={store.profile.catName}
                  partnerCatName={store.profile.partnerCatName}
                  catStyle={store.profile.catStyle}
                  mood={dayEntry.mood}
                  weather={dayEntry.weather}
                  theme={theme}
                  entryDate={selectedDate}
                  isPlayingMusic={Boolean(activeTrack)}
                  completedCount={completedRemindersCount}
                  totalCount={activeDayRemindersCount}
                  fishPoints={fishPoints}
                  activeDecor={store.profile.activeDecor}
                  outfit1={outfit1}
                  outfit2={outfit2}
                  onOpenWardrobe={(sec) => {
                    setClosetSection(sec || 'body');
                    setWardrobeOpen(true);
                  }}
                  sharing={store.sharing}
                  partnerOnline={partnerOnline}
                  onSendHeartPing={isDuo ? handleSendHeartPing : undefined}
                  deskTreat={deskTreat}
                  onPlaceDeskTreat={handlePlaceDeskTreat}
                  onChangeMood={(mood: CatMood) =>
                    updateDayEntry({ mood, checkedIn: true })
                  }
                  onChangeWeather={(weather: WeatherType) =>
                    updateDayEntry({ weather })
                  }
                />
              </div>

              <LofiPlayer
                tracks={store.tracks}
                activeTrack={activeTrack}
                sharing={store.sharing}
                onSelectTrack={handleSelectTrack}
                onAddTrack={(trk: MusicTrack) => {
                  updateStore((prev) => ({
                    ...prev,
                    tracks: [trk, ...prev.tracks],
                    syncedTrack: isDuo ? trk : prev.syncedTrack,
                  }));
                  queueSync({
                    id: `trk-${trk.id}`,
                    kind: 'upsert_track',
                    track: trk,
                  });
                }}
                onAddTracksBatch={handleAddTracksBatch}
                onUpdateTrack={(updated: MusicTrack) => {
                  updateStore((prev) => ({
                    ...prev,
                    tracks: prev.tracks.map((t) =>
                      t.id === updated.id ? updated : t
                    ),
                  }));
                  queueSync({
                    id: `trk-${updated.id}`,
                    kind: 'upsert_track',
                    track: updated,
                  });
                }}
                onRenamePlaylist={handleRenamePlaylist}
                onDeletePlaylist={handleDeletePlaylist}
                onRemoveTrack={(id) => {
                  updateStore((prev) => ({
                    ...prev,
                    tracks: prev.tracks.filter((t) => t.id !== id),
                  }));
                  if (activeTrack?.id === id) setActiveTrack(null);
                  queueSync({
                    id: `trk-${id}`,
                    kind: 'delete_track',
                    itemId: id,
                  });
                }}
                onPinSongToDay={(trk) =>
                  updateDayEntry({
                    songTitle: trk.title,
                    songArtist: trk.artistOrChannel,
                    songSource: trk.source,
                    songUrl: trk.url,
                    checkedIn: true,
                  })
                }
                onRegisterStepNext={(fn) => {
                  stepMusicQueueRef.current = fn;
                }}
                theme={theme}
                spotifyClientId={cloudConfig.spotifyClientId}
              />

              <FocusPomodoroCard
                catName={store.profile.catName}
                pendingReminders={pendingDayReminders}
                theme={theme}
                onCompleteReminder={handleToggleReminder}
              />
            </aside>

            {/* Right Content Column */}
            <main
              className={`space-y-4 lg:col-span-8 ${
                activeTab === 'music' ? 'hidden lg:block' : 'block'
              }`}
            >
              {/* Desktop 3-Tab Switcher */}
              <nav className="hidden flex-wrap gap-1.5 md:flex">
                {desktopTabs.map((tab) => {
                  const selected =
                    activeTab === tab.id ||
                    (activeTab === 'music' && tab.id === 'overview');
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                        selected
                          ? 'border-[#382619] bg-[#382619] text-[#fbf5e9] shadow-2xs'
                          : isNight
                            ? 'border-[#5a4230] bg-[#2c2119] text-[#eadbc8] hover:bg-[#382a20]'
                            : 'border-[#d5bc99] bg-[#fbf5e9] text-[#4b3525] hover:bg-[#f2e5cf]'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              {/* Mobile Compact Cat Banner on Today View */}
              <div className="lg:hidden">
                {activeTab === 'overview' && (
                  <CatCompanion
                    catName={store.profile.catName}
                    partnerCatName={store.profile.partnerCatName}
                    catStyle={store.profile.catStyle}
                    mood={dayEntry.mood}
                    weather={dayEntry.weather}
                    theme={theme}
                    entryDate={selectedDate}
                    isPlayingMusic={Boolean(activeTrack)}
                    completedCount={completedRemindersCount}
                    totalCount={activeDayRemindersCount}
                    fishPoints={fishPoints}
                    activeDecor={store.profile.activeDecor}
                    outfit1={outfit1}
                    outfit2={outfit2}
                    onOpenWardrobe={(sec) => {
                      setClosetSection(sec || 'body');
                      setWardrobeOpen(true);
                    }}
                    sharing={store.sharing}
                    partnerOnline={partnerOnline}
                    onSendHeartPing={isDuo ? handleSendHeartPing : undefined}
                    deskTreat={deskTreat}
                    onPlaceDeskTreat={handlePlaceDeskTreat}
                    onChangeMood={(mood: CatMood) =>
                      updateDayEntry({ mood, checkedIn: true })
                    }
                    onChangeWeather={(weather: WeatherType) =>
                      updateDayEntry({ weather })
                    }
                    compact
                  />
                )}
              </div>

              {/* TAB 1: HÔM NAY */}
              {(activeTab === 'overview' || activeTab === 'music') && (
                <div className="space-y-3.5">
                  <QuickCheckinCard
                    dayEntry={dayEntry}
                    theme={theme}
                    activeComposers={quickComposers}
                    onCheckInMood={(mood) =>
                      updateDayEntry({ mood, checkedIn: true })
                    }
                    onSaveFridgeNote={(dailyQuote) =>
                      updateDayEntry({ dailyQuote, checkedIn: true })
                    }
                    onToggleComposer={(kind) =>
                      setQuickComposers((prev) => ({
                        ...prev,
                        [kind]: !prev[kind],
                      }))
                    }
                    onOpenFinanceTab={() => {
                      setPlannerSection('finance');
                      setActiveTab('planner');
                    }}
                  />

                  <MiniCapsuleJarCard
                    notes={visibleStore.notes}
                    theme={theme}
                    onOpenJar={(mode) => {
                      setCapsuleJarMode(mode);
                      setCapsuleJarOpen(true);
                    }}
                    onOpenBonfire={() => setBonfireOpen(true)}
                  />

                  {/* Soft Bento Summary Strip */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('memories')}
                      className={`stationery-card rounded-2xl border px-3 py-2.5 text-left transition ${
                        isNight
                          ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
                          : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
                      }`}
                    >
                      <div className="text-[10px] font-medium opacity-65">
                        Ảnh hôm nay
                      </div>
                      <div className="mt-0.5 text-sm font-bold">
                        {dayPhotos.length} tấm
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPlannerSection('reminders');
                        setActiveTab('planner');
                      }}
                      className={`stationery-card rounded-2xl border px-3 py-2.5 text-left transition ${
                        isNight
                          ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
                          : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
                      }`}
                    >
                      <div className="text-[10px] font-medium opacity-65">
                        Việc hoàn thành
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#487A58]">
                        {completedRemindersCount}/{activeDayRemindersCount}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPlannerSection('finance');
                        setActiveTab('planner');
                      }}
                      className={`stationery-card rounded-2xl border px-3 py-2.5 text-left transition ${
                        isNight
                          ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
                          : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
                      }`}
                    >
                      <div className="text-[10px] font-medium opacity-65">
                        Chi hôm nay
                      </div>
                      <div className="mt-0.5 truncate text-sm font-bold text-[#B86B4B]">
                        {formatVnd(dayExpense)}
                      </div>
                    </button>
                  </div>

                  {/* Throwback Memory Card */}
                  {throwbackPhoto && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(throwbackPhoto.entryDate)}
                      className={`stationery-card flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-xs transition hover:-translate-y-0.5 ${
                        isNight
                          ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
                          : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={throwbackPhoto.dataUrl}
                          alt={throwbackPhoto.caption}
                          loading="lazy"
                          className="h-11 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#B86B4B]">
                            <History className="h-3 w-3" />
                            Ký ức ngày {formatShortDate(throwbackPhoto.entryDate)}
                          </div>
                          <div className="truncate font-semibold">
                            “{throwbackPhoto.caption}”
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#B86B4B]/15 px-2.5 py-1 text-[10px] font-semibold text-[#B86B4B]">
                        Xem lại
                      </span>
                    </button>
                  )}

                  {(dayPhotos.length > 0 || quickComposers.photo) && (
                    <PolaroidGallery
                      entryDate={selectedDate}
                      photos={dayPhotos}
                      sharing={store.sharing}
                      fontStyle={store.profile.fontStyle}
                      theme={theme}
                      onAddPhoto={handleAddPhoto}
                      onUpdatePhoto={handleUpdatePhoto}
                      onDeletePhoto={handleDeletePhoto}
                    />
                  )}

                  {(dayVoices.length > 0 || quickComposers.voice) && (
                    <VoiceMemoCard
                      entryDate={selectedDate}
                      memos={dayVoices}
                      sharing={store.sharing}
                      theme={theme}
                      onAddMemo={handleAddVoiceMemo}
                      onDeleteMemo={handleDeleteVoiceMemo}
                    />
                  )}

                  {(dayNotes.length > 0 || quickComposers.note) && (
                    <div
                      className={
                        store.profile.fontStyle === 'handwriting'
                          ? 'font-handwriting-soft'
                          : ''
                      }
                    >
                      <NotesAndLetters
                        entryDate={selectedDate}
                        notes={dayNotes}
                        sharing={store.sharing}
                        journalPin={store.profile.journalPin}
                        theme={theme}
                        onAddNote={handleAddNote}
                        onUpdateNote={handleUpdateNote}
                        onDeleteNote={handleDeleteNote}
                        onOpenCapsuleJar={() => {
                          setCapsuleJarMode('jar');
                          setCapsuleJarOpen(true);
                        }}
                      />
                    </div>
                  )}

                  {(dayReminders.length > 0 || quickComposers.reminder) && (
                    <RemindersPanel
                      entryDate={selectedDate}
                      reminders={dayReminders}
                      sharing={store.sharing}
                      theme={theme}
                      onAddReminder={handleAddReminder}
                      onToggleReminder={handleToggleReminder}
                      onUpdateReminder={handleUpdateReminder}
                      onDeleteReminder={handleDeleteReminder}
                    />
                  )}
                </div>
              )}

              {/* TAB 2: KỶ NIỆM */}
              {activeTab === 'memories' && (
                <div className="space-y-4">
                  <ScrapbookCalendar
                    selectedDate={selectedDate}
                    store={visibleStore}
                    theme={theme}
                    onSelectDate={(dateKey) => {
                      setSelectedDate(dateKey);
                    }}
                  />
                  <PolaroidGallery
                    entryDate={selectedDate}
                    photos={dayPhotos}
                    sharing={store.sharing}
                    fontStyle={store.profile.fontStyle}
                    theme={theme}
                    onAddPhoto={handleAddPhoto}
                    onUpdatePhoto={handleUpdatePhoto}
                    onDeletePhoto={handleDeletePhoto}
                  />
                </div>
              )}

              {/* TAB 3: SỔ TAY */}
              {activeTab === 'planner' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Tất cả' },
                        {
                          id: 'reminders',
                          label: `Nhắc việc (${activeDayRemindersCount})`,
                        },
                        { id: 'finance', label: 'Chi tiêu & Tiết kiệm' },
                        {
                          id: 'notes',
                          label: `Ghi chú & Âm thanh (${
                            dayNotes.length + dayVoices.length
                          })`,
                        },
                      ] as { id: PlannerSection; label: string }[]
                    ).map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setPlannerSection(sec.id)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          plannerSection === sec.id
                            ? 'border-[#487A58] bg-[#487A58] text-white'
                            : isNight
                              ? 'border-[#5a4230] bg-[#2c2119] text-[#eadbc8]'
                              : 'border-[#d5bc99] bg-[#fbf5e9] text-[#4b3525]'
                        }`}
                      >
                        {sec.label}
                      </button>
                    ))}
                  </div>

                  {(plannerSection === 'all' ||
                    plannerSection === 'reminders') && (
                    <RemindersPanel
                      entryDate={selectedDate}
                      reminders={dayReminders}
                      sharing={store.sharing}
                      theme={theme}
                      onAddReminder={handleAddReminder}
                      onToggleReminder={handleToggleReminder}
                      onUpdateReminder={handleUpdateReminder}
                      onDeleteReminder={handleDeleteReminder}
                    />
                  )}

                  {(plannerSection === 'all' ||
                    plannerSection === 'finance') && (
                    <FinancePanel
                      entryDate={selectedDate}
                      dayEntries={dayFinance}
                      allFinance={visibleStore.finance}
                      monthlyBudget={store.profile.monthlyBudget}
                      savingGoal={store.profile.savingGoal}
                      sharing={store.sharing}
                      theme={theme}
                      onAddFinance={handleAddFinance}
                      onUpdateFinance={handleUpdateFinance}
                      onDeleteFinance={handleDeleteFinance}
                      onUpdateSavingGoal={(savingGoal: SavingGoal) =>
                        updateProfileWithSync({ savingGoal })
                      }
                    />
                  )}

                  {(plannerSection === 'all' || plannerSection === 'notes') && (
                    <div className="space-y-4">
                      <DailyPromptCard
                        entryDate={selectedDate}
                        sharing={store.sharing}
                        answers={dayEntry.promptAnswers}
                        theme={theme}
                        onSaveAnswer={(promptAnswers) =>
                          updateDayEntry({ promptAnswers, checkedIn: true })
                        }
                      />
                      <VoiceMemoCard
                        entryDate={selectedDate}
                        memos={dayVoices}
                        sharing={store.sharing}
                        theme={theme}
                        onAddMemo={handleAddVoiceMemo}
                        onDeleteMemo={handleDeleteVoiceMemo}
                      />
                      <div
                        className={
                          store.profile.fontStyle === 'handwriting'
                            ? 'font-handwriting-soft'
                            : ''
                        }
                      >
                        <NotesAndLetters
                          entryDate={selectedDate}
                          notes={dayNotes}
                          sharing={store.sharing}
                          journalPin={store.profile.journalPin}
                          theme={theme}
                          onAddNote={handleAddNote}
                          onUpdateNote={handleUpdateNote}
                          onDeleteNote={handleDeleteNote}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Floating Bottom Pill Dock + Quick Add Sheet on Mobile */}
      <MobileDock
        activeTab={activeTab}
        theme={theme}
        activeTrack={activeTrack}
        onSelectTab={setActiveTab}
        onStepNextTrack={handleStepMiniPlayerNext}
        onStopTrack={() => handleSelectTrack(null)}
        onQuickAddPhoto={() => {
          setQuickComposers((prev) => ({ ...prev, photo: true }));
          setActiveTab('overview');
        }}
        onQuickAddReminder={() => {
          setQuickComposers((prev) => ({ ...prev, reminder: true }));
          setActiveTab('overview');
        }}
        onQuickAddVoice={() => {
          setQuickComposers((prev) => ({ ...prev, voice: true }));
          setActiveTab('overview');
        }}
        onQuickAddNote={() => {
          setQuickComposers((prev) => ({ ...prev, note: true }));
          setActiveTab('overview');
        }}
        onQuickAddCapsule={() => {
          setCapsuleJarMode('compose');
          setCapsuleJarOpen(true);
        }}
        onQuickAddFinance={() => {
          setPlannerSection('finance');
          setActiveTab('planner');
        }}
      />

      {/* Cat Closet & Window Sill Modal */}
      {wardrobeOpen && (
        <CatWardrobeModal
          isOpen={wardrobeOpen}
          onClose={() => setWardrobeOpen(false)}
          isDuo={isDuo}
          catName={store.profile.catName}
          partnerCatName={store.profile.partnerCatName || 'Latte'}
          outfit1={outfit1}
          outfit2={outfit2}
          activeDecor={store.profile.activeDecor ?? []}
          totalEarnedFish={fishPoints}
          initialSection={closetSection}
          theme={theme}
          onUpdateActiveDecor={(nextDecor) =>
            updateProfileWithSync({ activeDecor: nextDecor })
          }
        />
      )}

      {/* Global Search Command Modal (Cmd+K) */}
      {searchOpen && (
        <SearchCommandModal
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          store={visibleStore}
          onSelectHit={handleSelectSearchHit}
        />
      )}

      {/* Shared Co-Owners Modal */}
      {shareOpen && (
        <SharedBoardModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          sharing={store.sharing}
          syncScope={sharingSyncMeta.syncScope}
          sharedSince={sharingSyncMeta.sharedSince}
          catName={store.profile.catName}
          partnerCatName={store.profile.partnerCatName}
          isCloudSignedIn={Boolean(cloudUser)}
          onlineCount={onlineMembers.length}
          onInviteByEmail={handleInviteByEmail}
          onUpdateSyncScope={handleUpdateSyncScope}
          onJoinByCode={joinSharedBoardByCode}
          onRevokeInvite={handleRevokeInvite}
          onRenameMember={(
            role: MemberRole,
            nickname: string,
            heartColor: HeartColor
          ) => {
            const nextSharing = renameMember(
              store.sharing,
              role,
              nickname,
              heartColor
            );
            updateStore((prev) => ({ ...prev, sharing: nextSharing }));
            if (cloudUser && store.sharing.boardId) {
              void repo.syncMemberNicknames(
                store.sharing.boardId,
                nextSharing.members
              );
            }
          }}
          onUpdateCatNames={(catName, partnerCatName) =>
            updateProfileWithSync({ catName, partnerCatName })
          }
          onSwitchLocalRole={(role) =>
            updateStore((prev) => ({
              ...prev,
              sharing: { ...prev.sharing, activeRole: role },
            }))
          }
          onRevertToSolo={handleRevertToSolo}
        />
      )}

      {/* 15-Second End-of-Day Wind-Down Wizard */}
      {windDownOpen && (
        <EndOfDayWizardModal
          isOpen={windDownOpen}
          onClose={() => setWindDownOpen(false)}
          entryDate={selectedDate}
          catName={store.profile.catName}
          streak={streakCount}
          hasPhotoToday={dayPhotos.length > 0}
          dayEntry={dayEntry}
          sharing={store.sharing}
          onUpdateDay={updateDayEntry}
          onAddQuickExpense={handleAddFinance}
          onOpenCamera={() => {
            setQuickComposers((prev) => ({ ...prev, photo: true }));
            setActiveTab('overview');
          }}
          onOpenSnapshot={() => setSnapshotOpen(true)}
        />
      )}

      {/* Snapshot Export Studio Modal */}
      {snapshotOpen && (
        <DailySnapshotModal
          isOpen={snapshotOpen}
          onClose={() => setSnapshotOpen(false)}
          entryDate={selectedDate}
          profile={store.profile}
          sharing={store.sharing}
          dayEntry={dayEntry}
          photos={dayPhotos}
          notes={dayNotes}
          reminders={dayReminders}
          finance={dayFinance}
          onUpdateQuote={(quote) => updateDayEntry({ dailyQuote: quote })}
          onUpdateStickers={(stickers) => updateDayEntry({ stickers })}
        />
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SyncSettingsModal
          isOpen={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          store={store}
          userEmail={activeAccountEmail}
          cloudConfig={cloudConfig}
          syncStatus={syncStatus}
          onUpdateProfile={updateProfileWithSync}
          onSaveDevCloudConfig={(cfg) => {
            if (!isDevAdminEmail(activeAccountEmail)) return;
            setCloudConfig(cfg);
            saveDevCloudConfig(activeAccountEmail, cfg);
          }}
          onResetFreshBoard={() => {
            updateStore((prev) => createEmptyStore(prev.profile, prev.sharing));
          }}
          onImportStore={(imported) => {
            applyLoadedStore(imported, activeAccountEmail);
          }}
          onSignOut={handleSignOut}
          onSyncNow={handleSyncNow}
        />
      )}

      {/* Interactive 2D Physics Capsule / Pill Jar Modal */}
      {capsuleJarOpen && (
        <CapsuleJarModal
          isOpen={capsuleJarOpen}
          initialMode={capsuleJarMode}
          entryDate={selectedDate}
          notes={visibleStore.notes}
          sharing={store.sharing}
          journalPin={store.profile.journalPin}
          theme={theme}
          onClose={() => setCapsuleJarOpen(false)}
          onAddNote={handleAddNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      {/* Zero-Trace Let-Go Bonfire & 4-7-8 Breathing Modal */}
      {bonfireOpen && (
        <LetGoBonfireModal
          isOpen={bonfireOpen}
          catName={store.profile.catName}
          theme={theme}
          onClose={() => setBonfireOpen(false)}
        />
      )}

      {/* Warm Amber Candlelight Eye-Comfort Filter */}
      {isNight && warmAmberOn && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 bg-[#ff9e2c]/12 mix-blend-multiply"
        />
      )}

      {/* Full-Screen Cozy Desk / Standby Clock Mode */}
      {cozyDeskOpen && (
        <CozyDeskModal
          isOpen={cozyDeskOpen}
          boardTitle={store.profile.boardTitle || DEFAULT_BOARD_TITLE}
          catName={store.profile.catName}
          streakCount={streakCount}
          activeTrack={activeTrack}
          deskTreat={deskTreat}
          onStepNextTrack={handleStepMiniPlayerNext}
          onStopTrack={() => handleSelectTrack(null)}
          onClose={() => setCozyDeskOpen(false)}
        />
      )}

      {/* 1-Tap Public Privacy Shield Overlay */}
      {privacyShieldOn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1713]/85 p-4 backdrop-blur-xl">
          <div className="w-full max-w-sm space-y-3.5 rounded-3xl border border-[#d5bc99] bg-[#fbf5e9] p-6 text-center text-[#382619] shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#487A58]/15 text-[#487A58]">
              <Shield className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-base font-bold">Màn hình đang che</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6b5340]">
                Nhạc Lofi vẫn tiếp tục phát bình thường.
              </p>
            </div>

            {store.profile.journalPin ? (
              <form
                onSubmit={(e) => void handleUnlockPrivacyShield(e)}
                className="space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={shieldPinInput}
                    onChange={(e) => setShieldPinInput(e.target.value)}
                    placeholder="Nhập mã PIN để mở..."
                    className="flex-1 rounded-xl border border-[#d5bc99] bg-[#fdf9f0] px-3 py-2 text-xs text-[#382619] outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#487A58] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B6649]"
                  >
                    <Unlock className="h-3.5 w-3.5" /> Mở
                  </button>
                </div>
                {shieldPinError && (
                  <p className="text-xs font-semibold text-[#B8524B]">
                    {shieldPinError}
                  </p>
                )}
              </form>
            ) : (
              <button
                type="button"
                onClick={() => void handleUnlockPrivacyShield()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#487A58] py-2.5 text-xs font-semibold text-white hover:bg-[#3B6649]"
              >
                <Lock className="h-3.5 w-3.5" /> Mở lại màn hình
              </button>
            )}
          </div>
        </div>
      )}

      {/* Password Recovery Modal */}
      {passwordRecoveryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => void handleSaveRecoveredPassword(e)}
            className="w-full max-w-sm space-y-3 rounded-3xl border border-[#d5bc99] bg-[#fbf5e9] p-5 text-[#382619] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Đặt mật khẩu mới</h2>
              <button
                type="button"
                onClick={() => setPasswordRecoveryOpen(false)}
                className="rounded-full bg-[#efe2cc] p-1.5 hover:bg-[#e5d4b7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="password"
              required
              value={newPasswordInput}
              onChange={(e) => setNewPasswordInput(e.target.value)}
              placeholder="Nhập mật khẩu mới (ít nhất 8 ký tự)"
              className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] px-3 py-2 text-xs outline-none"
            />
            {recoveryMsg && (
              <p className="text-xs font-semibold text-[#B8524B]">
                {recoveryMsg}
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#487A58] py-2 text-xs font-semibold text-white hover:bg-[#3B6649]"
            >
              Lưu mật khẩu mới
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
