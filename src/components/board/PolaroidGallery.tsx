'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Camera,
  ImagePlus,
  Lock,
  MessageSquarePlus,
  Mic,
  Palette,
  RotateCw,
  Send,
  Share2,
  Square,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ambientEngine } from '@/lib/audio';
import {
  type BoostedRecorderSession,
  readUploadedAudioFile,
  startBoostedAudioRecording,
} from '@/lib/audioRecorder';
import { compressImageToDataUrl } from '@/lib/media';
import {
  createUuid,
  getMemberHeart,
  getMemberNickname,
  isSharedDuo,
} from '@/lib/sharing';
import { sanitizeText, validateImageFile } from '@/lib/security';
import {
  AuthorBadge,
  getPolaroidFrameClass,
  POLAROID_FRAME_OPTIONS,
  PressedFlower,
  PuffyHeartSticker,
  WASHI_OPTIONS,
  WashiTape,
} from '@/components/decor/ScrapbookDecor';
import {
  BoostableAudioPlayer,
  VisibilityToggle,
} from '@/components/ui/Primitives';
import type {
  BoardSharingState,
  DayPhoto,
  FontStyle,
  ItemVisibility,
  PolaroidFrameColor,
  ThemeMode,
  WashiStyle,
} from '@/types/catyboard';

const LiveCameraModal = dynamic(
  () =>
    import('@/components/board/LiveCameraModal').then(
      (mod) => mod.LiveCameraModal
    ),
  { ssr: false }
);

const QUICK_REACTIONS = ['❤️', '🐾', '🥰', '😂', '🌸'];

function PolaroidCaptionInput({
  value,
  frameColor,
  fontStyle,
  onCommit,
}: {
  value: string;
  frameColor?: PolaroidFrameColor;
  fontStyle?: FontStyle;
  onCommit: (nextCaption: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const focusedRef = useRef(false);
  const latestDraftRef = useRef(value);
  const committedRef = useRef(value);
  const lastLocalCommitAtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCommitRef = useRef(onCommit);

  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  useEffect(() => {
    if (focusedRef.current) return;
    // Ignore stale echo props arriving right after a local commit
    const withinGrace = Date.now() - lastLocalCommitAtRef.current < 2500;
    if (withinGrace && value !== committedRef.current) {
      return;
    }
    setDraft(value);
    latestDraftRef.current = value;
    committedRef.current = value;
  }, [value]);

  const flushNow = (nextVal: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (nextVal !== committedRef.current) {
      committedRef.current = nextVal;
      lastLocalCommitAtRef.current = Date.now();
      onCommitRef.current(nextVal);
    }
  };

  useEffect(() => {
    const handleVisibilityOrHide = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        flushNow(latestDraftRef.current);
      }
    };
    const handlePageHide = () => {
      flushNow(latestDraftRef.current);
    };

    document.addEventListener('visibilitychange', handleVisibilityOrHide);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrHide);
      window.removeEventListener('pagehide', handlePageHide);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (latestDraftRef.current !== committedRef.current) {
        onCommitRef.current(latestDraftRef.current);
      }
    };
  }, []);

  return (
    <input
      type="text"
      value={draft}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onChange={(e) => {
        const nextVal = e.target.value;
        setDraft(nextVal);
        latestDraftRef.current = nextVal;
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          if (nextVal !== committedRef.current) {
            committedRef.current = nextVal;
            lastLocalCommitAtRef.current = Date.now();
            onCommitRef.current(nextVal);
          }
        }, 400);
      }}
      onBlur={() => {
        focusedRef.current = false;
        flushNow(latestDraftRef.current);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      className={`mt-2.5 w-full bg-transparent text-center text-sm font-semibold outline-none focus:underline ${
        frameColor === 'film-black' ? 'text-[#f4ebd9]' : 'text-[#2C2520]'
      } ${fontStyle === 'handwriting' ? 'font-handwriting-soft text-base' : ''}`}
    />
  );
}

