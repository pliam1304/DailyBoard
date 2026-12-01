'use client';

import React, { useRef, useState } from 'react';
import {
  Award,
  Ban,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Lock,
  Pencil,
  Plus,
  Repeat,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { ambientEngine } from '@/lib/audio';
import { toLocalDateKey } from '@/lib/date';
import { createUuid, isSharedDuo } from '@/lib/sharing';
import { AuthorBadge } from '@/components/decor/ScrapbookDecor';
import { VisibilityToggle } from '@/components/ui/Primitives';
import type {
  BoardSharingState,
  ItemVisibility,
  RecurrenceType,
  ReminderCategory,
  ReminderItem,
  ThemeMode,
} from '@/types/catyboard';

interface RemindersPanelProps {
  entryDate: string;
  reminders: ReminderItem[];
  sharing: BoardSharingState;
  theme: ThemeMode;
  onAddReminder: (item: ReminderItem) => void;
  onToggleReminder: (id: string) => void;
  onUpdateReminder?: (id: string, patch: Partial<ReminderItem>) => void;
  onDeleteReminder: (id: string) => void;
}

const CAT_BADGES: Record<ReminderCategory, { label: string; cls: string }> = {
  life: { label: 'Đời sống', cls: 'bg-[#487A58] text-white' },
  work: { label: 'Công việc', cls: 'bg-[#4A6FA5] text-white' },
  'self-care': { label: 'Chăm sóc', cls: 'bg-[#B85D6F] text-white' },
  cat: { label: 'Cùng mèo', cls: 'bg-[#B86B4B] text-white' },
};

function checkBeforeScheduledTime(
  entryDate: string,
  dueTime?: string
): { isEarly: boolean; nowHHMM: string } {
  const now = new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
  if (!dueTime) return { isEarly: false, nowHHMM };
  const todayKey = toLocalDateKey(now);
  if (entryDate > todayKey) return { isEarly: true, nowHHMM };
  if (entryDate === todayKey && nowHHMM < dueTime) {
    return { isEarly: true, nowHHMM };
  }
  return { isEarly: false, nowHHMM };
}

export function RemindersPanel({
  entryDate,
  reminders,
  sharing,
  theme,
  onAddReminder,
  onToggleReminder,
  onUpdateReminder,
  onDeleteReminder,
}: RemindersPanelProps) {
  const [title, setTitle] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [category, setCategory] = useState<ReminderCategory>('life');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [visibility, setVisibility] = useState<ItemVisibility>('shared');

  // Inline Edit state (triggered by long-press ~420ms or Pencil button)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDueTime, setEditDueTime] = useState('');
  const [editCategory, setEditCategory] = useState<ReminderCategory>('life');
  const [editRecurrence, setEditRecurrence] = useState<RecurrenceType>('none');
  const [editVisibility, setEditVisibility] =
    useState<ItemVisibility>('shared');

  // Early-completion guard state
  const [earlyGuardId, setEarlyGuardId] = useState<string | null>(null);
  const [earlyGuardNow, setEarlyGuardNow] = useState('');
  const [showCancelled, setShowCancelled] = useState(true);

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressNextClickRef = useRef(false);

  const isNight = theme === 'cozy-night';
  const isDuo = isSharedDuo(sharing);

  const pending = reminders.filter((r) => !r.completed && !r.cancelled);
  const done = reminders.filter((r) => r.completed && !r.cancelled);
  const cancelled = reminders.filter((r) => Boolean(r.cancelled));

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const openInlineEditor = (item: ReminderItem) => {
    setEarlyGuardId(null);
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDueTime(item.dueTime || '');
    setEditCategory(item.category);
    setEditRecurrence(item.recurrence || 'none');
    setEditVisibility(item.visibility || 'shared');
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    onUpdateReminder?.(id, {
      title: trimmed,
      dueTime: editDueTime || undefined,
      category: editCategory,
      recurrence: editRecurrence,
      visibility: editVisibility,
    });
    setEditingId(null);
  };

  const startLongPress = (item: ReminderItem) => {
    if (!onUpdateReminder) return;
    clearLongPressTimer();
    longPressTimerRef.current = setTimeout(() => {
      suppressNextClickRef.current = true;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(18);
        } catch {
          // Ignore unsupported vibrate
        }
      }
      openInlineEditor(item);
    }, 420);
  };

  const handleAttemptComplete = (item: ReminderItem) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    const { isEarly, nowHHMM } = checkBeforeScheduledTime(
      item.entryDate,
      item.dueTime
    );
    if (isEarly && onUpdateReminder) {
      setEarlyGuardNow(nowHHMM);
      setEarlyGuardId((prev) => (prev === item.id ? null : item.id));
      return;
    }
    setEarlyGuardId(null);
    ambientEngine.playPurrChime();
    onToggleReminder(item.id);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder({
      id: createUuid(),
      entryDate,
      title: title.trim(),
      dueTime: dueTime || undefined,
      completed: false,
      cancelled: false,
      visibility: isDuo ? visibility : 'shared',
      authorRole: sharing.activeRole,
      recurrence,
      category,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setDueTime('');
    setRecurrence('none');
  };

  return (
    <div className="space-y-4">
      {/* Add Reminder Card */}
      <form
        onSubmit={handleAdd}
        className={`stationery-card rounded-2xl border p-4 ${
          isNight
            ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
            : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
        }`}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">Việc cần làm & Lịch hẹn</h3>
            <p className="text-[11px] opacity-65">
              Ấn giữ vào một mục bất kỳ để sửa giờ hoặc nội dung
            </p>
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
            placeholder="Thêm lời nhắc (vd: Học chung, Uống nước, Gửi mail...)"
            className={`flex-1 rounded-xl border px-3 py-2 text-xs outline-none transition ${
              isNight
                ? 'border-[#5a4230] bg-[#221913] text-[#f4e8d6] placeholder:text-[#a8927c] focus:border-[#B86B4B]'
                : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619] placeholder:text-[#8f755e] focus:border-[#B86B4B]'
            }`}
          />
          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            className={`rounded-xl border px-2.5 py-2 text-xs outline-none transition ${
              isNight
                ? 'border-[#5a4230] bg-[#221913] text-[#f4e8d6] focus:border-[#B86B4B]'
                : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619] focus:border-[#B86B4B]'
            }`}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#B86B4B] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#A35C3E]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} /> Thêm
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CAT_BADGES) as ReminderCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                  category === cat
                    ? `${CAT_BADGES[cat].cls} shadow-2xs`
                    : isNight
                      ? 'bg-[#36281f] text-[#dfd0bc] hover:bg-[#443328]'
                      : 'bg-[#f4ead8] text-[#4b3525] hover:bg-[#eadcc4]'
                }`}
              >
                {CAT_BADGES[cat].label}
              </button>
            ))}
          </div>

          <select
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
            className={`rounded-xl border px-2.5 py-1 text-[11px] font-medium outline-none ${
              isNight
                ? 'border-[#5a4230] bg-[#221913] text-[#f4e8d6]'
                : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619]'
            }`}
          >
            <option value="none">Một lần</option>
            <option value="daily">Lặp hằng ngày</option>
            <option value="weekly">Lặp hằng tuần</option>
          </select>
        </div>
      </form>

      {/* Two Columns: To-do & Completed */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className={`stationery-card rounded-2xl border p-4 ${
            isNight
              ? 'border-[#614835] bg-[#2c2119] text-[#f4e8d6]'
              : 'border-[#d5bc99] bg-[#fbf5e9] text-[#382619]'
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide opacity-75">
              Cần làm ({pending.length})
            </span>
          </div>
          {pending.length === 0 ? (
            <p className="py-4 text-center text-xs opacity-60">
              Chưa có việc tồn đọng nào hôm nay ~
            </p>
          ) : (
            <div className="space-y-2">
              {pending.map((item) => {
                const isEditing = editingId === item.id;
                const isEarlyGuard = earlyGuardId === item.id;

                if (isEditing) {
                  return (
                    <div
                      key={item.id}
                      className={`space-y-2 rounded-xl border p-3 ${
                        isNight
                          ? 'border-[#B86B4B]/60 bg-[#25201B]'
                          : 'border-[#B86B4B]/50 bg-[#FAF5EC]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#B86B4B]">
                        <span>Chỉnh sửa lời nhắc</span>
                        <VisibilityToggle
                          value={editVisibility}
                          onChange={setEditVisibility}
                          isDuo={isDuo}
                          theme={theme}
                          compact
                        />
                      </div>

                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        className={`w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none ${
                          isNight
                            ? 'border-[#3A322B] bg-[#1B1714] text-[#F2ECE4]'
                            : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619]'
                        }`}
                      />

                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="time"
                          value={editDueTime}
                          onChange={(e) => setEditDueTime(e.target.value)}
                          className={`rounded-lg border px-2 py-1 text-xs outline-none ${
                            isNight
                              ? 'border-[#3A322B] bg-[#1B1714] text-[#F2ECE4]'
                              : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619]'
                          }`}
                        />
                        {editDueTime && (
                          <button
                            type="button"
                            onClick={() => setEditDueTime('')}
                            className="rounded-lg border border-current/15 px-2 py-1 text-[10px] opacity-75 hover:opacity-100"
                          >
                            Xóa giờ
                          </button>
                        )}
                        <select
                          value={editCategory}
                          onChange={(e) =>
                            setEditCategory(e.target.value as ReminderCategory)
                          }
                          className={`rounded-lg border px-2 py-1 text-[11px] outline-none ${
                            isNight
                              ? 'border-[#3A322B] bg-[#1B1714] text-[#F2ECE4]'
                              : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619]'
                          }`}
                        >
                          {(Object.keys(CAT_BADGES) as ReminderCategory[]).map(
                            (c) => (
                              <option key={c} value={c}>
                                {CAT_BADGES[c].label}
                              </option>
                            )
                          )}
                        </select>
                        <select
                          value={editRecurrence}
                          onChange={(e) =>
                            setEditRecurrence(e.target.value as RecurrenceType)
                          }
                          className={`rounded-lg border px-2 py-1 text-[11px] outline-none ${
                            isNight
                              ? 'border-[#3A322B] bg-[#1B1714] text-[#F2ECE4]'
                              : 'border-[#d8c1a0] bg-[#fdf9f0] text-[#382619]'
                          }`}
                        >
                          <option value="none">Một lần</option>
                          <option value="daily">Hằng ngày</option>
                          <option value="weekly">Hằng tuần</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium opacity-75 hover:opacity-100"
                        >
                          <X className="h-3 w-3" /> Đóng
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#487A58] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#3C684A]"
                        >
                          <Check className="h-3 w-3" /> Lưu thay đổi
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={item.id}
                    onPointerDown={() => startLongPress(item)}
                    onPointerUp={clearLongPressTimer}
                    onPointerLeave={clearLongPressTimer}
                    onPointerCancel={clearLongPressTimer}
                    className={`rounded-xl border p-2.5 select-none transition ${
                      isNight
                        ? 'border-[#5a4230] bg-[#36281f]'
                        : 'border-[#dfc8a8] bg-[#f4ead8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleAttemptComplete(item)}
                        className="flex flex-1 items-start gap-2 text-left"
                      >
                        <Circle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B4B]"
                          strokeWidth={1.75}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold leading-snug">
                            {item.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${CAT_BADGES[item.category].cls}`}
                            >
                              {CAT_BADGES[item.category].label}
                            </span>
                            <AuthorBadge
                              sharing={sharing}
                              role={item.authorRole}
                            />
                            {item.visibility === 'solo' && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B86B4B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#B86B4B]">
                                <Lock className="h-2.5 w-2.5" /> Riêng tư
                              </span>
                            )}
                            {item.recurrence && item.recurrence !== 'none' && (
                              <span
                                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                  isNight
                                    ? 'bg-[#322B24] text-[#D8CEC2]'
                                    : 'bg-[#F3ECE1] text-[#5C5045]'
                                }`}
                              >
                                <Repeat className="h-2.5 w-2.5" />
                                {item.recurrence === 'daily'
                                  ? 'Hằng ngày'
                                  : 'Hằng tuần'}
                              </span>
                            )}
                            {item.dueTime && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B86B4B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#B86B4B]">
                                <Clock className="h-2.5 w-2.5" /> {item.dueTime}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5">
                        {onUpdateReminder && (
                          <button
                            type="button"
                            onClick={() => openInlineEditor(item)}
                            aria-label="Sửa lời nhắc"
                            title="Sửa lời nhắc / giờ hẹn"
                            className="rounded-lg p-1.5 opacity-55 transition hover:bg-current/8 hover:opacity-100"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteReminder(item.id)}
                          aria-label="Xóa nhắc nhở"
                          className="rounded-lg p-1.5 opacity-45 transition hover:bg-current/8 hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    {/* Early-Completion Guard */}
                    {isEarlyGuard && (
                      <div
                        className={`mt-2.5 rounded-xl border p-2.5 text-xs ${
                          isNight
                            ? 'border-[#5C4134] bg-[#2D211B] text-[#F2DFD3]'
                            : 'border-[#E6C7B6] bg-[#FDF5F0] text-[#593322]'
                        }`}
                      >
                        <p className="font-semibold">
                          Chưa tới giờ hẹn ({item.dueTime}
                          {earlyGuardNow ? ` • hiện tại ${earlyGuardNow}` : ''})
                        </p>
                        <p className="mt-0.5 text-[11px] opacity-80">
                          Bấm trước giờ chỉ định sẽ chuyển lịch này sang trạng
                          thái hủy hẹn, hoặc bạn có thể đổi giờ:
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateReminder?.(item.id, {
                                cancelled: true,
                                completed: false,
                              });
                              setEarlyGuardId(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#B8524B] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#9E433D]"
                          >
                            <Ban className="h-3 w-3" /> Hủy lịch hẹn này
                          </button>
                          <button
                            type="button"
                            onClick={() => openInlineEditor(item)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                              isNight
                                ? 'border-[#57453A] bg-[#221B17] text-[#EDE3D8]'
                                : 'border-[#DEC8B8] bg-white text-[#4A372B]'
                            }`}
                          >
                            <Clock className="h-3 w-3" /> Đổi giờ
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEarlyGuardId(null);
                              ambientEngine.playPurrChime();
                              onToggleReminder(item.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#487A58] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#3B6649]"
                          >
                            <Check className="h-3 w-3" /> Vẫn hoàn thành sớm
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Done + Cancelled Column */}
        <div className="space-y-3">
          <div
            className={`stationery-card rounded-2xl border p-4 ${
              isNight
                ? 'border-[#3b5241] bg-[#232b24] text-[#e8f2ea]'
                : 'border-[#bdd6c2] bg-[#eef5ef] text-[#233d2b]'
            }`}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                <Award className="h-4 w-4 text-[#487A58]" strokeWidth={1.75} />
                Đã hoàn thành ({done.length})
              </span>
            </div>
            {done.length === 0 ? (
              <p className="py-4 text-center text-xs opacity-65">
                Tích xong việc ở bên trái, mục hoàn thành sẽ lưu gọn tại đây.
              </p>
            ) : (
              <div className="space-y-2">
                {done.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 ${
                      isNight
                        ? 'border-[#3f5946] bg-[#2b362d]'
                        : 'border-[#c5ddca] bg-[#f7fbf7]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleReminder(item.id)}
                      className="flex flex-1 items-start gap-2 text-left"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#487A58]"
                        strokeWidth={1.75}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold line-through opacity-80">
                          {item.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {item.dueTime && (
                            <span className="text-[10px] opacity-65">
                              {item.dueTime}
                            </span>
                          )}
                          <span className="text-[10px] opacity-65">
                            Đã xong
                          </span>
                          <AuthorBadge
                            sharing={sharing}
                            role={item.completedByRole || item.authorRole}
                          />
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(item.id)}
                      aria-label="Xóa việc đã làm"
                      className="rounded-lg p-1.5 opacity-45 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cancelled.length > 0 && (
            <div
              className={`stationery-card rounded-2xl border p-3.5 ${
                isNight
                  ? 'border-[#382E2B] bg-[#1F1A18] text-[#DFD2CC]'
                  : 'border-[#E6D6D0] bg-[#FAF4F2] text-[#4A3530]'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowCancelled((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wide opacity-80"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Ban className="h-3.5 w-3.5 text-[#B8524B]" />
                  Đã hủy trước giờ ({cancelled.length})
                </span>
                <span className="text-[10px] font-semibold">
                  {showCancelled ? 'Thu gọn' : 'Mở ra'}
                </span>
              </button>

              {showCancelled && (
                <div className="mt-2.5 space-y-1.5">
                  {cancelled.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs ${
                        isNight
                          ? 'border-[#423531] bg-[#28211E]'
                          : 'border-[#EBDCD6] bg-white/85'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium line-through opacity-70">
                          {item.title}
                        </p>
                        {item.dueTime && (
                          <span className="text-[10px] opacity-60">
                            Hẹn lúc {item.dueTime} • Đã hủy
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {onUpdateReminder && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateReminder(item.id, { cancelled: false })
                            }
                            title="Khôi phục lại việc cần làm"
                            className="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2 py-1 text-[10px] font-semibold hover:bg-current/5"
                          >
                            <RotateCcw className="h-3 w-3" /> Khôi phục
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteReminder(item.id)}
                          aria-label="Xóa hẳn"
                          className="rounded-lg p-1 opacity-50 hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
