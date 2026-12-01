'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Disc, Lock, Mic, Square, Trash2, Upload } from 'lucide-react';
import {
  type BoostedRecorderSession,
  readUploadedAudioFile,
  startBoostedAudioRecording,
} from '@/lib/audioRecorder';
import { createUuid, isSharedDuo } from '@/lib/sharing';
import { AuthorBadge } from '@/components/decor/ScrapbookDecor';
import {
  BoostableAudioPlayer,
  VisibilityToggle,
} from '@/components/ui/Primitives';
import type {
  BoardSharingState,
  ItemVisibility,
  ThemeMode,
  VoiceMemo,
} from '@/types/catyboard';

interface VoiceMemoCardProps {
  entryDate: string;
  memos: VoiceMemo[];
  sharing: BoardSharingState;
  theme: ThemeMode;
  onAddMemo: (memo: VoiceMemo) => void;
  onDeleteMemo: (id: string) => void;
}

const MAX_DURATION_SEC = 60;

export function VoiceMemoCard({
  entryDate,
  memos,
  sharing,
  theme,
  onAddMemo,
  onDeleteMemo,
}: VoiceMemoCardProps) {
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<ItemVisibility>('shared');
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const sessionRef = useRef<BoostedRecorderSession | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const titleRef = useRef(title);
  const visibilityRef = useRef(visibility);

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  useEffect(() => {
    visibilityRef.current = visibility;
  }, [visibility]);

  useEffect(() => {
    return () => {
      sessionRef.current?.cancel();
      sessionRef.current = null;
    };
  }, []);

  const isNight = theme === 'cozy-night';
  const isDuo = isSharedDuo(sharing);

  const stopRecording = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setRecording(false);
  };

  const startRecording = async () => {
    setErrorMsg('');
    setElapsed(0);
    const session = await startBoostedAudioRecording({
      maxDurationSec: MAX_DURATION_SEC,
      onTick: (sec) => setElapsed(sec),
      onComplete: ({ dataUrl, durationSec }) => {
        setRecording(false);
        setElapsed(0);
        sessionRef.current = null;
        onAddMemo({
          id: createUuid(),
          entryDate,
          title: titleRef.current.trim() || 'Ghi âm giọng nói',
          dataUrl,
          durationSec,
          visibility: isDuo ? visibilityRef.current : 'shared',
          authorRole: sharing.activeRole,
          createdAt: new Date().toISOString(),
        });
        setTitle('');
      },
      onError: (msg) => {
        setRecording(false);
        setErrorMsg(msg);
      },
    });
    if (session) {
      sessionRef.current = session;
      setRecording(true);
    }
  };

  const handleUploadAudioFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setUploading(true);
    try {
      const result = await readUploadedAudioFile(file);
      if (!result.ok) {
        setErrorMsg(result.reason);
        return;
      }
      onAddMemo({
        id: createUuid(),
        entryDate,
        title: title.trim() || result.suggestedTitle,
        dataUrl: result.dataUrl,
        durationSec: result.durationSec,
        visibility: isDuo ? visibility : 'shared',
        authorRole: sharing.activeRole,
        createdAt: new Date().toISOString(),
      });
      setTitle('');
    } finally {
      setUploading(false);
    }
  };

  const formatDurationLabel = (sec: number) => {
    if (sec < 60) return `${sec}s`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}p${s > 0 ? `${String(s).padStart(2, '0')}s` : ''}`;
  };

  return (
    <div
      className={`stationery-card rounded-2xl border p-4 ${
        isNight
          ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
          : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#B86B4B]/15 text-[#B86B4B]">
            <Mic className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-xs font-bold">Ghi âm & Tệp âm thanh</h3>
            <p className="text-[10px] opacity-65">
              Thu trực tiếp (đã tăng âm rõ nét) hoặc tải tệp MP3/M4A/WAV lên tới
              10MB
            </p>
          </div>
        </div>
        <VisibilityToggle
          value={visibility}
          onChange={setVisibility}
          isDuo={isDuo}
          theme={theme}
          compact
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tên cuộn băng hoặc bài nhắn gửi..."
          className={`flex-1 rounded-xl border px-3 py-2 text-xs outline-none transition ${
            isNight
              ? 'border-[#5a4230] bg-[#221913] text-[#f4e8d6] placeholder:text-[#a8927c] focus:border-[#B86B4B]'
              : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619] placeholder:text-[#8f755e] focus:border-[#B86B4B]'
          }`}
        />

        <div className="flex shrink-0 items-center gap-1.5">
          {recording ? (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#B8524B] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs animate-pulse sm:flex-none"
            >
              <Square className="h-3.5 w-3.5 fill-white" />
              Dừng ({elapsed}s/{MAX_DURATION_SEC}s)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void startRecording()}
              disabled={uploading}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#B86B4B] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#A35C3E] disabled:opacity-50 sm:flex-none"
            >
              <Mic className="h-3.5 w-3.5" strokeWidth={1.75} /> Thu âm
            </button>
          )}

          <button
            type="button"
            disabled={recording || uploading}
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
              isNight
                ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
                : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
            }`}
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{uploading ? 'Đang tải...' : 'Tải tệp'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.webm"
            onChange={handleUploadAudioFile}
            className="hidden"
          />
        </div>
      </div>

      {errorMsg && (
        <p className="mt-2 text-[11px] font-medium text-[#C54C46]">
          {errorMsg}
        </p>
      )}

      {memos.length > 0 && (
        <div className="mt-3 space-y-2">
          {memos.map((memo) => (
            <div
              key={memo.id}
              className={`rounded-xl border p-2.5 ${
                isNight
                  ? 'border-[#5a4230] bg-[#36281f]'
                  : 'border-[#dfc8a8] bg-[#f4ead8]'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                  <Disc
                    className="h-3.5 w-3.5 text-[#B86B4B]"
                    strokeWidth={1.75}
                  />
                  <span>{memo.title}</span>
                  <span className="text-[10px] opacity-65">
                    ({formatDurationLabel(memo.durationSec)})
                  </span>
                  {memo.visibility === 'solo' && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B86B4B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#B86B4B]">
                      <Lock className="h-2.5 w-2.5" /> Riêng tư
                    </span>
                  )}
                  <AuthorBadge sharing={sharing} role={memo.authorRole} />
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteMemo(memo.id)}
                  aria-label="Xóa băng thu âm"
                  className="rounded-lg p-1 text-[#B8524B] opacity-65 hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
              <BoostableAudioPlayer src={memo.dataUrl} theme={theme} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
