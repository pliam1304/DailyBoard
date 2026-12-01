'use client';

import React, { useState } from 'react';
import {
  CalendarDays,
  Camera,
  CheckSquare,
  Dices,
  Disc3,
  LayoutGrid,
  Mic,
  Music,
  NotebookPen,
  Plus,
  SkipForward,
  Square,
  Wallet,
} from 'lucide-react';
import { BottomSheet } from '@/components/ui/Primitives';
import type { MusicTrack, ThemeMode } from '@/types/catyboard';

export type DockTab = 'overview' | 'memories' | 'planner' | 'music';

export interface MobileDockProps {
  activeTab: DockTab;
  theme: ThemeMode;
  activeTrack: MusicTrack | null;
  onSelectTab: (tab: DockTab) => void;
  onStepNextTrack: () => void;
  onStopTrack: () => void;
  onQuickAddPhoto: () => void;
  onQuickAddReminder: () => void;
  onQuickAddVoice: () => void;
  onQuickAddNote: () => void;
  onQuickAddCapsule: () => void;
  onQuickAddFinance: () => void;
}

export function MobileDock({
  activeTab,
  theme,
  activeTrack,
  onSelectTab,
  onStepNextTrack,
  onStopTrack,
  onQuickAddPhoto,
  onQuickAddReminder,
  onQuickAddVoice,
  onQuickAddNote,
  onQuickAddCapsule,
  onQuickAddFinance,
}: MobileDockProps) {
  const [quickSheetOpen, setQuickSheetOpen] = useState(false);
  const isNight = theme === 'cozy-night';

  const tileCls = isNight
    ? 'border-[#332C26] bg-[#26211D] text-[#F2ECE4] active:bg-[#312A24]'
    : 'border-[#E6DDD0] bg-white text-[#2C2520] active:bg-[#F3ECE1]';

  return (
    <>
      {/* Floating Mini-Player Strip above the Dock */}
      {activeTrack && activeTab !== 'music' && (
        <div
          className={`fixed inset-x-3 bottom-[76px] z-40 flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-xs shadow-lg backdrop-blur-md md:hidden ${
            isNight
              ? 'border-[#383028] bg-[#1E1A17]/95 text-[#F2ECE4]'
              : 'border-[#E2D6C5] bg-[#FCF9F4]/95 text-[#2C2520]'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectTab('music')}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <Disc3
              className="h-4 w-4 shrink-0 animate-spin text-[#B86B4B]"
              strokeWidth={1.75}
              style={{ animationDuration: '4s' }}
            />
            <span className="truncate font-semibold">{activeTrack.title}</span>
          </button>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onStepNextTrack}
              aria-label="Bài tiếp theo"
              className="rounded-lg bg-current/8 p-1.5"
            >
              <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={onStopTrack}
              aria-label="Dừng nhạc"
              className="rounded-lg bg-[#B8524B] p-1.5 text-white"
            >
              <Square className="h-3 w-3 fill-current" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom Pill Dock */}
      <nav
        className={`fixed inset-x-3 bottom-2.5 z-40 flex items-center justify-around rounded-2xl border px-2 py-1.5 shadow-xl backdrop-blur-md md:hidden ${
          isNight
            ? 'border-[#332C26] bg-[#1A1714]/95 text-[#EFE6DC]'
            : 'border-[#E2D7C7] bg-[#FCF9F4]/95 text-[#2C2520]'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
            activeTab === 'overview'
              ? 'text-[#B86B4B]'
              : 'opacity-65 hover:opacity-100'
          }`}
        >
          <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span>Hôm nay</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('memories')}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
            activeTab === 'memories'
              ? 'text-[#B86B4B]'
              : 'opacity-65 hover:opacity-100'
          }`}
        >
          <CalendarDays className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span>Kỷ niệm</span>
        </button>

        {/* Central Quick Add Button */}
        <button
          type="button"
          onClick={() => setQuickSheetOpen(true)}
          aria-label="Thêm nhanh"
          className="-mt-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B86B4B] text-white shadow-md transition active:scale-95"
        >
          <Plus className="h-5 w-5" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('planner')}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
            activeTab === 'planner'
              ? 'text-[#B86B4B]'
              : 'opacity-65 hover:opacity-100'
          }`}
        >
          <NotebookPen className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span>Sổ tay</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('music')}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
            activeTab === 'music'
              ? 'text-[#B86B4B]'
              : 'opacity-65 hover:opacity-100'
          }`}
        >
          <Music className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span>Nhạc</span>
        </button>
      </nav>

      {/* Quick Add Sheet */}
      <BottomSheet
        isOpen={quickSheetOpen}
        onClose={() => setQuickSheetOpen(false)}
        title="Ghi nhanh vào hôm nay"
        subtitle="Chọn một mục để mở ngay không làm rối màn hình chính"
        theme={theme}
      >
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setQuickSheetOpen(false);
              onQuickAddPhoto();
            }}
            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left ${tileCls}`}
          >
            <Camera className="h-4 w-4 text-[#B86B4B]" strokeWidth={1.75} />
            <span className="font-bold">Ảnh Polaroid</span>
            <span className="text-[11px] opacity-65">
              Chụp hoặc tải ảnh, lật mặt sau
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickSheetOpen(false);
              onQuickAddReminder();
            }}
            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left ${tileCls}`}
          >
            <CheckSquare
              className="h-4 w-4 text-[#487A58]"
              strokeWidth={1.75}
            />
            <span className="font-bold">Việc & Lịch hẹn</span>
            <span className="text-[11px] opacity-65">
              Đặt giờ hẹn, ấn giữ để sửa
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickSheetOpen(false);
              onQuickAddVoice();
            }}
            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left ${tileCls}`}
          >
            <Mic className="h-4 w-4 text-[#B86B4B]" strokeWidth={1.75} />
            <span className="font-bold">Ghi âm & Tệp nhạc</span>
            <span className="text-[11px] opacity-65">
              Thu giọng rõ nét hoặc tải MP3
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickSheetOpen(false);
              onQuickAddCapsule();
            }}
            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left ${tileCls}`}
          >
            <Dices className="h-4 w-4 text-[#487A58]" strokeWidth={1.75} />
            <span className="font-bold">Viên nang / Bốc mù</span>
            <span className="text-[11px] opacity-65">
              Thả thư hoặc trộn thuốc bốc mù
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickSheetOpen(false);
              onQuickAddNote();
            }}
            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left ${tileCls}`}
          >
            <NotebookPen
              className="h-4 w-4 text-[#4A6FA5]"
              strokeWidth={1.75}
            />
            <span className="font-bold">Ghi chú & Tâm thư</span>
            <span className="text-[11px] opacity-65">
              Giấy viết tay, đóng dấu sáp
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickSheetOpen(false);
              onQuickAddFinance();
            }}
            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left ${tileCls}`}
          >
            <Wallet className="h-4 w-4 text-[#487A58]" strokeWidth={1.75} />
            <span className="font-bold">Sổ chi tiêu</span>
            <span className="text-[11px] opacity-65">
              Ghi thu chi & hũ tiết kiệm
            </span>
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