function PolaroidBackNoteInput({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (nextNote: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const focusedRef = useRef(false);
  const latestDraftRef = useRef(value);
  const committedRef = useRef(value);
  const lastLocalCommitAtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCommitRef = useRef(onCommit);

  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  useEffect(() => {
    if (focusedRef.current) return;
    const withinGrace = Date.now() - lastLocalCommitAtRef.current < 2500;
    if (withinGrace && value !== committedRef.current) return;
    setDraft(value);
    latestDraftRef.current = value;
    committedRef.current = value;
  }, [value]);

  const flushNow = (nextVal: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (nextVal !== committedRef.current) {
      committedRef.current = nextVal;
      lastLocalCommitAtRef.current = Date.now();
      onCommitRef.current(nextVal);
    }
  };

  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') {
        flushNow(latestDraftRef.current);
      }
    };
    const onHide = () => flushNow(latestDraftRef.current);
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', onHide);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (latestDraftRef.current !== committedRef.current) {
        onCommitRef.current(latestDraftRef.current);
      }
    };
  }, []);

  return (
    <textarea
      rows={4}
      value={draft}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onChange={(e) => {
        const nextVal = e.target.value;
        setDraft(nextVal);
        latestDraftRef.current = nextVal;
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          if (nextVal !== committedRef.current) {
            committedRef.current = nextVal;
            lastLocalCommitAtRef.current = Date.now();
            onCommitRef.current(nextVal);
          }
        }, 420);
      }}
      onBlur={() => {
        focusedRef.current = false;
        flushNow(latestDraftRef.current);
      }}
      placeholder="Ghi chú bí mật mặt sau tấm ảnh..."
      className="font-handwriting-soft mt-2.5 w-full resize-none rounded-xl border border-[#E4D7C3] bg-[#FFFCF7] p-2.5 text-sm leading-relaxed text-[#2C2520] outline-none placeholder:text-[#9C8873]"
    />
  );
}

interface PolaroidGalleryProps {
  entryDate: string;
  photos: DayPhoto[];
  sharing: BoardSharingState;
  fontStyle?: FontStyle;
  theme: ThemeMode;
  onAddPhoto: (photo: DayPhoto) => void;
  onUpdatePhoto: (id: string, patch: Partial<DayPhoto>) => void;
  onDeletePhoto: (id: string) => void;
}

