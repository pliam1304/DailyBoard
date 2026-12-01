'use client';

import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  CheckSquare,
  Mic,
  NotebookPen,
  Pin,
  Wallet,
} from 'lucide-react';
import { MOOD_META } from '@/components/decor/ScrapbookDecor';
import { sanitizeText } from '@/lib/security';
import type { CatMood, DayEntry, ThemeMode } from '@/types/catyboard';

export type QuickComposerKind = 'photo' | 'note' | 'reminder' | 'voice';

interface QuickCheckinCardProps {
  dayEntry: DayEntry;
  theme: ThemeMode;
  activeComposers: Record<QuickComposerKind, boolean>;
  onCheckInMood: (mood: CatMood) => void;
  onSaveFridgeNote: (quote: string) => void;
  onToggleComposer: (kind: QuickComposerKind) => void;
  onOpenFinanceTab: () => void;
}

export function QuickCheckinCard({
  dayEntry,
  theme,
  activeComposers,
  onCheckInMood,
  onSaveFridgeNote,
  onToggleComposer,
  onOpenFinanceTab,
}: QuickCheckinCardProps) {
  const [greeting, setGreeting] = useState('Hôm nay của bạn thế nào?');
  const [fridgeDraft, setFridgeDraft] = useState(dayEntry.dailyQuote || '');
  const [editingFridge, setEditingFridge] = useState(false);

  const isNight = theme === 'cozy-night';

  useEffect(() => {
    setFridgeDraft(dayEntry.dailyQuote || '');
  }, [dayEntry.entryDate, dayEntry.dailyQuote]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const h = new Date().getHours();
    if (h >= 5 && h < 12) setGreeting('Buổi sáng của bạn thế nào?');
    else if (h >= 12 && h < 18) setGreeting('Buổi chiều của bạn thế nào?');
    else setGreeting('Hôm nay của bạn thế nào?');
  }, []);

  const submitFridge = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveFridgeNote(sanitizeText(fridgeDraft, 160));
    setEditingFridge(false);
  };

  return (
    <div
      className={`stationery-card rounded-2xl border p-4 transition-colors ${
        isNight
          ? 'border-[#302A24] bg-[#1D1916] text-[#F2ECE4]'
          : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#2C2520]'
      }`}
    >
      {/* Top Row: Greeting + Check-in Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold">{greeting}</h3>
        {dayEntry.checkedIn && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#487A58]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#487A58]">
            <Check className="h-3 w-3" strokeWidth={2} /> Đã check-in
          </span>
        )}
      </div>

      {/* 1-Tap Mood Check-in Row */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {(Object.keys(MOOD_META) as CatMood[]).map((m) => {
          const selected = dayEntry.mood === m && dayEntry.checkedIn;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onCheckInMood(m)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                selected
                  ? 'border-[#B86B4B] bg-[#B86B4B] text-white shadow-2xs'
                  : isNight
                    ? 'border-[#342D27] bg-[#25201B] text-[#D8CEC2] hover:bg-[#2E2822]'
                    : 'border-[#E6DDD0] bg-white text-[#4B4036] hover:bg-[#F3ECE1]'
              }`}
            >
              {MOOD_META[m].emoji} {MOOD_META[m].label}
            </button>
          );
        })}
      </div>

      {/* Pinned 1-Line Sticky Highlight */}
      <div className="mt-3">
        {dayEntry.dailyQuote && !editingFridge ? (
          <div
            onClick={() => setEditingFridge(true)}
            title="Chạm để sửa dòng ghim đầu ngày"
            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2 text-xs font-medium transition ${
              isNight
                ? 'border-[#4A3E33] bg-[#25201B] text-[#F2DFCE]'
                : 'border-[#D9C8B2] bg-[#FAF5EC] text-[#4A3B2C]'
            }`}
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Pin
                className="h-3.5 w-3.5 shrink-0 text-[#B86B4B]"
                strokeWidth={1.75}
              />
              <span className="truncate">“{dayEntry.dailyQuote}”</span>
            </span>
            <span className="shrink-0 text-[10px] opacity-60">Sửa</span>
          </div>
        ) : (
          <form onSubmit={submitFridge} className="flex gap-1.5">
            <input
              type="text"
              value={fridgeDraft}
              onChange={(e) => setFridgeDraft(e.target.value)}
              placeholder="Ghim một câu ngắn cho ngày hôm nay..."
              className={`flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none transition ${
                isNight
                  ? 'border-[#383028] bg-[#25201B] text-[#F2ECE4] placeholder:text-[#8E8377] focus:border-[#B86B4B]'
                  : 'border-[#E2D7C7] bg-white text-[#2C2520] placeholder:text-[#9A8E82] focus:border-[#B86B4B]'
              }`}
            />
            {(fridgeDraft.trim() || editingFridge) && (
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#B86B4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A35C3E]"
              >
                Ghim
              </button>
            )}
          </form>
        )}
      </div>

      {/* Quick Action Bar */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-current/8 pt-2.5">
        <button
          type="button"
          onClick={() => onToggleComposer('photo')}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            activeComposers.photo
              ? 'border-[#B86B4B] bg-[#B86B4B] text-white'
              : isNight
                ? 'border-[#342D27] bg-[#25201B] text-[#DFD5C8] hover:bg-[#2F2923]'
                : 'border-[#E6DDD0] bg-white text-[#3F342A] hover:bg-[#F3ECE1]'
          }`}
        >
          <Camera className="h-3.5 w-3.5" strokeWidth={1.75} /> Ảnh
        </button>

        <button
          type="button"
          onClick={() => onToggleComposer('note')}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            activeComposers.note
              ? 'border-[#487A58] bg-[#487A58] text-white'
              : isNight
                ? 'border-[#342D27] bg-[#25201B] text-[#DFD5C8] hover:bg-[#2F2923]'
                : 'border-[#E6DDD0] bg-white text-[#3F342A] hover:bg-[#F3ECE1]'
          }`}
        >
          <NotebookPen className="h-3.5 w-3.5" strokeWidth={1.75} /> Ghi chú
        </button>

        <button
          type="button"
          onClick={() => onToggleComposer('reminder')}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            activeComposers.reminder
              ? 'border-[#B86B4B] bg-[#B86B4B] text-white'
              : isNight
                ? 'border-[#342D27] bg-[#25201B] text-[#DFD5C8] hover:bg-[#2F2923]'
                : 'border-[#E6DDD0] bg-white text-[#3F342A] hover:bg-[#F3ECE1]'
          }`}
        >
          <CheckSquare className="h-3.5 w-3.5" strokeWidth={1.75} /> Nhắc việc
        </button>

        <button
          type="button"
          onClick={() => onToggleComposer('voice')}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            activeComposers.voice
              ? 'border-[#487A58] bg-[#487A58] text-white'
              : isNight
                ? 'border-[#342D27] bg-[#25201B] text-[#DFD5C8] hover:bg-[#2F2923]'
                : 'border-[#E6DDD0] bg-white text-[#3F342A] hover:bg-[#F3ECE1]'
          }`}
        >
          <Mic className="h-3.5 w-3.5" strokeWidth={1.75} /> Âm thanh
        </button>

        <button
          type="button"
          onClick={onOpenFinanceTab}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            isNight
              ? 'border-[#342D27] bg-[#25201B] text-[#DFD5C8] hover:bg-[#2F2923]'
              : 'border-[#E6DDD0] bg-white text-[#3F342A] hover:bg-[#F3ECE1]'
          }`}
        >
          <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} /> Chi tiêu
        </button>
      </div>
    </div>
  );
}
