'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CloudRain,
  Disc3,
  ExternalLink,
  Flame,
  FolderPlus,
  Heart,
  ListMusic,
  Moon,
  Music2,
  Pencil,
  Pin,
  Play,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { ambientEngine } from '@/lib/audio';
import {
  CURATED_MOOD_TABS,
  CURATED_STATIONS,
  stationToTrack,
  type CuratedMoodId,
} from '@/lib/curatedTracks';
import {
  buildPlaybackEmbedUrl,
  fetchYouTubeTitle,
  parseMusicUrl,
} from '@/lib/media';
import { createUuid, isSharedDuo } from '@/lib/sharing';
import { sanitizeText, validateSafeHttpUrl } from '@/lib/security';
import type { MusicSearchHit } from '@/app/api/music-search/route';
import type {
  AmbientLevels,
  BoardSharingState,
  MusicTrack,
  ThemeMode,
} from '@/types/catyboard';

interface LofiPlayerProps {
  tracks: MusicTrack[];
  activeTrack: MusicTrack | null;
  sharing: BoardSharingState;
  onSelectTrack: (track: MusicTrack | null) => void;
  onAddTrack: (track: MusicTrack) => void;
  onAddTracksBatch?: (tracks: MusicTrack[]) => void;
  onUpdateTrack?: (track: MusicTrack) => void;
  onRenamePlaylist?: (oldName: string, newName: string) => void;
  onDeletePlaylist?: (name: string, deleteTracks: boolean) => void;
  onRemoveTrack: (id: string) => void;
  onPinSongToDay: (track: MusicTrack) => void;
  onRegisterStepNext?: (stepFn: () => void) => void;
  theme: ThemeMode;
  spotifyClientId?: string;
}

const SLEEP_OPTIONS = [0, 15, 30, 60] as const;
const BUILTIN_VIBE_TAGS = new Set([
  'chill',
  'focus',
  'rainy',
  'cafe',
  'piano',
  'indie',
  'spotify',
]);