export function PolaroidGallery({
  entryDate,
  photos,
  sharing,
  fontStyle = 'rounded',
  theme,
  onAddPhoto,
  onUpdatePhoto,
  onDeletePhoto,
}: PolaroidGalleryProps) {
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);
  const [captionDraft, setCaptionDraft] = useState('');
  const [uploadVisibility, setUploadVisibility] =
    useState<ItemVisibility>('shared');
  const [selectedWashi, setSelectedWashi] =
    useState<WashiStyle>('mint-gingham');
  const [selectedFrame, setSelectedFrame] =
    useState<PolaroidFrameColor>('classic-white');
  const [uploading, setUploading] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<DayPhoto | null>(null);
  const [openCommentPhotoId, setOpenCommentPhotoId] = useState<string | null>(
    null
  );
  const [commentDraft, setCommentDraft] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [recordingPhotoId, setRecordingPhotoId] = useState<string | null>(null);
  const [recElapsed, setRecElapsed] = useState(0);
  const [audioUploadingPhotoId, setAudioUploadingPhotoId] = useState<
    string | null
  >(null);
  const [backAudioError, setBackAudioError] = useState<Record<string, string>>(
    {}
  );

  const recSessionRef = useRef<BoostedRecorderSession | null>(null);

  const isNight = theme === 'cozy-night';
  const isDuo = isSharedDuo(sharing);

  useEffect(() => {
    return () => {
      recSessionRef.current?.cancel();
      recSessionRef.current = null;
    };
  }, []);

  const toggleReaction = (photo: DayPhoto, emoji: string) => {
    const current = photo.reactions ?? [];
    const exists = current.includes(emoji);
    const next = exists
      ? current.filter((r) => r !== emoji)
      : [...current, emoji];
    onUpdatePhoto(photo.id, { reactions: next });
  };

  const addComment = (photo: DayPhoto) => {
    const text = sanitizeText(commentDraft, 240);
    if (!text) return;
    const nextComments = [
      ...(photo.comments ?? []),
      {
        id: createUuid(),
        text,
        authorRole: sharing.activeRole,
        createdAt: new Date().toISOString(),
      },
    ];
    onUpdatePhoto(photo.id, { comments: nextComments });
    setCommentDraft('');
  };

  const getBacksideMeta = (photo: DayPhoto) => {
    const raw = photo.comments ?? [];
    const backNote =
      raw.find((c) => c.id === '__polaroid_back_note__')?.text ?? '';
    const backVoice =
      raw.find((c) => c.id === '__polaroid_back_voice__')?.text ?? '';
    const visibleComments = raw.filter(
      (c) => !c.id.startsWith('__polaroid_back_')
    );
    return { backNote, backVoice, visibleComments };
  };

  const upsertBacksideField = (
    photo: DayPhoto,
    specialId: '__polaroid_back_note__' | '__polaroid_back_voice__',
    value: string
  ) => {
    const others = (photo.comments ?? []).filter((c) => c.id !== specialId);
    const next = value
      ? [
          ...others,
          {
            id: specialId,
            text:
              specialId === '__polaroid_back_note__'
                ? sanitizeText(value, 380)
                : value,
            authorRole: sharing.activeRole,
            createdAt: new Date().toISOString(),
          },
        ]
      : others;
    onUpdatePhoto(photo.id, { comments: next });
  };

  const startBackVoiceRecord = async (photo: DayPhoto) => {
    setBackAudioError((prev) => ({ ...prev, [photo.id]: '' }));
    setRecElapsed(0);
    const session = await startBoostedAudioRecording({
      maxDurationSec: 25,
      onTick: (sec) => setRecElapsed(sec),
      onComplete: ({ dataUrl }) => {
        setRecordingPhotoId(null);
        setRecElapsed(0);
        recSessionRef.current = null;
        upsertBacksideField(photo, '__polaroid_back_voice__', dataUrl);
      },
      onError: (msg) => {
        setRecordingPhotoId(null);
        setBackAudioError((prev) => ({ ...prev, [photo.id]: msg }));
      },
    });
    if (session) {
      recSessionRef.current = session;
      setRecordingPhotoId(photo.id);
    }
  };

  const stopBackVoiceRecord = () => {
    recSessionRef.current?.stop();
    recSessionRef.current = null;
    setRecordingPhotoId(null);
  };

  const handleBackAudioFileUpload = async (
    photo: DayPhoto,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBackAudioError((prev) => ({ ...prev, [photo.id]: '' }));
    setAudioUploadingPhotoId(photo.id);
    try {
      const result = await readUploadedAudioFile(file);
      if (!result.ok) {
        setBackAudioError((prev) => ({ ...prev, [photo.id]: result.reason }));
        return;
      }
      upsertBacksideField(photo, '__polaroid_back_voice__', result.dataUrl);
    } finally {
      setAudioUploadingPhotoId(null);
    }
  };

  const pushPhotoData = (
    dataUrl: string,
    caption: string,
    washi: WashiStyle,
    frameColor: PolaroidFrameColor = selectedFrame
  ) => {
    const randomTilt = Number(((Math.random() - 0.5) * 4.5).toFixed(1));
    const newPhoto: DayPhoto = {
      id: createUuid(),
      entryDate,
      dataUrl,
      syncState: 'pending',
      frameColor,
      caption: sanitizeText(caption, 160) || 'Khoảnh khắc hôm nay ♡',
      washiStyle: washi,
      rotationDeg: randomTilt,
      isCover: photos.length === 0,
      visibility: isDuo ? uploadVisibility : 'shared',
      authorRole: sharing.activeRole,
      createdAt: new Date().toISOString(),
    };
    onAddPhoto(newPhoto);
  };

  const shareSinglePhoto = async (photo: DayPhoto) => {
    try {
      const resp = await fetch(photo.dataUrl);
      const blob = await resp.blob();
      const ext = blob.type.includes('png') ? 'png' : 'jpg';
      const file = new File([blob], `polaroid-${photo.entryDate}.${ext}`, {
        type: blob.type || 'image/jpeg',
      });
      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: photo.caption || 'Ảnh Polaroid kỷ niệm',
          text: photo.caption,
          files: [file],
        });
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `polaroid-${photo.entryDate}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // User cancelled share sheet or offline
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const pickedFiles = Array.from(files);
    setUploadError('');
    setUploading(true);
    try {
      for (const file of pickedFiles) {
        const check = validateImageFile(file);
        if (!check.ok) {
          setUploadError(check.reason);
          continue;
        }
        try {
          const compressed = await compressImageToDataUrl(file);
          pushPhotoData(compressed, captionDraft, selectedWashi);
        } catch (err) {
          setUploadError(
            err instanceof Error
              ? err.message
              : 'Không thể xử lý ảnh này. Hãy thử chọn ảnh JPG hoặc PNG nhé!'
          );
        }
      }
      setCaptionDraft('');
    } finally {
      setUploading(false);
      if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = '';
      if (albumInputRef.current) albumInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Capture & Upload Bar */}
      <div
        className={`stationery-card rounded-2xl border p-4 ${
          isNight
            ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
            : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold">Ảnh Polaroid trong ngày</h3>
            <VisibilityToggle
              value={uploadVisibility}
              onChange={setUploadVisibility}
              isDuo={isDuo}
              theme={theme}
              compact
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={nativeCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => void handleFiles(e.target.files)}
              className="sr-only"
            />

            <button
              type="button"
              disabled={uploading}
              onClick={() => setCameraModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B86B4B] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#A35C3E] disabled:opacity-60"
            >
              <Camera className="h-4 w-4" strokeWidth={1.75} />
              Chụp ảnh
            </button>

            <label
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#487A58] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#3B6649] ${
                uploading ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              <ImagePlus className="h-4 w-4" strokeWidth={1.75} />
              <span>{uploading ? 'Đang tải...' : 'Tải ảnh lên'}</span>
              <input
                ref={albumInputRef}
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={(e) => void handleFiles(e.target.files)}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* Caption & Frame/Washi tape selector before snapping */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={captionDraft}
            onChange={(e) => setCaptionDraft(e.target.value)}
            placeholder="Viết chú thích cho ảnh..."
            className={`flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none transition ${
              isNight
                ? 'border-[#5a4230] bg-[#221913] text-[#f4e8d6] placeholder:text-[#a8927c] focus:border-[#B86B4B]'
                : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619] placeholder:text-[#8f755e] focus:border-[#B86B4B]'
            }`}
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {POLAROID_FRAME_OPTIONS.map((fr) => (
              <button
                key={fr.id}
                type="button"
                onClick={() => setSelectedFrame(fr.id)}
                title={`Khung: ${fr.label}`}
                style={{ backgroundColor: fr.swatchHex }}
                className={`h-5 w-5 rounded-full border transition ${
                  selectedFrame === fr.id
                    ? 'scale-110 border-[#2C2520] ring-2 ring-[#B86B4B]'
                    : 'border-[#C8B9A6] opacity-85 hover:opacity-100'
                }`}
              />
            ))}
            <span className="mx-0.5 opacity-25">|</span>
            {WASHI_OPTIONS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWashi(w.id)}
                title={w.label}
                className={`h-5 w-9 rounded-md border transition ${w.className} ${
                  selectedWashi === w.id
                    ? 'scale-105 border-[#2C2520] ring-2 ring-[#B86B4B]'
                    : 'border-white/75 opacity-80 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        {uploadError && (
          <p className="mt-2 text-xs font-medium text-[#C54C46]">
            {uploadError}
          </p>
        )}
      </div>

      {/* Polaroid Pinboard Area */}
      {photos.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center ${
            isNight
              ? 'border-[#5a4230] bg-[#2c2119]/75 text-[#d9c7b2]'
              : 'border-[#cdb08a] bg-[#fbf5e9]/85 text-[#5b432f]'
          }`}
        >
          <PressedFlower className="mb-2 opacity-80" />
          <p className="text-sm font-semibold">Chưa có ảnh nào trong ngày</p>
          <p className="mt-0.5 text-xs opacity-70">
            Chụp hoặc tải một tấm ảnh lên để ghim vào trang sổ hôm nay
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2">
          {photos.map((photo, idx) => {
            const { backNote, backVoice, visibleComments } =
              getBacksideMeta(photo);
            const isFlipped = Boolean(flippedIds[photo.id]);
            const hasBackSecret = Boolean(backNote || backVoice);
            const audioErr = backAudioError[photo.id];

            return (
              <div
                key={photo.id}
                className="group relative flex justify-center"
                style={{
                  transform: `rotate(${photo.rotationDeg}deg)`,
                }}
              >
                <WashiTape
                  style={photo.washiStyle}
                  className="-top-2.5 absolute left-1/2 z-10 -translate-x-1/2 -rotate-2"
                />

                <PuffyHeartSticker
                  color={
                    photo.authorRole
                      ? getMemberHeart(sharing, photo.authorRole)
                      : idx % 2 === 0
                        ? 'sky'
                        : 'sage'
                  }
                  size={20}
                  className="-right-2 top-3 absolute z-10"
                />

                {isFlipped ? (
                  /* --- VINTAGE 3D FLIPPED POLAROID BACKSIDE --- */
                  <div className="polaroid-card paper-cream-torn flex w-full max-w-[320px] flex-col justify-between rounded-md border border-[#E2D6C3] p-3.5 text-[#2C2520] shadow-md">
                    <div>
                      <div className="flex items-center justify-between border-b border-dashed border-[#D3C3AB] pb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[#7A6855]">
                        <span>INSTAX FILM • {photo.entryDate}</span>
                        <button
                          type="button"
                          onClick={() => {
                            ambientEngine.playPaperUnfurl();
                            setFlippedIds((prev) => ({
                              ...prev,
                              [photo.id]: false,
                            }));
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#B86B4B] px-2.5 py-0.5 font-sans text-[10px] font-semibold text-white"
                        >
                          <RotateCw className="h-3 w-3" /> Mặt trước
                        </button>
                      </div>

                      <PolaroidBackNoteInput
                        value={backNote}
                        onCommit={(nextVal) =>
                          upsertBacksideField(
                            photo,
                            '__polaroid_back_note__',
                            nextVal
                          )
                        }
                      />
                    </div>

                    {/* Talking Polaroid Audio Strip (Mic + File Upload!) */}
                    <div className="mt-3 rounded-xl border border-[#E4D7C3] bg-[#F7F1E7] p-2.5 text-xs">
                      <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[#4F4337]">
                        <span>Âm thanh đính kèm mặt sau</span>
                        {backVoice && (
                          <button
                            type="button"
                            onClick={() =>
                              upsertBacksideField(
                                photo,
                                '__polaroid_back_voice__',
                                ''
                              )
                            }
                            className="text-[10px] font-semibold text-[#B8524B] hover:underline"
                          >
                            Xóa âm thanh
                          </button>
                        )}
                      </div>

                      {backVoice ? (
                        <BoostableAudioPlayer
                          src={backVoice}
                          theme="sunlit"
                          compact
                        />
                      ) : recordingPhotoId === photo.id ? (
                        <button
                          type="button"
                          onClick={stopBackVoiceRecord}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B8524B] py-1.5 text-xs font-semibold text-white animate-pulse"
                        >
                          <Square className="h-3 w-3 fill-current" /> Dừng thu (
                          {recElapsed}s/25s)
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={audioUploadingPhotoId === photo.id}
                            onClick={() => void startBackVoiceRecord(photo)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#487A58] py-1.5 text-xs font-semibold text-white transition hover:bg-[#3B6649] disabled:opacity-50"
                          >
                            <Mic className="h-3.5 w-3.5" strokeWidth={1.75} />{' '}
                            Thu âm
                          </button>
                          <label
                            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#D8CBB8] bg-white py-1.5 text-xs font-semibold text-[#4A3E34] transition hover:bg-[#F3ECE1] ${
                              audioUploadingPhotoId === photo.id
                                ? 'pointer-events-none opacity-50'
                                : ''
                            }`}
                          >
                            <Upload
                              className="h-3.5 w-3.5"
                              strokeWidth={1.75}
                            />
                            <span>
                              {audioUploadingPhotoId === photo.id
                                ? 'Đang tải...'
                                : 'Tải tệp'}
                            </span>
                            <input
                              type="file"
                              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.webm"
                              onChange={(e) =>
                                void handleBackAudioFileUpload(photo, e)
                              }
                              className="hidden"
                            />
                          </label>
                        </div>
                      )}

                      {audioErr && (
                        <p className="mt-1.5 text-[10px] font-medium text-[#B8524B]">
                          {audioErr}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  /* --- POLAROID FRONT SIDE --- */
                  <div
                    className={`polaroid-card w-full max-w-[320px] rounded-md p-3 pb-4 transition-transform duration-200 group-hover:scale-[1.01] ${getPolaroidFrameClass(
                      photo.frameColor
                    )}`}
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto(photo)}
                      className="relative block w-full overflow-hidden rounded-[3px] bg-[#EFE8DC]"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={photo.caption}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="absolute bottom-2 left-2 flex items-center gap-1">
                        <AuthorBadge sharing={sharing} role={photo.authorRole} />
                        {photo.visibility === 'solo' && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-2xs">
                            <Lock className="h-2.5 w-2.5" /> Riêng tư
                          </span>
                        )}
                      </div>
                      {photo.syncState === 'pending' && (
                        <span className="absolute right-2 bottom-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-2xs">
                          Đang lưu...
                        </span>
                      )}
                    </button>

                    <PolaroidCaptionInput
                      value={photo.caption}
                      frameColor={photo.frameColor}
                      fontStyle={fontStyle}
                      onCommit={(nextCaption) =>
                        onUpdatePhoto(photo.id, { caption: nextCaption })
                      }
                    />

                    {/* Emoji Reaction Bar + Flip Backside + Sticky Comment Trigger */}
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-black/8 pt-2">
                      <div className="flex items-center gap-0.5">
                        {QUICK_REACTIONS.map((emoji) => {
                          const active = (photo.reactions ?? []).includes(emoji);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => toggleReaction(photo, emoji)}
                              className={`rounded-full px-1.5 py-0.5 text-xs transition ${
                                active
                                  ? 'scale-110 bg-[#F5E4CA] ring-1 ring-[#B86B4B]'
                                  : 'opacity-60 hover:bg-black/5 hover:opacity-100'
                              }`}
                            >
                              {emoji}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            ambientEngine.playPaperUnfurl();
                            setFlippedIds((prev) => ({
                              ...prev,
                              [photo.id]: true,
                            }));
                          }}
                          title="Lật mặt sau ảnh Polaroid (ghi chú & âm thanh)"
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                            hasBackSecret
                              ? 'bg-[#B86B4B] text-white'
                              : 'bg-[#F2ECE1] text-[#3F342A] hover:bg-[#E7DECFE]'
                          }`}
                        >
                          <RotateCw className="h-3 w-3" />
                          {backVoice ? '🎙️ Mặt sau' : 'Mặt sau'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenCommentPhotoId((curr) =>
                              curr === photo.id ? null : photo.id
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#F2ECE1] px-2 py-0.5 text-[10px] font-semibold text-[#3F342A] hover:bg-[#E8DFD2]"
                        >
                          <MessageSquarePlus className="h-3 w-3" />
                          {visibleComments.length > 0
                            ? `${visibleComments.length}`
                            : 'Nhắn'}
                        </button>
                      </div>
                    </div>

                    {/* Inline Sticky Comments */}
                    {(visibleComments.length > 0 ||
                      openCommentPhotoId === photo.id) && (
                      <div className="mt-2 space-y-1.5 rounded-xl bg-[#F6F0E6] p-2 text-[11px] text-[#2C2520]">
                        {visibleComments.map((c) => (
                          <div key={c.id} className="leading-snug">
                            <span className="font-bold text-[#B86B4B]">
                              {getMemberNickname(
                                sharing,
                                c.authorRole || 'owner'
                              )}
                              :{' '}
                            </span>
                            <span>{c.text}</span>
                          </div>
                        ))}
                        {openCommentPhotoId === photo.id && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              addComment(photo);
                            }}
                            className="flex gap-1 pt-1"
                          >
                            <input
                              type="text"
                              value={commentDraft}
                              onChange={(e) => setCommentDraft(e.target.value)}
                              placeholder="Viết lời nhắn dưới tấm ảnh..."
                              className="flex-1 rounded-lg border border-[#DED2C0] bg-white px-2 py-1 text-[11px] text-[#2C2520] outline-none"
                            />
                            <button
                              type="submit"
                              aria-label="Gửi lời nhắn"
                              className="rounded-lg bg-[#B86B4B] px-2 py-1 text-white hover:bg-[#A35C3E]"
                            >
                              <Send className="h-3 w-3" />
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#5E5246]">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const order = WASHI_OPTIONS.map((w) => w.id);
                            const next =
                              order[
                                (order.indexOf(photo.washiStyle) + 1) %
                                  order.length
                              ];
                            onUpdatePhoto(photo.id, { washiStyle: next });
                          }}
                          className="rounded-full bg-[#F2ECE1] px-2 py-0.5 font-medium text-[#3F342A] hover:bg-[#E8DFD2]"
                        >
                          Băng keo
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const order = POLAROID_FRAME_OPTIONS.map(
                              (f) => f.id
                            );
                            const curr = photo.frameColor || 'classic-white';
                            const next =
                              order[(order.indexOf(curr) + 1) % order.length];
                            onUpdatePhoto(photo.id, { frameColor: next });
                          }}
                          title="Đổi màu khung Polaroid"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F2ECE1] px-2 py-0.5 font-medium text-[#3F342A] hover:bg-[#E8DFD2]"
                        >
                          <Palette className="h-3 w-3" /> Khung
                        </button>
                        {isDuo && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePhoto(photo.id, {
                                visibility:
                                  photo.visibility === 'solo'
                                    ? 'shared'
                                    : 'solo',
                              })
                            }
                            title="Chuyển đổi hiển thị Chung / Chỉ mình tôi"
                            className="rounded-full bg-[#F2ECE1] px-2 py-0.5 font-medium text-[#3F342A] hover:bg-[#E8DFD2]"
                          >
                            {photo.visibility === 'solo' ? 'Riêng' : 'Chung'}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePhoto(photo.id, { isCover: !photo.isCover })
                          }
                          title="Đặt làm ảnh bìa trên Lịch"
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            photo.isCover
                              ? 'bg-[#B86B4B] text-white'
                              : 'bg-[#F2ECE1] text-[#3F342A] hover:bg-[#E8DFD2]'
                          }`}
                        >
                          <Star className="h-3 w-3" />
                          {photo.isCover ? 'Bìa lịch' : 'Đặt bìa'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePhoto(photo.id)}
                          aria-label="Xóa ảnh"
                          className="rounded-full p-1 text-[#B8524B] hover:bg-[#FBE8E6]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Real Device Live Camera Modal */}
      {cameraModalOpen && (
        <LiveCameraModal
          isOpen={cameraModalOpen}
          entryDate={entryDate}
          initialCaption={captionDraft}
          initialWashi={selectedWashi}
          initialFrameColor={selectedFrame}
          onClose={() => setCameraModalOpen(false)}
          onConfirmPhoto={(dataUrl, caption, washi, frameColor) => {
            pushPhotoData(dataUrl, caption, washi, frameColor);
            setCaptionDraft('');
          }}
          onFallbackNativeCamera={() => nativeCameraInputRef.current?.click()}
        />
      )}

      {/* Lightbox preview */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className={`polaroid-card relative max-w-lg rounded-md p-4 ${getPolaroidFrameClass(
              previewPhoto.frameColor
            )}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute -right-3 -top-3 rounded-full bg-[#FCF9F4] p-1.5 text-[#2C2520] shadow-md"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={previewPhoto.dataUrl}
              alt={previewPhoto.caption}
              className="max-h-[68vh] w-full rounded-xs object-contain"
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <p
                className={`text-sm font-semibold ${
                  previewPhoto.frameColor === 'film-black'
                    ? 'text-[#f4ebd9]'
                    : 'text-[#2C2520]'
                }`}
              >
                {previewPhoto.caption}
              </p>
              <button
                type="button"
                onClick={() => void shareSinglePhoto(previewPhoto)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#B86B4B] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#A35C3E]"
              >
                <Share2 className="h-3.5 w-3.5" /> Chia sẻ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
