'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Download,
  EyeOff,
  Flame,
  Moon,
  MoonStar,
  MoreHorizontal,
  Search,
  Settings,
  Shirt,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatDisplayDateVi, formatShortDate, shiftDateKey } from '@/lib/date';
import { HEART_BADGE_META } from '@/lib/sharing';
import { PuffyWord } from '@/components/decor/ScrapbookDecor';
import { BottomSheet } from '@/components/ui/Primitives';
import type { HeartColor, ThemeMode } from '@/types/catyboard';

export interface AppTopBarProps {
  boardTitle: string;
  selectedDate: string;
  todayKey: string;
  theme: ThemeMode;
  isDuo: boolean;
  hasOwnPendingInvite: boolean;
  ownerNick: string;
  partnerNick: string;
  ownerHeart: HeartColor;
  partnerHeart: HeartColor;
  partnerOnline: boolean;
  streakCount: number;
  shieldsAvailable: number;
  isCloudSignedIn: boolean;
  syncStatus: string;
  isDevAdmin: boolean;
  warmAmberOn: boolean;
  onSelectDate: (nextDateKey: string) => void;
  onOpenShare: () => void;
  onOpenWardrobe: () => void;
  onOpenSearch: () => void;
  onActivatePrivacyShield: () => void;
  onOpenCozyDesk: () => void;
  onToggleTheme: () => void;
  onToggleWarmAmber: () => void;
  onOpenWindDown: () => void;
  onOpenSnapshot: () => void;
  onOpenSettings: () => void;
}