export function LofiPlayer({
  tracks,
  activeTrack,
  sharing,
  onSelectTrack,
  onAddTrack,
  onAddTracksBatch,
  onUpdateTrack,
  onRenamePlaylist,
  onDeletePlaylist,
  onRemoveTrack,
  onPinSongToDay,
  onRegisterStepNext,
  theme,
  spotifyClientId,
}: LofiPlayerProps) {
  const [shelfTab, setShelfTab] = useState<'my_list' | 'curated'>(() =>
    tracks.length > 0 ? 'my_list' : 'curated'
  );
  const [curatedMood, setCuratedMood] = useState<CuratedMoodId>('focus');
  const [playlistFilter, setPlaylistFilter] = useState<string>('all');
  // Tracks which list is currently driving continuous playback ('curated' | 'all' | 'fav' | folderName)
  const [activeQueueKey, setActiveQueueKey] = useState<string>(() =>
    tracks.length > 0 ? 'all' : 'curated'
  );
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderInput, setNewFolderInput] = useState('');
  const [customFolders, setCustomFolders] = useState<string[]>([]);
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState<string | null>(
    null
  );

  const [queryOrUrl, setQueryOrUrl] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<MusicSearchHit[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [pinnedNotice, setPinnedNotice] = useState(false);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [loopOne, setLoopOne] = useState(false);

  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);

  const [ambient, setAmbient] = useState<AmbientLevels>({
    rain: 0,
    purr: 0,
    fire: 0,
  });
  const [spotifyPlaylists, setSpotifyPlaylists] = useState<
    { id: string; name: string; url: string }[]
  >([]);

  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const lastEndedAdvanceMsRef = useRef<number>(0);

  const isNight = theme === 'cozy-night';

  useEffect(() => {
    ambientEngine.updateLevels(ambient);
  }, [ambient]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepRemainingSec <= 0) return;
    const timer = setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          onSelectTrack(null);
          setAmbient({ rain: 0, purr: 0, fire: 0 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepRemainingSec, onSelectTrack]);

  // Optional Spotify OAuth token reader
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let token = window.sessionStorage.getItem('caty_spotify_token') || '';
    if (window.location.hash.includes('access_token=')) {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const hashToken = params.get('access_token');
      const returnedState = params.get('state');
      const expectedState = window.sessionStorage.getItem('caty_spotify_state');
      if (hashToken && expectedState && returnedState === expectedState) {
        token = hashToken;
        window.sessionStorage.setItem('caty_spotify_token', hashToken);
        window.sessionStorage.removeItem('caty_spotify_state');
      }
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (!token) return;
    void fetch('https://api.spotify.com/v1/me/playlists?limit=12', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            items?: {
              id: string;
              name: string;
              external_urls?: { spotify?: string };
            }[];
          } | null
        ) => {
          if (!data?.items) return;
          setSpotifyPlaylists(
            data.items.map((item) => ({
              id: item.id,
              name: item.name,
              url:
                item.external_urls?.spotify ||
                `https://open.spotify.com/playlist/${item.id}`,
            }))
          );
        }
      )
      .catch(() => {});
  }, []);

  // Collect all user playlist folders from saved tracks + newly created ones
  const playlistNames = useMemo(() => {
    const names = new Set<string>(customFolders);
    for (const t of tracks) {
      const tag = (t.vibeTag || '').trim();
      if (tag && !BUILTIN_VIBE_TAGS.has(tag.toLowerCase())) {
        names.add(tag);
      }
    }
    return Array.from(names);
  }, [tracks, customFolders]);

  const favCount = useMemo(
    () => tracks.filter((t) => t.isFavorite).length,
    [tracks]
  );

  const filteredUserTracks = useMemo(() => {
    if (playlistFilter === 'all') return tracks;
    if (playlistFilter === 'fav') return tracks.filter((t) => t.isFavorite);
    return tracks.filter((t) => t.vibeTag === playlistFilter);
  }, [tracks, playlistFilter]);

  const visibleCurated = useMemo(
    () => CURATED_STATIONS.filter((s) => s.mood === curatedMood),
    [curatedMood]
  );

  // Compute the exact active playback queue based on `activeQueueKey`
  const activeQueueTracks = useMemo<MusicTrack[]>(() => {
    if (activeQueueKey === 'curated') {
      return visibleCurated.map(stationToTrack);
    }
    if (activeQueueKey === 'fav') {
      const favs = tracks.filter((t) => t.isFavorite);
      if (favs.length > 0) return favs;
    } else if (activeQueueKey !== 'all') {
      const folderItems = tracks.filter((t) => t.vibeTag === activeQueueKey);
      if (folderItems.length > 0) return folderItems;
    }
    if (tracks.length > 0) return tracks;
    return visibleCurated.map(stationToTrack);
  }, [activeQueueKey, tracks, visibleCurated]);

  const activeQueueLabel = useMemo(() => {
    if (activeQueueKey === 'curated') return 'Kệ gợi ý';
    if (activeQueueKey === 'fav') return '❤️ Yêu thích';
    if (activeQueueKey === 'all') return 'Tất cả bài';
    return `🎵 ${activeQueueKey}`;
  }, [activeQueueKey]);

  const targetFolderTag =
    playlistFilter !== 'all' && playlistFilter !== 'fav'
      ? playlistFilter
      : 'chill';

  const handleStepTrack = useCallback(
    (dir: 1 | -1) => {
      const pool = activeQueueTracks;
      if (pool.length === 0) return;

      if (shuffleOn && pool.length > 1) {
        const candidates = pool.filter(
          (t) =>
            t.id !== activeTrack?.id && t.embedId !== activeTrack?.embedId
        );
        const source = candidates.length > 0 ? candidates : pool;
        const pick = source[Math.floor(Math.random() * source.length)];
        if (pick) onSelectTrack(pick);
        return;
      }

      const idx = pool.findIndex(
        (t) =>
          t.id === activeTrack?.id ||
          (activeTrack?.embedId && t.embedId === activeTrack.embedId)
      );
      const nextIdx = idx === -1 ? 0 : (idx + dir + pool.length) % pool.length;
      onSelectTrack(pool[nextIdx]);
    },
    [activeQueueTracks, activeTrack, onSelectTrack, shuffleOn]
  );

  const stepTrackRef = useRef(handleStepTrack);
  useEffect(() => {
    stepTrackRef.current = handleStepTrack;
  }, [handleStepTrack]);

  // Expose queue-aware Next handler to parent (`MobileDock` mini-player & `CozyDeskModal`)
  useEffect(() => {
    onRegisterStepNext?.(() => stepTrackRef.current(1));
  }, [onRegisterStepNext]);

  // Listen to YouTube IFrame Player API `postMessage` so when a song finishes (`playerState === 0`),
  // it automatically advances to the next track in `❤️ Yêu thích` / Playlist!
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onMessage = (ev: MessageEvent) => {
      if (
        typeof ev.origin === 'string' &&
        !ev.origin.includes('youtube.com') &&
        !ev.origin.includes('youtube-nocookie.com')
      ) {
        return;
      }
      if (typeof ev.data !== 'string') return;
      try {
        const msg = JSON.parse(ev.data) as {
          event?: string;
          info?: number | { playerState?: number };
        };
        const isEnded =
          (msg.event === 'onStateChange' && msg.info === 0) ||
          (msg.event === 'infoDelivery' &&
            typeof msg.info === 'object' &&
            msg.info !== null &&
            msg.info.playerState === 0);

        if (isEnded && !loopOne) {
          const now = Date.now();
          if (now - lastEndedAdvanceMsRef.current > 1500) {
            lastEndedAdvanceMsRef.current = now;
            stepTrackRef.current(1);
          }
        }
      } catch {
        // Ignore non-JSON postMessages
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [loopOne]);

  const registerYoutubeBridge = () => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        '*'
      );
      win.postMessage(
        JSON.stringify({
          event: 'command',
          func: 'addEventListener',
          args: ['onStateChange'],
          id: 1,
          channel: 'widget',
        }),
        '*'
      );
    } catch {
      // Ignore cross-origin frame init race
    }
  };

  const activeEmbed = useMemo(() => {
    if (!activeTrack) return null;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    return buildPlaybackEmbedUrl(activeTrack, {
      loopOne,
      hasQueueNext: activeQueueTracks.length > 1,
      origin,
    });
  }, [activeTrack, loopOne, activeQueueTracks.length]);

  const flashInfo = (msg: string) => {
    setInfoNotice(msg);
    setTimeout(() => setInfoNotice(''), 3200);
  };

  const handlePlayFilteredList = (withShuffle = false) => {
    if (filteredUserTracks.length === 0) return;
    setActiveQueueKey(playlistFilter);
    setLoopOne(false);
    setShuffleOn(withShuffle);
    if (withShuffle && filteredUserTracks.length > 1) {
      const pick =
        filteredUserTracks[
          Math.floor(Math.random() * filteredUserTracks.length)
        ];
      onSelectTrack(pick);
    } else {
      onSelectTrack(filteredUserTracks[0]);
    }
  };

  const handleSearchOrPaste = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const raw = queryOrUrl.trim();
    if (!raw) return;

    // 1. Check if input is a direct YouTube or Spotify link
    const parsedLink = parseMusicUrl(raw);
    if (parsedLink && validateSafeHttpUrl(parsedLink.cleanUrl)) {
      setSearching(true);
      try {
        // 1a. If pasting a YouTube Playlist / Mix URL (`?list=...`), expand it into an actual list of songs!
        if (parsedLink.source === 'youtube' && parsedLink.playlistId) {
          const seedVideo =
            parsedLink.embedId !== parsedLink.playlistId
              ? parsedLink.embedId
              : '';
          const plRes = await fetch(
            `/api/music-search?playlist=${encodeURIComponent(
              parsedLink.playlistId
            )}${seedVideo ? `&v=${encodeURIComponent(seedVideo)}` : ''}`
          );
          if (plRes.ok) {
            const plData = (await plRes.json()) as {
              playlistTitle?: string;
              tracks?: MusicSearchHit[];
            };
            const extractedHits = plData.tracks ?? [];
            if (extractedHits.length > 0) {
              const folderLabel =
                sanitizeText(plData.playlistTitle || '', 26) || 'Playlist YT';
              if (!customFolders.includes(folderLabel)) {
                setCustomFolders((prev) => [...prev, folderLabel]);
              }

              const existingEmbedIdsInFolder = new Set(
                tracks
                  .filter((t) => t.vibeTag === folderLabel)
                  .map((t) => t.embedId)
              );

              const nowMs = Date.now();
              const importedBatch: MusicTrack[] = extractedHits
                .filter((hit) => !existingEmbedIdsInFolder.has(hit.videoId))
                .map((hit, idx) => ({
                  id: createUuid(),
                  source: 'youtube',
                  url: hit.url,
                  embedId: hit.videoId,
                  isPlaylist: false,
                  title: sanitizeText(hit.title, 140) || `Bài ${idx + 1}`,
                  artistOrChannel: sanitizeText(hit.author, 80) || 'YouTube',
                  vibeTag: folderLabel,
                  isFavorite: playlistFilter === 'fav',
                  authorRole: sharing.activeRole,
                  createdAt: new Date(nowMs - idx * 10).toISOString(),
                }));

              if (importedBatch.length > 0) {
                if (onAddTracksBatch) {
                  onAddTracksBatch(importedBatch);
                } else {
                  for (const t of importedBatch) {
                    onAddTrack(t);
                  }
                }
              }

              const allInFolder = [
                ...importedBatch,
                ...tracks.filter((t) => t.vibeTag === folderLabel),
              ];
              const startTrack =
                (seedVideo &&
                  allInFolder.find((t) => t.embedId === seedVideo)) ||
                allInFolder[0];

              setShelfTab('my_list');
              setPlaylistFilter(folderLabel);
              setActiveQueueKey(folderLabel);
              setLoopOne(false);
              if (startTrack) {
                onSelectTrack(startTrack);
              }
              setQueryOrUrl('');
              setSearchResults([]);
              flashInfo(
                `Đã nhập danh sách "${folderLabel}" (${allInFolder.length} bài) ✓`
              );
              return;
            }
          }
        }

        // 1b. Single YouTube track, Spotify track/playlist, or private YouTube playlist fallback
        let title = '';
        let author = parsedLink.source === 'youtube' ? 'YouTube' : 'Spotify';
        if (parsedLink.source === 'youtube') {
          const meta = await fetchYouTubeTitle(parsedLink.cleanUrl);
          if (meta) {
            title = meta.title;
            author = meta.author;
          }
        }
        if (!title) {
          title =
            parsedLink.source === 'youtube'
              ? parsedLink.isPlaylist
                ? 'Danh sách phát YouTube'
                : 'Bài hát YouTube'
              : `Spotify ${parsedLink.spotifyKind || 'Playlist'}`;
        }

        const existingSame = tracks.find(
          (t) => t.embedId === parsedLink.embedId && t.vibeTag === targetFolderTag
        );
        if (existingSame) {
          setShelfTab('my_list');
          setActiveQueueKey(playlistFilter);
          onSelectTrack(existingSame);
          setQueryOrUrl('');
          return;
        }

        const newTrack: MusicTrack = {
          id: createUuid(),
          source: parsedLink.source,
          url: parsedLink.cleanUrl,
          embedId: parsedLink.embedId,
          isPlaylist: parsedLink.isPlaylist,
          spotifyKind: parsedLink.spotifyKind,
          title,
          artistOrChannel: author,
          vibeTag: targetFolderTag,
          isFavorite: playlistFilter === 'fav',
          authorRole: sharing.activeRole,
          createdAt: new Date().toISOString(),
        };
        onAddTrack(newTrack);
        setShelfTab('my_list');
        setActiveQueueKey(playlistFilter);
        onSelectTrack(newTrack);
        setQueryOrUrl('');
        setSearchResults([]);
        return;
      } finally {
        setSearching(false);
      }
    }

    // 2. Otherwise search songs directly inside the app!
    setSearching(true);
    try {
      const res = await fetch(
        `/api/music-search?q=${encodeURIComponent(raw)}`
      );
      const data = (await res.json()) as { hits?: MusicSearchHit[] };
      const hits = data.hits ?? [];
      setSearchResults(hits);
      if (hits.length === 0) {
        setErrorMsg(
          'Không tìm thấy bài phù hợp. Bạn thử từ khóa khác hoặc dán link nhé!'
        );
      }
    } catch {
      setErrorMsg(
        'Không thể tìm nhạc lúc này. Bạn có thể dán trực tiếp link YouTube/Spotify.'
      );
    } finally {
      setSearching(false);
    }
  };

  const buildTrackFromSearchHit = (
    hit: MusicSearchHit,
    markFavorite = false
  ): MusicTrack => ({
    id: `preview-${hit.videoId}`,
    source: 'youtube',
    url: hit.url,
    embedId: hit.videoId,
    isPlaylist: false,
    title: sanitizeText(hit.title, 140),
    artistOrChannel: sanitizeText(hit.author, 80),
    vibeTag: targetFolderTag,
    isFavorite: markFavorite,
    authorRole: sharing.activeRole,
    createdAt: new Date().toISOString(),
  });

  const handleSaveSearchHit = (hit: MusicSearchHit, alsoPlay: boolean) => {
    const existing = tracks.find(
      (t) =>
        t.embedId === hit.videoId &&
        (playlistFilter === 'all' ||
          playlistFilter === 'fav' ||
          t.vibeTag === playlistFilter)
    );
    if (existing) {
      if (playlistFilter === 'fav' && !existing.isFavorite && onUpdateTrack) {
        onUpdateTrack({ ...existing, isFavorite: true });
      }
      if (alsoPlay) {
        setActiveQueueKey(playlistFilter);
        onSelectTrack(existing);
      }
      return;
    }
    const created: MusicTrack = {
      ...buildTrackFromSearchHit(hit, playlistFilter === 'fav'),
      id: createUuid(),
    };
    onAddTrack(created);
    if (alsoPlay) {
      setActiveQueueKey(playlistFilter);
      onSelectTrack(created);
    }
  };

  const handleSaveCuratedStation = (
    station: (typeof CURATED_STATIONS)[number]
  ) => {
    const exists = tracks.find((t) => t.embedId === station.embedId);
    if (exists) {
      setShelfTab('my_list');
      return;
    }
    const newTrack: MusicTrack = {
      ...stationToTrack(station),
      id: createUuid(),
      vibeTag: targetFolderTag,
      isFavorite: playlistFilter === 'fav',
      authorRole: sharing.activeRole,
    };
    onAddTrack(newTrack);
    flashInfo(`Đã lưu "${station.title}" vào Danh sách ✓`);
  };

  const handleCreatePlaylistFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeText(newFolderInput, 36);
    if (!clean) return;
    if (!customFolders.includes(clean)) {
      setCustomFolders((prev) => [...prev, clean]);
    }
    setPlaylistFilter(clean);
    setRenamingFolder(null);
    setConfirmDeleteFolder(null);
    setNewFolderInput('');
    setCreatingFolder(false);
  };

  const handleCommitRenameFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingFolder) return;
    const oldName = renamingFolder;
    const clean = sanitizeText(renameInput, 36);
    if (
      !clean ||
      clean.toLowerCase() === 'all' ||
      clean.toLowerCase() === 'fav' ||
      BUILTIN_VIBE_TAGS.has(clean.toLowerCase())
    ) {
      setErrorMsg('Tên list không hợp lệ hoặc trùng tên hệ thống.');
      return;
    }
    if (clean === oldName) {
      setRenamingFolder(null);
      return;
    }
    setErrorMsg('');
    setCustomFolders((prev) => {
      const next = prev.map((f) => (f === oldName ? clean : f));
      if (!next.includes(clean)) next.push(clean);
      return Array.from(new Set(next));
    });
    if (onRenamePlaylist) {
      onRenamePlaylist(oldName, clean);
    } else if (onUpdateTrack) {
      for (const t of tracks) {
        if (t.vibeTag === oldName) {
          onUpdateTrack({ ...t, vibeTag: clean });
        }
      }
    }
    if (playlistFilter === oldName) setPlaylistFilter(clean);
    if (activeQueueKey === oldName) setActiveQueueKey(clean);
    setRenamingFolder(null);
    setRenameInput('');
    flashInfo(`Đã đổi tên thành "${clean}" ✓`);
  };

  const handleDeleteFolder = (folderName: string, deleteTracks: boolean) => {
    setCustomFolders((prev) => prev.filter((f) => f !== folderName));
    if (onDeletePlaylist) {
      onDeletePlaylist(folderName, deleteTracks);
    } else {
      for (const t of tracks) {
        if (t.vibeTag === folderName) {
          if (deleteTracks) {
            onRemoveTrack(t.id);
          } else if (onUpdateTrack) {
            onUpdateTrack({ ...t, vibeTag: 'chill' });
          }
        }
      }
    }
    if (playlistFilter === folderName) setPlaylistFilter('all');
    if (activeQueueKey === folderName) setActiveQueueKey('all');
    setConfirmDeleteFolder(null);
    setRenamingFolder(null);
    flashInfo(
      deleteTracks
        ? `Đã xóa list "${folderName}" và các bài trong đó`
        : `Đã xóa list "${folderName}" (giữ lại bài hát)`
    );
  };

  const handlePinSong = () => {
    if (!activeTrack) return;
    onPinSongToDay(activeTrack);
    setPinnedNotice(true);
    setTimeout(() => setPinnedNotice(false), 2000);
  };

  const startSpotifyOAuth = () => {
    if (!spotifyClientId) return;
    const stateNonce = createUuid();
    window.sessionStorage.setItem('caty_spotify_state', stateNonce);
    const redirectUri = `${window.location.origin}/`;
    const scopes =
      'user-read-private playlist-read-private user-read-currently-playing';
    const url = `https://accounts.spotify.com/authorize?client_id=${encodeURIComponent(
      spotifyClientId
    )}&response_type=token&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(
      stateNonce
    )}`;
    window.location.href = url;
  };

  const cycleSleepTimer = () => {
    const currentMin = Math.ceil(sleepRemainingSec / 60);
    const nextOption = SLEEP_OPTIONS.find((m) => m > currentMin) ?? 0;
    setSleepRemainingSec(nextOption * 60);
  };

  return (
    <div
      className={`stationery-card rounded-3xl border p-4 transition-colors ${
        isNight
          ? 'border-[#6f523b] bg-[#2c2119]/95 text-[#f4e8d6]'
          : 'border-[#c69d70] bg-[#fbf5e9] text-[#382619]'
      }`}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#3a75a8] text-white shadow-2xs">
            <Disc3
              className={`h-5 w-5 ${activeTrack ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
              style={{ animationDuration: '5s' }}
            />
          </div>
          <div>
            <h2 className="text-sm font-extrabold tracking-tight">
              Phòng Nhạc
            </h2>
            <p
              className={`text-[11px] ${
                isNight ? 'text-[#cbb7a1]' : 'text-[#6b5340]'
              }`}
            >
              {activeTrack
                ? `Nguồn phát: ${activeQueueLabel}`
                : isSharedDuo(sharing)
                  ? 'Đồng bộ bài phát cùng nhau'
                  : 'Dán link bài / cả playlist YouTube hoặc Spotify'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleSleepTimer}
            title="Hẹn giờ tự động tắt nhạc"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              sleepRemainingSec > 0
                ? 'bg-[#b57a29] text-white'
                : isNight
                  ? 'bg-[#3b2d22] text-[#e6d6c3]'
                  : 'bg-[#ede1cd] text-[#4b3525]'
            }`}
          >
            <Moon className="h-3 w-3" />
            {sleepRemainingSec > 0
              ? `${Math.ceil(sleepRemainingSec / 60)}p`
              : 'Hẹn tắt'}
          </button>

          {activeTrack && (
            <button
              type="button"
              onClick={handlePinSong}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#3d7c57] px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#316647]"
            >
              <Pin className="h-3 w-3" />
              {pinnedNotice ? 'Đã ghim!' : 'Ghim ngày'}
            </button>
          )}
        </div>
      </div>

      {/* Pixel LED Track Bar + Transport Controls */}
      <div className="mb-3 rounded-2xl border-2 border-[#4e3b2b] bg-[#221913] px-3 py-2 text-[#cbf5d5] shadow-inner">
        <div className="flex items-center justify-between gap-2">
          <div className="pixel-led truncate text-xs font-bold">
            {activeTrack ? `▶ ${activeTrack.title}` : '♪ Chưa chọn bài phát'}
          </div>
          {activeTrack && (
            <a
              href={activeTrack.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Mở tab gốc"
              className="shrink-0 rounded bg-[#344939] p-1 text-[#b4f2c2] hover:bg-[#415c48]"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {/* Transport Bar */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-white/10 pt-1.5 text-[11px]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStepTrack(-1)}
              title="Bài trước"
              className="rounded-lg bg-white/10 px-2 py-1 hover:bg-white/20"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            {activeTrack ? (
              <button
                type="button"
                onClick={() => onSelectTrack(null)}
                title="Dừng phát"
                className="inline-flex items-center gap-1 rounded-lg bg-[#b95567] px-2.5 py-1 font-bold text-white hover:opacity-90"
              >
                <Square className="h-3 w-3 fill-current" /> Dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (shelfTab === 'my_list' && filteredUserTracks.length > 0) {
                    handlePlayFilteredList(shuffleOn);
                  } else {
                    setActiveQueueKey('curated');
                    handleStepTrack(1);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#3d7c57] px-2.5 py-1 font-bold text-white hover:opacity-90"
              >
                <Play className="h-3 w-3 fill-current" /> Phát ngay
              </button>
            )}
            <button
              type="button"
              onClick={() => handleStepTrack(1)}
              title="Bài tiếp theo"
              className="rounded-lg bg-white/10 px-2 py-1 hover:bg-white/20"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLoopOne((v) => !v)}
              title={
                loopOne
                  ? 'Đang lặp lại 1 bài — bấm để tự chuyển tiếp cả danh sách'
                  : 'Đang tự chuyển bài theo danh sách — bấm để lặp 1 bài'
              }
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold transition ${
                loopOne
                  ? 'bg-[#b57a29] text-white'
                  : 'bg-white/10 text-[#d8e8dc] hover:bg-white/20'
              }`}
            >
              {loopOne ? (
                <>
                  <Repeat1 className="h-3 w-3" /> 1 bài
                </>
              ) : (
                <>
                  <Repeat className="h-3 w-3" /> Cả list
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShuffleOn((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold transition ${
                shuffleOn
                  ? 'bg-[#3a75a8] text-white'
                  : 'bg-white/10 text-[#d8e8dc] hover:bg-white/20'
              }`}
            >
              <Shuffle className="h-3 w-3" /> Trộn
            </button>
          </div>
        </div>
      </div>

      {/* Embedded Player Frame */}
      {activeTrack && activeEmbed && (
        <div className="mb-3 overflow-hidden rounded-2xl border border-[#cfb590] bg-[#1e1713] shadow-xs">
          {activeEmbed.source === 'youtube' ? (
            <iframe
              ref={ytIframeRef}
              key={`${activeTrack.id}-${loopOne ? 'loop1' : 'queue'}`}
              src={activeEmbed.embedUrl}
              title={activeTrack.title}
              onLoad={registerYoutubeBridge}
              className="h-40 w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <iframe
              key={activeTrack.id}
              src={activeEmbed.embedUrl}
              title={activeTrack.title}
              className="h-[152px] w-full bg-transparent"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}
        </div>
      )}

      {/* Unified Song Search OR Playlist/Track Link Paste Box */}
      <form
        onSubmit={(e) => void handleSearchOrPaste(e)}
        className="mb-3 space-y-2"
      >
        <div className="flex gap-1.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 opacity-55" />
            <input
              type="text"
              value={queryOrUrl}
              onChange={(e) => setQueryOrUrl(e.target.value)}
              placeholder="Tìm bài hát hoặc dán link bài / cả list YouTube, Spotify..."
              className={`w-full rounded-xl border py-2 pl-8 pr-7 text-xs outline-none transition ${
                isNight
                  ? 'border-[#5e4635] bg-[#36281f] text-[#f4e8d6] placeholder:text-[#baa58f]'
                  : 'border-[#d9c2a2] bg-[#fffaf0] text-[#382619] placeholder:text-[#8f755e]'
              }`}
            />
            {queryOrUrl && (
              <button
                type="button"
                onClick={() => {
                  setQueryOrUrl('');
                  setSearchResults([]);
                  setErrorMsg('');
                }}
                className="absolute right-2 top-2 rounded-full p-0.5 opacity-60 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#3a75a8] px-3 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-[#2f6390] disabled:opacity-60"
          >
            {searching ? 'Đang xử lý...' : 'Tìm / Thêm'}
          </button>
        </div>

        {infoNotice && (
          <p className="text-[11px] font-bold text-[#3d7c57]">{infoNotice}</p>
        )}
        {errorMsg && (
          <p className="text-[11px] font-semibold text-[#c54650]">{errorMsg}</p>
        )}

        {/* Instant In-App Search Results */}
        {searchResults.length > 0 && (
          <div
            className={`space-y-1.5 rounded-2xl border p-2 ${
              isNight
                ? 'border-[#5e4635] bg-[#221913]'
                : 'border-[#dfcba9] bg-[#fffaf0]'
            }`}
          >
            <div className="flex items-center justify-between px-1 text-[10px] font-bold opacity-75">
              <span>KẾT QUẢ TÌM NHẠC ({searchResults.length})</span>
              <button
                type="button"
                onClick={() => setSearchResults([])}
                className="underline"
              >
                Đóng
              </button>
            </div>
            <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
              {searchResults.map((hit) => {
                const isPreviewPlaying = activeTrack?.embedId === hit.videoId;
                const alreadySaved = tracks.some(
                  (t) => t.embedId === hit.videoId
                );
                return (
                  <div
                    key={hit.videoId}
                    className={`flex items-center gap-2 rounded-xl p-1.5 text-xs ${
                      isPreviewPlaying
                        ? isNight
                          ? 'bg-[#2a4232] ring-1 ring-[#5a946a]'
                          : 'bg-[#e2f2e6] ring-1 ring-[#6da87d]'
                        : isNight
                          ? 'bg-[#33261d]'
                          : 'bg-[#f6ede0]'
                    }`}
                  >
                    <img
                      src={hit.thumbnail}
                      alt={hit.title}
                      loading="lazy"
                      className="h-10 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{hit.title}</div>
                      <div className="truncate text-[10px] opacity-70">
                        {hit.author} • {hit.duration}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTrack(buildTrackFromSearchHit(hit))
                      }
                      title="Phát thử ngay"
                      className="rounded-lg bg-[#3a75a8] px-2 py-1 text-[10px] font-extrabold text-white hover:bg-[#2f6390]"
                    >
                      {isPreviewPlaying ? 'Đang phát' : 'Phát'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveSearchHit(hit, true)}
                      title="Lưu vào Danh sách của tôi"
                      className={`rounded-lg px-2 py-1 text-[10px] font-extrabold text-white ${
                        alreadySaved
                          ? 'bg-[#6b5340]'
                          : 'bg-[#3d7c57] hover:bg-[#316647]'
                      }`}
                    >
                      {alreadySaved ? 'Đã lưu' : '+ Lưu'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </form>

      {/* Dual Shelf Switcher: Kệ nhạc gợi ý vs Danh sách của tôi */}
      <div
        className={`mb-2.5 grid grid-cols-2 gap-1 rounded-2xl p-1 ${
          isNight ? 'bg-[#221913]' : 'bg-[#efe2cc]'
        }`}
      >
        <button
          type="button"
          onClick={() => setShelfTab('curated')}
          className={`rounded-xl py-1.5 text-xs font-extrabold transition ${
            shelfTab === 'curated'
              ? 'bg-[#3a75a8] text-white shadow-2xs'
              : 'opacity-75 hover:opacity-100'
          }`}
        >
          Kệ nhạc gợi ý
        </button>
        <button
          type="button"
          onClick={() => setShelfTab('my_list')}
          className={`rounded-xl py-1.5 text-xs font-extrabold transition ${
            shelfTab === 'my_list'
              ? 'bg-[#3d7c57] text-white shadow-2xs'
              : 'opacity-75 hover:opacity-100'
          }`}
        >
          Danh sách ({tracks.length})
        </button>
      </div>

      {/* TAB 1: Curated Mood Shelf */}
      {shelfTab === 'curated' && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {CURATED_MOOD_TABS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCuratedMood(m.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  curatedMood === m.id
                    ? 'bg-[#b57a29] text-white shadow-2xs'
                    : isNight
                      ? 'bg-[#382a20] text-[#efe2cf] hover:bg-[#463428]'
                      : 'bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadbc2]'
                }`}
              >
                {m.emoji} {m.label}
              </button>
            ))}
          </div>

          <div className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
            {visibleCurated.map((station) => {
              const isPlaying = activeTrack?.embedId === station.embedId;
              const isSaved = tracks.some((t) => t.embedId === station.embedId);
              return (
                <div
                  key={station.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs transition ${
                    isPlaying
                      ? isNight
                        ? 'border-[#5a946a] bg-[#2a4232] font-bold text-[#e7f7ec]'
                        : 'border-[#6da87d] bg-[#e2f2e6] font-bold text-[#1e482b]'
                      : isNight
                        ? 'border-transparent bg-[#36281f] text-[#efe2cf] hover:bg-[#443327]'
                        : 'border-[#e4d2b6] bg-[#fffaf0] text-[#382619] hover:bg-[#f4ead8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveQueueKey('curated');
                      onSelectTrack(stationToTrack(station));
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {station.source === 'youtube' ? (
                      <img
                        src={`https://i.ytimg.com/vi/${station.embedId}/default.jpg`}
                        alt={station.title}
                        loading="lazy"
                        className="h-8 w-11 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-11 shrink-0 items-center justify-center rounded-md bg-[#1db954]/20 text-[10px] font-black text-[#1db954]">
                        SP
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{station.title}</div>
                      <div className="truncate text-[10px] opacity-70">
                        {station.artistOrChannel}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveCuratedStation(station)}
                    title="Lưu vào Danh sách của tôi"
                    className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-extrabold transition ${
                      isSaved
                        ? 'bg-black/10 opacity-65'
                        : 'bg-[#3d7c57] text-white hover:bg-[#316647]'
                    }`}
                  >
                    {isSaved ? 'Đã lưu' : '+ Lưu'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: User's Personal Playlists & Favorites */}
      {shelfTab === 'my_list' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setPlaylistFilter('all');
                setRenamingFolder(null);
                setConfirmDeleteFolder(null);
              }}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                playlistFilter === 'all'
                  ? 'bg-[#3d7c57] text-white'
                  : isNight
                    ? 'bg-[#36281f] text-[#efe2cf]'
                    : 'bg-[#f4ead8] text-[#4b3525]'
              }`}
            >
              Tất cả ({tracks.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaylistFilter('fav');
                setRenamingFolder(null);
                setConfirmDeleteFolder(null);
              }}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                playlistFilter === 'fav'
                  ? 'bg-[#b95567] text-white'
                  : isNight
                    ? 'bg-[#36281f] text-[#efe2cf]'
                    : 'bg-[#f4ead8] text-[#4b3525]'
              }`}
            >
              ❤️ Yêu thích ({favCount})
            </button>
            {playlistNames.map((folder) => {
              const cnt = tracks.filter((t) => t.vibeTag === folder).length;
              return (
                <button
                  key={folder}
                  type="button"
                  onClick={() => {
                    setPlaylistFilter(folder);
                    setRenamingFolder(null);
                    setConfirmDeleteFolder(null);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    playlistFilter === folder
                      ? 'bg-[#3a75a8] text-white'
                      : isNight
                        ? 'bg-[#36281f] text-[#efe2cf]'
                        : 'bg-[#f4ead8] text-[#4b3525]'
                  }`}
                >
                  🎵 {folder} ({cnt})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCreatingFolder((v) => !v)}
              className="inline-flex items-center gap-0.5 rounded-full border border-dashed border-[#b68655] px-2 py-0.5 text-[11px] font-bold opacity-85 hover:opacity-100"
            >
              <FolderPlus className="h-3 w-3" /> Tạo list
            </button>

            {spotifyClientId && spotifyPlaylists.length === 0 && (
              <button
                type="button"
                onClick={startSpotifyOAuth}
                className="ml-auto text-[11px] font-extrabold text-[#3d7c57] underline"
              >
                Spotify
              </button>
            )}
          </div>

          {creatingFolder && (
            <form onSubmit={handleCreatePlaylistFolder} className="flex gap-1.5">
              <input
                type="text"
                autoFocus
                value={newFolderInput}
                onChange={(e) => setNewFolderInput(e.target.value)}
                placeholder="Tên playlist (vd: Nhạc ngủ, Học bài...)"
                className={`flex-1 rounded-xl border px-2.5 py-1 text-xs outline-none ${
                  isNight
                    ? 'border-[#5a4230] bg-[#36281f] text-[#f4e8d6]'
                    : 'border-[#d6c09d] bg-[#fffaf0] text-[#382619]'
                }`}
              />
              <button
                type="submit"
                className="rounded-xl bg-[#3a75a8] px-3 py-1 text-xs font-extrabold text-white"
              >
                Tạo
              </button>
            </form>
          )}

          {/* 1-Tap Play Entire Filtered List / Favorites + Rename & Delete Playlist Controls */}
          {(filteredUserTracks.length > 0 ||
            (playlistFilter !== 'all' && playlistFilter !== 'fav')) && (
            <div
              className={`space-y-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] ${
                isNight
                  ? 'border-[#4d392a] bg-[#241b14]'
                  : 'border-[#e0ccb0] bg-[#f4ead8]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-1 truncate font-bold">
                  <ListMusic className="h-3.5 w-3.5 shrink-0 text-[#b57a29]" />
                  <span className="truncate">
                    {playlistFilter === 'fav'
                      ? `Yêu thích (${filteredUserTracks.length})`
                      : playlistFilter === 'all'
                        ? `Tất cả bài (${filteredUserTracks.length})`
                        : `${playlistFilter} (${filteredUserTracks.length})`}
                  </span>
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  {filteredUserTracks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handlePlayFilteredList(false)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#3d7c57] px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-[#316647]"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" /> Phát cả list
                    </button>
                  )}
                  {filteredUserTracks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handlePlayFilteredList(true)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#3a75a8] px-2 py-1 text-[10px] font-extrabold text-white hover:bg-[#2f6390]"
                    >
                      <Shuffle className="h-2.5 w-2.5" /> Trộn
                    </button>
                  )}
                  {playlistFilter !== 'all' && playlistFilter !== 'fav' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteFolder(null);
                          if (renamingFolder === playlistFilter) {
                            setRenamingFolder(null);
                          } else {
                            setRenamingFolder(playlistFilter);
                            setRenameInput(playlistFilter);
                          }
                        }}
                        title="Đổi tên list"
                        className={`rounded-lg p-1.5 transition ${
                          isNight
                            ? 'bg-[#36281f] text-[#eadbc6] hover:bg-[#463428]'
                            : 'bg-[#e8dac2] text-[#4b3525] hover:bg-[#decbb0]'
                        }`}
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingFolder(null);
                          if (filteredUserTracks.length === 0) {
                            handleDeleteFolder(playlistFilter, false);
                          } else {
                            setConfirmDeleteFolder((prev) =>
                              prev === playlistFilter ? null : playlistFilter
                            );
                          }
                        }}
                        title="Xóa list"
                        className="rounded-lg bg-[#b8524b]/15 p-1.5 text-[#c85a53] transition hover:bg-[#b8524b] hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Inline Rename Playlist Form */}
              {renamingFolder && renamingFolder === playlistFilter && (
                <form
                  onSubmit={handleCommitRenameFolder}
                  className="flex items-center gap-1.5 pt-0.5"
                >
                  <input
                    type="text"
                    autoFocus
                    value={renameInput}
                    onChange={(e) => setRenameInput(e.target.value)}
                    placeholder="Tên mới cho list..."
                    className={`min-w-0 flex-1 rounded-lg border px-2 py-1 text-xs outline-none ${
                      isNight
                        ? 'border-[#5a4230] bg-[#36281f] text-[#f4e8d6]'
                        : 'border-[#d6c09d] bg-[#fdf9f0] text-[#382619]'
                    }`}
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-[#3d7c57] px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-[#316647]"
                  >
                    <Check className="h-3 w-3" /> Lưu
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenamingFolder(null)}
                    className="rounded-lg px-2 py-1 text-[10px] font-bold opacity-70 hover:opacity-100"
                  >
                    Hủy
                  </button>
                </form>
              )}

              {/* Inline Delete Playlist Confirmation */}
              {confirmDeleteFolder && confirmDeleteFolder === playlistFilter && (
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-current/10 pt-1.5 text-[10px]">
                  <span className="font-semibold opacity-85">
                    Xóa list này?
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDeleteFolder(playlistFilter, false)}
                      className={`rounded-lg border px-2 py-1 font-bold transition ${
                        isNight
                          ? 'border-[#5a4230] bg-[#36281f] text-[#f4e8d6] hover:bg-[#463428]'
                          : 'border-[#d6c09d] bg-[#fdf9f0] text-[#382619] hover:bg-[#efe2cc]'
                      }`}
                    >
                      Chỉ xóa list (giữ bài)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFolder(playlistFilter, true)}
                      className="rounded-lg bg-[#b8524b] px-2 py-1 font-extrabold text-white hover:bg-[#9c423c]"
                    >
                      Xóa cả {filteredUserTracks.length} bài
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFolder(null)}
                      className="rounded-lg px-1.5 py-1 font-bold opacity-70 hover:opacity-100"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {spotifyPlaylists.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {spotifyPlaylists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() =>
                    onSelectTrack({
                      id: `sp-pl-${pl.id}`,
                      source: 'spotify',
                      url: pl.url,
                      embedId: pl.id,
                      isPlaylist: true,
                      spotifyKind: 'playlist',
                      title: pl.name,
                      artistOrChannel: 'Spotify của bạn',
                      vibeTag: 'spotify',
                      isFavorite: false,
                      createdAt: new Date().toISOString(),
                    })
                  }
                  className="rounded-full bg-[#3d7c57] px-2.5 py-0.5 text-[10px] font-bold text-white"
                >
                  🎧 {pl.name}
                </button>
              ))}
            </div>
          )}

          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
            {filteredUserTracks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cfa97e] p-4 text-center text-xs opacity-80">
                {playlistFilter === 'fav'
                  ? 'Chưa có bài Yêu thích nào — bấm biểu tượng ♡ cạnh bài hát để thêm vào danh sách Yêu thích nhé!'
                  : 'Chưa có bài hát nào trong mục này — bạn có thể tìm bài hoặc dán cả link playlist YouTube lên ô trên.'}
              </div>
            ) : (
              filteredUserTracks.map((trk) => {
                const selected = activeTrack?.id === trk.id;
                const hasYoutubeThumb =
                  trk.source === 'youtube' &&
                  /^[a-zA-Z0-9_-]{11}$/.test(trk.embedId);
                return (
                  <div
                    key={trk.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-2 py-1.5 text-xs transition ${
                      selected
                        ? isNight
                          ? 'border-[#5a946a] bg-[#2a4232] font-bold text-[#e7f7ec]'
                          : 'border-[#6da87d] bg-[#e2f2e6] font-bold text-[#1e482b]'
                        : isNight
                          ? 'border-transparent bg-[#36281f] text-[#efe2cf] hover:bg-[#443327]'
                          : 'border-[#e4d2b6] bg-[#fffaf0] text-[#382619] hover:bg-[#f4ead8]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveQueueKey(playlistFilter);
                        onSelectTrack(trk);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      {hasYoutubeThumb ? (
                        <img
                          src={`https://i.ytimg.com/vi/${trk.embedId}/default.jpg`}
                          alt={trk.title}
                          loading="lazy"
                          className="h-8 w-11 shrink-0 rounded-md object-cover"
                        />
                      ) : (
                        <Music2 className="h-4 w-4 shrink-0 opacity-75" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">{trk.title}</div>
                        <div className="truncate text-[10px] opacity-65">
                          {trk.artistOrChannel}
                          {playlistFilter === 'all' &&
                          trk.vibeTag &&
                          !BUILTIN_VIBE_TAGS.has(trk.vibeTag.toLowerCase())
                            ? ` • ${trk.vibeTag}`
                            : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5">
                      {onUpdateTrack && playlistNames.length > 0 && (
                        <select
                          aria-label="Chuyển vào playlist"
                          value={
                            playlistNames.includes(trk.vibeTag)
                              ? trk.vibeTag
                              : ''
                          }
                          onChange={(e) =>
                            onUpdateTrack({
                              ...trk,
                              vibeTag: e.target.value || 'chill',
                            })
                          }
                          className={`max-w-[72px] truncate rounded border px-1 py-0.5 text-[10px] outline-none ${
                            isNight
                              ? 'border-[#5a4230] bg-[#261c15] text-[#eadbc6]'
                              : 'border-[#dfc8a8] bg-[#f7efe0] text-[#4b3525]'
                          }`}
                        >
                          <option value="">List...</option>
                          {playlistNames.map((fn) => (
                            <option key={fn} value={fn}>
                              {fn}
                            </option>
                          ))}
                        </select>
                      )}

                      {onUpdateTrack && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTrack({
                              ...trk,
                              isFavorite: !trk.isFavorite,
                            })
                          }
                          title={
                            trk.isFavorite
                              ? 'Bỏ khỏi Yêu thích'
                              : 'Thêm vào Yêu thích'
                          }
                          className="rounded p-1 hover:bg-black/10"
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              trk.isFavorite
                                ? 'fill-[#e05d72] text-[#e05d72]'
                                : 'opacity-45'
                            }`}
                          />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemoveTrack(trk.id)}
                        aria-label="Xóa bài"
                        className="rounded p-1 opacity-55 hover:bg-black/10 hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Built-in Lofi Ambient Mixer */}
      <div
        className={`mt-3 rounded-2xl border p-3 ${
          isNight
            ? 'border-[#5a4230] bg-[#241b14] text-[#f2e5d2]'
            : 'border-[#e0ccb0] bg-[#f5ecdc] text-[#382619]'
        }`}
      >
        <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5 text-[#b57a29]" strokeWidth={1.75} />
            <span>Âm thanh nền</span>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-[11px]">
          <label className="flex flex-col gap-1">
            <span className="flex items-center gap-1 font-semibold">
              <CloudRain
                className="h-3 w-3 text-[#3a75a8]"
                strokeWidth={1.75}
              />{' '}
              Mưa hạt nhỏ
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambient.rain}
              onChange={(e) =>
                setAmbient((prev) => ({
                  ...prev,
                  rain: Number(e.target.value),
                }))
              }
              className="accent-[#3a75a8]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="flex items-center gap-1 font-semibold">
              <Heart className="h-3 w-3 text-[#c45b6d]" strokeWidth={1.75} />{' '}
              Mèo thở gừ
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambient.purr}
              onChange={(e) =>
                setAmbient((prev) => ({
                  ...prev,
                  purr: Number(e.target.value),
                }))
              }
              className="accent-[#c45b6d]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="flex items-center gap-1 font-semibold">
              <Flame className="h-3 w-3 text-[#c87d32]" strokeWidth={1.75} />{' '}
              Củi tí tách
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambient.fire}
              onChange={(e) =>
                setAmbient((prev) => ({
                  ...prev,
                  fire: Number(e.target.value),
                }))
              }
              className="accent-[#c87d32]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
