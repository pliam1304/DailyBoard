'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Fish,
  HelpCircle,
  Lock,
  RotateCcw,
  Shirt,
  Shuffle,
  X,
} from 'lucide-react';
import { ambientEngine } from '@/lib/audio';
import {
  CAT_FUR_SWATCHES,
  DEFAULT_CAT_OUTFIT,
  DEFAULT_PARTNER_CAT_OUTFIT,
  getClosetUnlockState,
  makeDecorItemKey,
  makeWardrobeItemKey,
  OUTFIT_PRESETS,
  randomizeCatOutfit,
  WARDROBE_ITEMS,
  withUnlockedClosetKey,
  withUpdatedCatOutfit,
  type WardrobeSlotId,
  type WardrobeStyleTag,
} from '@/lib/catWardrobe';
import { CAT_DECOR_CATALOG } from '@/lib/search';
import {
  ClayBack45CatSvg,
  ClayMirrorFrontCatSvg,
  WardrobeItemPreview,
  WindowDecorPreview,
} from './CatClosetArtwork';
import type { CatDecorId, CatOutfit, ThemeMode } from '@/types/catyboard';

export type ClosetSectionId = WardrobeSlotId | 'window';

interface CatWardrobeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDuo: boolean;
  catName: string;
  partnerCatName: string;
  outfit1: CatOutfit;
  outfit2: CatOutfit;
  activeDecor: CatDecorId[];
  totalEarnedFish: number;
  initialSection?: ClosetSectionId;
  theme: ThemeMode;
  onUpdateActiveDecor: (nextDecor: CatDecorId[]) => void;
}

const CLOSET_TABS: { id: ClosetSectionId; label: string }[] = [
  { id: 'body', label: 'Áo & Váy' },
  { id: 'head', label: 'Mũ & Tóc' },
  { id: 'face', label: 'Kính & Mặt' },
  { id: 'neck', label: 'Khăn & Cổ' },
  { id: 'prop', label: 'Phụ kiện' },
  { id: 'window', label: 'Cửa sổ' },
];

const STYLE_FILTERS: { id: 'all' | WardrobeStyleTag; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'fem', label: 'Nữ tính' },
  { id: 'masc', label: 'Nam tính' },
  { id: 'unisex', label: 'Unisex' },
];

