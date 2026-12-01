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
          ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
          : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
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
                    ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
                    : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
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
                ? 'border-[#6b503b] bg-[#36281f] text-[#f4dfca]'
                : 'border-[#c8a982] bg-[#f4ead8] text-[#4a3625]'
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
                  ? 'border-[#5a4230] bg-[#221913] text-[#f4e8d6] placeholder:text-[#a8927c] focus:border-[#B86B4B]'
                  : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619] placeholder:text-[#8f755e] focus:border-[#B86B4B]'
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
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-current/10 pt-2.5">
        <button
          type="button"
          onClick={() => onToggleComposer('photo')}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            activeComposers.photo
              ? 'border-[#B86B4B] bg-[#B86B4B] text-white'
              : isNight
                ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
                : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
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
                ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
                : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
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
                ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
                : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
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
                ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
                : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
          }`}
        >
          <Mic className="h-3.5 w-3.5" strokeWidth={1.75} /> Âm thanh
        </button>

        <button
          type="button"
          onClick={onOpenFinanceTab}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            isNight
              ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc8] hover:bg-[#433227]'
              : 'border-[#d8c1a0] bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
          }`}
        >
          <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} /> Chi tiêu
        </button>
      </div>
    </div>
  );
}