export function AppTopBar({
  boardTitle,
  selectedDate,
  todayKey,
  theme,
  isDuo,
  hasOwnPendingInvite,
  ownerNick,
  partnerNick,
  ownerHeart,
  partnerHeart,
  partnerOnline,
  streakCount,
  shieldsAvailable,
  isCloudSignedIn,
  syncStatus,
  isDevAdmin,
  warmAmberOn,
  onSelectDate,
  onOpenShare,
  onOpenWardrobe,
  onOpenSearch,
  onActivatePrivacyShield,
  onOpenCozyDesk,
  onToggleTheme,
  onToggleWarmAmber,
  onOpenWindDown,
  onOpenSnapshot,
  onOpenSettings,
}: AppTopBarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const isNight = theme === 'cozy-night';
  const isToday = selectedDate === todayKey;

  const pillSurface = isNight
    ? 'border-[#5a4230] bg-[#2c2119] text-[#f4e8d6] hover:bg-[#382a20]'
    : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619] hover:bg-[#f2e5cf]';

  return (
    <>
      {/* === MOBILE CALM 1-ROW TOP BAR (< lg) === */}
      <header className="mb-3 flex min-h-[50px] items-center justify-between gap-2 lg:hidden">
        {/* Left: 3D Puffy Board Title + Compact Date Nav */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="shrink-0">
            <PuffyWord
              text={(boardTitle || 'NAME').toUpperCase().slice(0, 7)}
              size="sm"
            />
          </div>

          <div
            className={`inline-flex shrink-0 items-center rounded-xl border px-1 py-0.5 text-xs ${pillSurface}`}
          >
            <button
              type="button"
              onClick={() => onSelectDate(shiftDateKey(selectedDate, -1))}
              aria-label="Ngày trước"
              className="rounded-lg p-1 opacity-70 active:bg-current/10"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(todayKey)}
              className="px-1.5 text-[11px] font-semibold"
            >
              {isToday ? 'Hôm nay' : formatShortDate(selectedDate)}
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(shiftDateKey(selectedDate, 1))}
              aria-label="Ngày sau"
              className="rounded-lg p-1 opacity-70 active:bg-current/10"
            >
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Right: Co-Owner Pill + Theme + More Sheet */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenShare}
            title="Không gian đồng hành 2 người"
            className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
              isDuo
                ? 'border-[#487A58]/40 bg-[#487A58] text-white'
                : hasOwnPendingInvite
                  ? 'border-[#B86B4B]/40 bg-[#FAF1E8] text-[#8F4D32]'
                  : pillSurface
            }`}
          >
            {isDuo ? (
              <>
                <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="max-w-[78px] truncate text-[11px]">
                  {ownerNick}&{partnerNick}
                </span>
                {partnerOnline && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B4F7C8]" />
                )}
              </>
            ) : (
              <UserPlus className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Đổi giao diện Sáng / Tối"
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${pillSurface}`}
          >
            {isNight ? (
              <Sun className="h-4 w-4 text-[#EBC47A]" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4 text-[#5C5045]" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Mở menu tiện ích"
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${pillSurface}`}
          >
            <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* === DESKTOP EDITORIAL HEADER (>= lg) === */}
      <header className="mb-5 hidden items-center justify-between gap-3 lg:flex">
        <div className="flex flex-wrap items-center gap-2.5">
          <PuffyWord
            text={(boardTitle || 'NAME').toUpperCase().slice(0, 12)}
            size="md"
          />

          <button
            type="button"
            onClick={onOpenShare}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isDuo
                ? 'border-[#487A58] bg-[#487A58] text-white hover:bg-[#3B6649]'
                : hasOwnPendingInvite
                  ? 'border-[#B86B4B]/40 bg-[#FAF1E8] text-[#8F4D32]'
                  : pillSurface
            }`}
          >
            {isDuo ? (
              <>
                <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {HEART_BADGE_META[ownerHeart].emoji} {ownerNick} &{' '}
                  {HEART_BADGE_META[partnerHeart].emoji} {partnerNick}
                </span>
                {partnerOnline && (
                  <span
                    title="Đang trực tuyến cùng nhau"
                    className="h-2 w-2 rounded-full bg-[#B4F7C8]"
                  />
                )}
              </>
            ) : hasOwnPendingInvite ? (
              <>
                <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Link mời đang chờ</span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Mời đồng hành</span>
              </>
            )}
          </button>

          <span
            title="Chuỗi ngày check-in liên tiếp"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${pillSurface}`}
          >
            <Flame className="h-3.5 w-3.5 text-[#B86B4B]" strokeWidth={1.75} />
            <span>{streakCount} ngày</span>
            {shieldsAvailable > 0 && (
              <span className="ml-0.5 text-[10px] opacity-75">
                • 🐾{shieldsAvailable}
              </span>
            )}
          </span>

          {isCloudSignedIn && (
            <span
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium ${pillSurface}`}
            >
              <Cloud
                className="h-3.5 w-3.5 text-[#487A58]"
                strokeWidth={1.75}
              />
              <span>{syncStatus}</span>
            </span>
          )}

          {isDevAdmin && (
            <span className="rounded-lg bg-[#2C2520] px-2 py-1 text-[10px] font-bold text-[#F5D28C]">
              DEV
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className={`flex items-center gap-1 rounded-xl border px-1.5 py-1 ${pillSurface}`}
          >
            <button
              type="button"
              onClick={() => onSelectDate(shiftDateKey(selectedDate, -1))}
              aria-label="Ngày trước"
              className="rounded-lg p-1 hover:bg-current/8"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(todayKey)}
              className="px-2 text-xs font-semibold"
            >
              {formatDisplayDateVi(selectedDate)}
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(shiftDateKey(selectedDate, 1))}
              aria-label="Ngày sau"
              className="rounded-lg p-1 hover:bg-current/8"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenWardrobe}
            title="Kho đồ của mèo & cửa sổ"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B86B4B] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#A35C3E]"
          >
            <Shirt className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Kho đồ</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            title="Tìm kiếm (Cmd + K)"
            className={`rounded-xl border p-2 transition ${pillSurface}`}
          >
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onActivatePrivacyShield}
            title="Che màn hình riêng tư (Cmd + Shift + L)"
            className={`rounded-xl border p-2 transition ${pillSurface}`}
          >
            <EyeOff className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onOpenCozyDesk}
            title="Đồng hồ bàn học Lofi toàn màn hình"
            className={`rounded-xl border p-2 transition ${pillSurface}`}
          >
            <Clock className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Đổi giao diện Sáng / Tối"
            className={`rounded-xl border p-2 transition ${pillSurface}`}
          >
            {isNight ? (
              <Sun className="h-4 w-4 text-[#EBC47A]" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          {isNight && (
            <button
              type="button"
              onClick={onToggleWarmAmber}
              title="Ánh nến hổ phách dịu mắt"
              className={`rounded-xl border px-2.5 py-1.5 text-xs transition ${
                warmAmberOn
                  ? 'border-[#B86B4B] bg-[#3B2A1E] text-[#F5D29B]'
                  : pillSurface
              }`}
            >
              🕯️
            </button>
          )}

          <button
            type="button"
            onClick={onOpenWindDown}
            title="Tổng kết nhanh cuối ngày"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${pillSurface}`}
          >
            <MoonStar className="h-3.5 w-3.5 text-[#B86B4B]" strokeWidth={1.75} />
            <span>Chốt ngày</span>
          </button>

          <button
            type="button"
            onClick={onOpenSnapshot}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C2520] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] transition hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Xuất thẻ</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Cài đặt"
            className={`rounded-xl border p-2 transition ${pillSurface}`}
          >
            <Settings className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* === MOBILE MORE UTILITIES BOTTOM SHEET === */}
      <BottomSheet
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Tiện ích & Cài đặt"
        subtitle={`${formatDisplayDateVi(selectedDate)} • Chuỗi ${streakCount} ngày • ${syncStatus}`}
        theme={theme}
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenWardrobe();
            }}
            className="flex items-center gap-2.5 rounded-xl border border-[#B86B4B]/30 bg-[#B86B4B]/15 p-3 text-left font-semibold text-[#B86B4B]"
          >
            <Shirt className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Kho đồ & Cửa sổ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenSearch();
            }}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left font-medium ${pillSurface}`}
          >
            <Search className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Tìm kiếm sổ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenWindDown();
            }}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left font-medium ${pillSurface}`}
          >
            <MoonStar className="h-4 w-4 shrink-0 text-[#B86B4B]" strokeWidth={1.75} />
            <span>Chốt ngày nhanh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenSnapshot();
            }}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left font-medium ${pillSurface}`}
          >
            <Download className="h-4 w-4 shrink-0 text-[#487A58]" strokeWidth={1.75} />
            <span>Xuất thẻ ngày</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenCozyDesk();
            }}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left font-medium ${pillSurface}`}
          >
            <Clock className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Đồng hồ bàn học</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onActivatePrivacyShield();
            }}
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-left font-medium ${pillSurface}`}
          >
            <EyeOff className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>Che màn hình</span>
          </button>

          {isNight && (
            <button
              type="button"
              onClick={() => {
                onToggleWarmAmber();
              }}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left font-medium ${
                warmAmberOn
                  ? 'border-[#B86B4B] bg-[#3B2A1E] text-[#F5D29B]'
                  : pillSurface
              }`}
            >
              <span>🕯️</span>
              <span>{warmAmberOn ? 'Tắt ánh nến' : 'Bật ánh nến ấm'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenSettings();
            }}
            className={`col-span-2 flex items-center justify-center gap-2 rounded-xl border p-3 font-semibold ${pillSurface}`}
          >
            <Settings className="h-4 w-4" strokeWidth={1.75} />
            <span>Cài đặt bảng & Tài khoản</span>
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