export function CatWardrobeModal({
  isOpen,
  onClose,
  isDuo,
  catName,
  partnerCatName,
  outfit1,
  outfit2,
  activeDecor,
  totalEarnedFish,
  initialSection = 'body',
  theme,
  onUpdateActiveDecor,
}: CatWardrobeModalProps) {
  const [activeCatSlot, setActiveCatSlot] = useState<1 | 2>(1);
  const [draft1, setDraft1] = useState<CatOutfit>(outfit1);
  const [draft2, setDraft2] = useState<CatOutfit>(outfit2);
  // Keep decor mutations local so tapping outfits never stalls on full-app re-renders or cloud sync
  const [localDecor, setLocalDecor] = useState<CatDecorId[]>(activeDecor);
  const [activeSection, setActiveSection] =
    useState<ClosetSectionId>(initialSection);
  const [styleFilter, setStyleFilter] = useState<'all' | WardrobeStyleTag>(
    'all'
  );
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [showEarnTip, setShowEarnTip] = useState(false);
  const [equipPop, setEquipPop] = useState(false);

  const dirtyRef = useRef(false);
  const latestDecorRef = useRef<CatDecorId[]>(activeDecor);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const popTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onUpdateRef = useRef(onUpdateActiveDecor);

  useEffect(() => {
    onUpdateRef.current = onUpdateActiveDecor;
  }, [onUpdateActiveDecor]);

  useEffect(() => {
    if (!dirtyRef.current) {
      setLocalDecor(activeDecor);
      latestDecorRef.current = activeDecor;
      setDraft1(outfit1);
      setDraft2(outfit2);
    }
  }, [activeDecor, outfit1, outfit2]);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection, isOpen]);

  const flushDecorSync = useCallback(() => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    if (dirtyRef.current) {
      dirtyRef.current = false;
      onUpdateRef.current(latestDecorRef.current);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
      flushDecorSync();
    };
  }, [flushDecorSync]);

  const triggerEquipBounce = () => {
    setEquipPop(true);
    if (popTimerRef.current) clearTimeout(popTimerRef.current);
    popTimerRef.current = setTimeout(() => {
      setEquipPop(false);
      popTimerRef.current = null;
    }, 180);
  };

  const commitLocalDecor = useCallback(
    (nextDecor: CatDecorId[]) => {
      setLocalDecor(nextDecor);
      latestDecorRef.current = nextDecor;
      dirtyRef.current = true;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
      syncTimerRef.current = setTimeout(() => {
        flushDecorSync();
      }, 650);
    },
    [flushDecorSync]
  );

  const handleClose = useCallback(() => {
    flushDecorSync();
    onClose();
  }, [flushDecorSync, onClose]);

  const { unlockedKeys, availableFish } = useMemo(
    () => getClosetUnlockState({ activeDecor: localDecor }, totalEarnedFish),
    [localDecor, totalEarnedFish]
  );

  const visibleWardrobeItems = useMemo(
    () =>
      activeSection === 'window'
        ? []
        : WARDROBE_ITEMS.filter(
            (item) =>
              item.slot === activeSection &&
              (styleFilter === 'all' ||
                item.id === 'none' ||
                item.styleTag === styleFilter)
          ),
    [activeSection, styleFilter]
  );

  if (!isOpen) return null;

  const isNight = theme === 'cozy-night';
  const currentOutfit = activeCatSlot === 1 ? draft1 : draft2;
  const activeCatLabel = activeCatSlot === 1 ? catName : partnerCatName;

  const flashFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setFeedbackMsg(null);
      feedbackTimerRef.current = null;
    }, 2000);
  };

  const applyOutfit = (next: CatOutfit, baseDecor = latestDecorRef.current) => {
    if (activeCatSlot === 1) {
      setDraft1(next);
    } else {
      setDraft2(next);
    }
    triggerEquipBounce();
    const nextDecor = withUpdatedCatOutfit(baseDecor, activeCatSlot, next);
    commitLocalDecor(nextDecor);
  };

  const handleSelectWardrobeItem = (
    slot: WardrobeSlotId,
    id: string,
    label: string,
    costFish: number
  ) => {
    const key = makeWardrobeItemKey(slot, id);
    const isUnlocked = unlockedKeys.has(key);

    if (isUnlocked) {
      ambientEngine.playPaperUnfurl();
      applyOutfit({ ...currentOutfit, [slot]: id });
      flashFeedback('Đã mặc ✓');
      return;
    }

    if (availableFish < costFish) {
      flashFeedback(`Thiếu ${costFish - availableFish} 🐟`);
      return;
    }

    ambientEngine.playPurrChime();
    const withUnlocked = withUnlockedClosetKey(latestDecorRef.current, key);
    applyOutfit({ ...currentOutfit, [slot]: id }, withUnlocked);
    flashFeedback(`Đã mở "${label}" (-${costFish} 🐟)`);
  };

  const handleSelectPreset = (preset: (typeof OUTFIT_PRESETS)[number]) => {
    let missingCost = 0;
    const missingKeys: string[] = [];

    for (const slot of [
      'head',
      'face',
      'body',
      'neck',
      'prop',
    ] as WardrobeSlotId[]) {
      const targetId = preset.outfit[slot];
      const key = makeWardrobeItemKey(slot, targetId);
      if (!unlockedKeys.has(key)) {
        const meta = WARDROBE_ITEMS.find(
          (w) => w.slot === slot && w.id === targetId
        );
        if (meta && meta.costFish > 0) {
          missingCost += meta.costFish;
          missingKeys.push(key);
        }
      }
    }

    if (missingCost > availableFish) {
      flashFeedback(`Thiếu ${missingCost - availableFish} 🐟 để mở bộ này`);
      return;
    }

    let updatedDecor = latestDecorRef.current;
    for (const k of missingKeys) {
      updatedDecor = withUnlockedClosetKey(updatedDecor, k);
    }
    if (missingCost > 0) {
      ambientEngine.playPurrChime();
      flashFeedback(`Đã mở bộ "${preset.label}" (-${missingCost} 🐟)`);
    } else {
      ambientEngine.playPaperUnfurl();
      flashFeedback(`Đã mặc "${preset.label}" ✓`);
    }
    applyOutfit(
      { ...preset.outfit, furHex: currentOutfit.furHex },
      updatedDecor
    );
  };

  const handleToggleOrBuyWindowDecor = (
    decorId: CatDecorId,
    label: string,
    costFish: number
  ) => {
    const key = makeDecorItemKey(decorId);
    const isUnlocked = unlockedKeys.has(key);
    const currentDecor = latestDecorRef.current;
    const isEquipped = currentDecor.includes(decorId);

    if (isUnlocked) {
      ambientEngine.playPaperUnfurl();
      const next = isEquipped
        ? currentDecor.filter((d) => d !== decorId)
        : [...currentDecor, decorId];
      commitLocalDecor(next);
      flashFeedback(isEquipped ? `Đã cất "${label}"` : `Đã bày "${label}" ✓`);
      return;
    }

    if (availableFish < costFish) {
      flashFeedback(`Thiếu ${costFish - availableFish} 🐟`);
      return;
    }

    ambientEngine.playPurrChime();
    const withUnlocked = withUnlockedClosetKey(currentDecor, key);
    const next = withUnlocked.includes(decorId)
      ? withUnlocked
      : [...withUnlocked, decorId];
    commitLocalDecor(next);
    flashFeedback(`Đã mở "${label}" (-${costFish} 🐟)`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 sm:items-center sm:p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] border-2 shadow-2xl sm:rounded-[26px] ${
          isNight
            ? 'border-[#6f523b] bg-[#261c15] text-[#f4e8d6]'
            : 'border-[#c89d6d] bg-[#faf3e3] text-[#382619]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5 ${
            isNight ? 'border-[#4d392a]' : 'border-[#e0ccb0]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b57a29] text-white shadow-2xs">
              <Shirt className="h-4 w-4" strokeWidth={1.8} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-extrabold">
                Kho đồ của {activeCatLabel}
              </h2>
              <button
                type="button"
                onClick={() => setShowEarnTip((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#3d7c57] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-2xs transition hover:bg-[#316647]"
              >
                <Fish className="h-3 w-3" />
                <span>{availableFish} cá</span>
                <HelpCircle className="h-3 w-3 opacity-80" />
              </button>
              {feedbackMsg && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    isNight
                      ? 'bg-[#3b2c20] text-[#ffd98e]'
                      : 'bg-[#fff5df] text-[#6b481b]'
                  }`}
                >
                  {feedbackMsg}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isDuo && (
              <div
                className={`flex rounded-full p-0.5 text-[11px] font-bold ${
                  isNight ? 'bg-[#382a20]' : 'bg-[#efe2cc]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveCatSlot(1)}
                  className={`rounded-full px-2.5 py-1 transition ${
                    activeCatSlot === 1
                      ? 'bg-[#b57a29] text-white shadow-2xs'
                      : 'opacity-75'
                  }`}
                >
                  {catName}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCatSlot(2)}
                  className={`rounded-full px-2.5 py-1 transition ${
                    activeCatSlot === 2
                      ? 'bg-[#3d7c57] text-white shadow-2xs'
                      : 'opacity-75'
                  }`}
                >
                  {partnerCatName}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng kho đồ"
              className={`rounded-full p-1.5 transition ${
                isNight
                  ? 'bg-[#382a20] hover:bg-[#49372a]'
                  : 'bg-[#efe2cc] hover:bg-[#e3d1b3]'
              }`}
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* How to earn fish quick banner */}
        {showEarnTip && (
          <div
            className={`border-b px-4 py-2 text-[11px] font-semibold ${
              isNight
                ? 'border-[#4d392a] bg-[#32251c] text-[#f0dec6]'
                : 'border-[#e0ccb0] bg-[#f4ead8] text-[#523b28]'
            }`}
          >
            Cá thưởng khi dùng sổ: Tặng sẵn <strong>+25🐟</strong> • Check-in{' '}
            <strong>+6🐟</strong> • Đăng ảnh <strong>+8🐟</strong> • Ghi chú /
            Viên nang / Âm thanh <strong>+6🐟</strong> • Xong việc{' '}
            <strong>+5🐟</strong> • Chuỗi ngày <strong>+5🐟/ngày</strong>.
          </div>
        )}

        {/* Body: 2-Column on Desktop, Stacked on Mobile */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* LEFT STAGE: 2.5D Clay 45° Back-View Cat Looking Into Standing Mirror */}
          <div
            className={`flex flex-col justify-between p-4 md:col-span-6 ${
              isNight ? 'bg-[#1f1712]' : 'bg-[#f3e8d6]'
            }`}
          >
            <div
              className={`relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border shadow-xs ${
                isNight ? 'border-[#5a4230]' : 'border-[#d8c1a0]'
              }`}
            >
              <svg
                viewBox="0 0 360 265"
                className="block h-auto w-full select-none"
                role="img"
                aria-label={`${activeCatLabel} đang thử đồ`}
              >
                <defs>
                  <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isNight ? '#2c221b' : '#fbf4e6'}
                    />
                    <stop
                      offset="100%"
                      stopColor={isNight ? '#211914' : '#efe2cc'}
                    />
                  </linearGradient>
                  <linearGradient id="mirror-glass" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isNight ? '#353c4a' : '#f2f7fc'}
                    />
                    <stop
                      offset="55%"
                      stopColor={isNight ? '#2a2f3b' : '#e4eef7'}
                    />
                    <stop
                      offset="100%"
                      stopColor={isNight ? '#23252e' : '#faf5eb'}
                    />
                  </linearGradient>
                  <clipPath id="standing-mirror-clip">
                    <path d="M 190 36 C 190 14, 306 14, 306 36 L 306 196 L 190 196 Z" />
                  </clipPath>
                </defs>

                {/* Cozy Dressing Room Wall & Wooden Floor */}
                <rect x="0" y="0" width="360" height="198" fill="url(#room-wall)" />
                <rect
                  x="0"
                  y="198"
                  width="360"
                  height="67"
                  fill={isNight ? '#2d231c' : '#dcc8ae'}
                />
                <line
                  x1="0"
                  y1="198"
                  x2="360"
                  y2="198"
                  stroke={isNight ? '#46362b' : '#c7af91'}
                  strokeWidth="2"
                />

                {/* Fairy lights preview if unlocked & active */}
                {localDecor.includes('fairy-lights') && (
                  <g>
                    {[28, 72, 116, 160, 204, 248, 292, 332].map((cx, i) => (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={i % 2 === 0 ? 10 : 15}
                        r="4"
                        fill="#ffe58f"
                        stroke="#c99626"
                        strokeWidth="0.9"
                      />
                    ))}
                  </g>
                )}

                {/* Soft Plush Rug Under Cat */}
                <ellipse
                  cx="124"
                  cy="236"
                  rx="82"
                  ry="20"
                  fill={isNight ? '#40342e' : '#efe4d2'}
                  stroke={isNight ? '#57463e' : '#d5c2a8'}
                  strokeWidth="2"
                />

                {/* Mini Wall Boutique Rack + Sculpted 2.5D Room Props */}
                <g transform="translate(22, 36)" opacity="0.88">
                  <line
                    x1="0"
                    y1="0"
                    x2="58"
                    y2="0"
                    stroke="#9c7a58"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="0" r="3" fill="#7a5b3e" />
                  <circle cx="50" cy="0" r="3" fill="#7a5b3e" />
                  <path
                    d="M 29 0 L 29 8 L 17 16 L 41 16 L 29 8"
                    fill="none"
                    stroke="#8c6d4f"
                    strokeWidth="1.6"
                  />
                </g>

                {/* Active Room/Window Props Rendered as Clean 2.5D Clay Shapes */}
                {localDecor.includes('pothos-vine') && (
                  <g transform="translate(30, 82)">
                    <polygon points="-7,-4 7,-4 5,6 -5,6" fill="#b87a52" stroke="#6e4226" strokeWidth="1.2" />
                    <circle cx="-5" cy="-6" r="4.5" fill="#63ad6b" />
                    <circle cx="3" cy="-7" r="5" fill="#74bf7c" />
                    <circle cx="8" cy="4" r="3.5" fill="#63ad6b" />
                  </g>
                )}
                {localDecor.includes('cactus') && (
                  <g transform="translate(56, 82)">
                    <polygon points="-7,0 7,0 5,9 -5,9" fill="#c9744c" stroke="#7d4022" strokeWidth="1.2" />
                    <path d="M -4 0 C -4 -11, 4 -11, 4 0 Z" fill="#5da665" stroke="#316337" strokeWidth="1.2" />
                  </g>
                )}
                {localDecor.includes('wind-chime') && (
                  <g transform="translate(114, 24)">
                    <line x1="0" y1="-8" x2="0" y2="14" stroke="#7a6855" strokeWidth="1.1" />
                    <path d="M -8 0 C -8 -8, 8 -8, 8 0 Z" fill="rgba(186,224,245,0.85)" stroke="#5b8ca8" strokeWidth="1.2" />
                    <rect x="-2" y="9" width="4" height="8" rx="1" fill="#f2b8c6" />
                  </g>
                )}
                {localDecor.includes('books') && (
                  <g transform="translate(32, 190)">
                    <rect x="-12" y="2" width="24" height="5" rx="1.5" fill="#4d7a99" />
                    <rect x="-10" y="-3" width="20" height="5" rx="1.5" fill="#c45b5b" />
                    <rect x="-8" y="-8" width="16" height="5" rx="1.5" fill="#d9a441" />
                  </g>
                )}
                {localDecor.includes('steaming-mug') && (
                  <g transform="translate(58, 189)">
                    <rect x="-6" y="-3" width="12" height="11" rx="2.5" fill="#f5e8d3" stroke="#7a4e30" strokeWidth="1.2" />
                  </g>
                )}
                {localDecor.includes('amber-candle') && (
                  <g transform="translate(334, 190)">
                    <rect x="-6" y="-2" width="12" height="11" rx="2.5" fill="#d99b52" stroke="#7d501d" strokeWidth="1.1" />
                    <circle cx="0" cy="-5" r="2.5" fill="#ffcf5c" />
                  </g>
                )}
                {localDecor.includes('moon-lamp') && (
                  <g transform="translate(334, 166)">
                    <path d="M 4 -8 A 8 8 0 1 0 8 5 A 6.5 6.5 0 1 1 4 -8 Z" fill="#ffe89c" stroke="#b88d28" strokeWidth="1.1" />
                  </g>
                )}

                {/* STANDING ARCH MIRROR */}
                <g transform="skewY(-3) translate(0, 10)">
                  <line
                    x1="186"
                    y1="120"
                    x2="176"
                    y2="212"
                    stroke="#785335"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="310"
                    y1="120"
                    x2="320"
                    y2="212"
                    stroke="#785335"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  <path
                    d="M 183 36 C 183 7, 313 7, 313 36 L 313 203 L 183 203 Z"
                    fill="#8c623e"
                    stroke="#5c3d24"
                    strokeWidth="2.5"
                  />

                  <path
                    d="M 190 36 C 190 14, 306 14, 306 36 L 306 196 L 190 196 Z"
                    fill="url(#mirror-glass)"
                  />

                  <g clipPath="url(#standing-mirror-clip)">
                    <g
                      style={{
                        transform: equipPop ? 'translateY(-3px)' : 'translateY(0)',
                        transition: 'transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }}
                    >
                      <ClayMirrorFrontCatSvg outfit={currentOutfit} />
                    </g>
                    <polygon
                      points="194,18 214,18 190,95 190,62"
                      fill="#ffffff"
                      opacity="0.24"
                    />
                    <polygon
                      points="224,18 233,18 190,132 190,115"
                      fill="#ffffff"
                      opacity="0.14"
                    />
                  </g>

                  <path
                    d="M 190 36 C 190 14, 306 14, 306 36 L 306 196 L 190 196 Z"
                    fill="none"
                    stroke="#dfbe82"
                    strokeWidth="1.5"
                  />
                </g>

                {/* FOREGROUND 2.5D CLAY 45° BACK-VIEW CAT */}
                <g
                  style={{
                    transform: equipPop ? 'translateY(-4px)' : 'translateY(0)',
                    transition: 'transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                >
                  <ClayBack45CatSvg outfit={currentOutfit} />
                </g>
              </svg>
            </div>

            {/* Fur Color & Quick Actions */}
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold opacity-80">Màu lông:</span>
                <div className="flex items-center gap-1.5">
                  {CAT_FUR_SWATCHES.map((sw) => {
                    const selected =
                      (currentOutfit.furHex || '#f5efe6').toLowerCase() ===
                      sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        title={sw.label}
                        onClick={() => {
                          ambientEngine.playPaperUnfurl();
                          applyOutfit({ ...currentOutfit, furHex: sw.hex });
                        }}
                        style={{ backgroundColor: sw.hex }}
                        className={`h-6 w-6 rounded-full border transition ${
                          selected
                            ? 'scale-110 ring-2 ring-[#b57a29] ring-offset-1'
                            : 'border-black/20 opacity-85 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    ambientEngine.playPaperUnfurl();
                    applyOutfit(
                      randomizeCatOutfit(currentOutfit.furHex, unlockedKeys)
                    );
                    flashFeedback('Đã phối ngẫu nhiên ✓');
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#b57a29] py-2 text-xs font-extrabold text-white transition hover:bg-[#99651f]"
                >
                  <Shuffle className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Phối ngẫu nhiên
                </button>
                <button
                  type="button"
                  onClick={() => {
                    ambientEngine.playPaperUnfurl();
                    applyOutfit(
                      activeCatSlot === 1
                        ? { ...DEFAULT_CAT_OUTFIT }
                        : { ...DEFAULT_PARTNER_CAT_OUTFIT }
                    );
                  }}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    isNight
                      ? 'border-[#5a4230] bg-[#36281f] text-[#f4e8d6] hover:bg-[#453428]'
                      : 'border-[#d8c1a0] bg-[#fffaf0] text-[#382619] hover:bg-[#f0e3cd]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Mặc định
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT CLOSET PANEL: Presets + 6 Tabs with 2.5D Garment/Prop Models (No Emoji Icons!) */}
          <div className="flex flex-col p-4 md:col-span-6">
            {/* Curated Outfit Presets */}
            <div className="mb-3">
              <div className="mb-1.5 text-[11px] font-bold opacity-75">
                Bộ phối sẵn ({OUTFIT_PRESETS.length})
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {OUTFIT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                      isNight
                        ? 'border-[#5a4230] bg-[#36281f] text-[#eadbc6] hover:border-[#b57a29]'
                        : 'border-[#d8c1a0] bg-[#fffaf0] text-[#382619] hover:border-[#b57a29]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6 Category Tabs */}
            <div
              className={`mb-2.5 grid grid-cols-3 gap-1 rounded-xl p-1 text-[11px] font-bold sm:grid-cols-6 ${
                isNight ? 'bg-[#36281f]' : 'bg-[#efe2cc]'
              }`}
            >
              {CLOSET_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`rounded-lg py-1.5 text-center transition ${
                    activeSection === tab.id
                      ? 'bg-[#b57a29] text-white shadow-2xs'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeSection !== 'window' ? (
              <>
                {/* Gender / Style Filter */}
                <div className="mb-2.5 flex items-center gap-1">
                  {STYLE_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStyleFilter(f.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                        styleFilter === f.id
                          ? 'bg-[#3d7c57] text-white'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* 2.5D Garment Model Cards Grid */}
                <div className="grid max-h-[305px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                  {visibleWardrobeItems.map((item) => {
                    const key = makeWardrobeItemKey(item.slot, item.id);
                    const isUnlocked = unlockedKeys.has(key);
                    const isEquipped = currentOutfit[item.slot] === item.id;
                    const canAfford = availableFish >= item.costFish;

                    return (
                      <button
                        key={`${item.slot}-${item.id}`}
                        type="button"
                        onClick={() =>
                          handleSelectWardrobeItem(
                            item.slot,
                            item.id,
                            item.label,
                            item.costFish
                          )
                        }
                        className={`group flex flex-col items-center rounded-2xl border p-2 text-center transition ${
                          isEquipped
                            ? isNight
                              ? 'border-[#5aa46d] bg-[#243628] ring-1 ring-[#5aa46d]'
                              : 'border-[#3d7c57] bg-[#eaf6ed] ring-1 ring-[#3d7c57]'
                            : isUnlocked
                              ? isNight
                                ? 'border-[#523d2d] bg-[#32251c] hover:bg-[#3d2d22]'
                                : 'border-[#dec8a8] bg-[#fffaf0] hover:bg-[#f5ebd8]'
                              : canAfford
                                ? isNight
                                  ? 'border-[#7a5b32] bg-[#2e2319] hover:border-[#b57a29]'
                                  : 'border-[#dfc298] bg-[#fdf6e7] hover:border-[#b57a29]'
                                : 'border-current/10 bg-black/5 opacity-60'
                        }`}
                      >
                        <div
                          className={`relative flex w-full items-center justify-center rounded-xl py-1.5 transition-transform group-hover:scale-[1.03] ${
                            isNight ? 'bg-[#221913]/80' : 'bg-[#f4ead8]/85'
                          }`}
                        >
                          <WardrobeItemPreview item={item} />

                          <div className="absolute right-1.5 top-1.5">
                            {isEquipped ? (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#3d7c57] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-2xs">
                                <Check className="h-2.5 w-2.5" />
                              </span>
                            ) : !isUnlocked ? (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#b57a29] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-2xs">
                                {!canAfford && <Lock className="h-2.5 w-2.5" />}
                                {item.costFish}🐟
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <span className="mt-1.5 line-clamp-2 w-full text-[11px] font-bold leading-tight">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              /* WINDOW SILL DECOR SHOP WITH 2.5D PROP MODELS */
              <div className="grid max-h-[330px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                {CAT_DECOR_CATALOG.map((dec) => {
                  const key = makeDecorItemKey(dec.id);
                  const isUnlocked = unlockedKeys.has(key);
                  const isActive = localDecor.includes(dec.id);
                  const canAfford = availableFish >= dec.fishCost;

                  return (
                    <button
                      key={dec.id}
                      type="button"
                      onClick={() =>
                        handleToggleOrBuyWindowDecor(
                          dec.id,
                          dec.label,
                          dec.fishCost
                        )
                      }
                      className={`group flex flex-col items-center rounded-2xl border p-2 text-center transition ${
                        isActive
                          ? isNight
                            ? 'border-[#5aa46d] bg-[#243628] ring-1 ring-[#5aa46d]'
                            : 'border-[#3d7c57] bg-[#eaf6ed] ring-1 ring-[#3d7c57]'
                          : isUnlocked
                            ? isNight
                              ? 'border-[#523d2d] bg-[#32251c] hover:bg-[#3d2d22]'
                              : 'border-[#dec8a8] bg-[#fffaf0] hover:bg-[#f5ebd8]'
                            : canAfford
                              ? isNight
                                ? 'border-[#7a5b32] bg-[#2e2319] hover:border-[#b57a29]'
                                : 'border-[#dfc298] bg-[#fdf6e7] hover:border-[#b57a29]'
                              : 'border-current/10 bg-black/5 opacity-60'
                      }`}
                    >
                      <div
                        className={`relative flex w-full items-center justify-center rounded-xl py-1.5 transition-transform group-hover:scale-[1.03] ${
                          isNight ? 'bg-[#221913]/80' : 'bg-[#f4ead8]/85'
                        }`}
                      >
                        <WindowDecorPreview id={dec.id} />

                        <div className="absolute right-1.5 top-1.5">
                          {isActive ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#3d7c57] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-2xs">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          ) : !isUnlocked ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#b57a29] px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-2xs">
                              {!canAfford && <Lock className="h-2.5 w-2.5" />}
                              {dec.fishCost}🐟
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <span className="mt-1.5 line-clamp-2 w-full text-[11px] font-bold leading-tight">
                        {dec.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
