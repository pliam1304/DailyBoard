'use client';

import React, { useEffect, useState } from 'react';
import { Fish, Heart, MailOpen, Music, Shirt } from 'lucide-react';
import { ambientEngine } from '@/lib/audio';
import {
  DEFAULT_CAT_OUTFIT,
  DEFAULT_PARTNER_CAT_OUTFIT,
  getClosetUnlockState,
  getWardrobeItem,
} from '@/lib/catWardrobe';
import { toLocalDateKey } from '@/lib/date';
import { getDailyCatFortune } from '@/lib/prompts';
import {
  getMemberHeart,
  getMemberNickname,
  HEART_BADGE_META,
  isSharedDuo,
} from '@/lib/sharing';
import { MOOD_META, WEATHER_META } from '@/components/decor/ScrapbookDecor';
import { ClayMirrorFrontCatSvg } from './CatClosetArtwork';
import type {
  BoardSharingState,
  CatDecorId,
  CatMood,
  CatOutfit,
  CatStyle,
  ThemeMode,
  WeatherType,
} from '@/types/catyboard';

export const DESK_TREATS: { emoji: string; label: string }[] = [
  { emoji: '☕', label: 'Ly cà phê ấm' },
  { emoji: '🧋', label: 'Trà sữa' },
  { emoji: '🍰', label: 'Bánh ngọt' },
  { emoji: '🌷', label: 'Nhành hoa nhỏ' },
];

interface CatCompanionProps {
  catName: string;
  partnerCatName?: string;
  catStyle: CatStyle;
  mood: CatMood;
  weather: WeatherType;
  theme: ThemeMode;
  entryDate?: string;
  isPlayingMusic: boolean;
  completedCount: number;
  totalCount: number;
  fishPoints?: number;
  activeDecor?: CatDecorId[];
  outfit1?: CatOutfit;
  outfit2?: CatOutfit;
  onOpenWardrobe?: (initialSection?: 'body' | 'window') => void;
  sharing?: BoardSharingState;
  partnerOnline?: boolean;
  onSendHeartPing?: () => void;
  deskTreat?: { emoji: string; label: string; fromNickname?: string } | null;
  onPlaceDeskTreat?: (treat: { emoji: string; label: string }) => void;
  onChangeMood: (mood: CatMood) => void;
  onChangeWeather: (weather: WeatherType) => void;
  compact?: boolean;
}

function CozyCatSvg({
  catStyle,
  mood,
  isPlayingMusic,
  scarfColor,
  headphoneColor,
  width,
  height,
  furColor = '#f5efe6',
  wearBeanie = false,
  outfit,
}: {
  catStyle: CatStyle;
  mood: CatMood;
  isPlayingMusic: boolean;
  scarfColor: string;
  headphoneColor: string;
  width: number;
  height: number;
  furColor?: string;
  wearBeanie?: boolean;
  outfit?: CatOutfit;
}) {
  const effectiveFur = outfit?.furHex || furColor;
  const isDarkFur = effectiveFur.toLowerCase() === '#3d3c42';
  const featureHex = isDarkFur ? '#f5efe6' : '#423022';

  const headItem =
    outfit && outfit.head !== 'none'
      ? getWardrobeItem('head', outfit.head)
      : undefined;
  const faceItem =
    outfit && outfit.face !== 'none'
      ? getWardrobeItem('face', outfit.face)
      : undefined;
  const bodyItem =
    outfit && outfit.body !== 'none'
      ? getWardrobeItem('body', outfit.body)
      : undefined;
  const neckItem =
    outfit && outfit.neck !== 'none'
      ? getWardrobeItem('neck', outfit.neck)
      : undefined;

  const showHeadphones = isPlayingMusic || outfit?.head === 'headphones';
  const showBeanie =
    (wearBeanie && (!outfit || outfit.head === 'none')) ||
    outfit?.head === 'beanie';

  if (catStyle === 'pixel') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 32 28"
        shapeRendering="crispEdges"
        className="animate-float-slow drop-shadow-xs transition-transform group-hover:scale-105"
      >
        <rect x="6" y="4" width="4" height="4" fill={effectiveFur} />
        <rect x="20" y="4" width="4" height="4" fill={effectiveFur} />
        <rect x="6" y="8" width="18" height="12" fill={effectiveFur} />
        <rect x="4" y="10" width="2" height="8" fill={effectiveFur} />
        <rect x="24" y="10" width="2" height="8" fill={effectiveFur} />
        <rect
          x="8"
          y="20"
          width="14"
          height="6"
          fill={bodyItem ? bodyItem.primaryHex : '#f3e5d0'}
        />
        {neckItem && (
          <rect x="8" y="19" width="14" height="2" fill={neckItem.primaryHex} />
        )}
        <rect x="8" y="6" width="2" height="2" fill="#f4b6bd" />
        <rect x="20" y="6" width="2" height="2" fill="#f4b6bd" />
        {mood === 'sleepy' ? (
          <>
            <rect x="9" y="12" width="4" height="1" fill={featureHex} />
            <rect x="17" y="12" width="4" height="1" fill={featureHex} />
          </>
        ) : (
          <>
            <rect x="10" y="11" width="2" height="3" fill={featureHex} />
            <rect x="18" y="11" width="2" height="3" fill={featureHex} />
          </>
        )}
        {faceItem && (
          <>
            <rect x="9" y="10" width="5" height="4" fill="none" stroke={faceItem.primaryHex} strokeWidth="1" />
            <rect x="16" y="10" width="5" height="4" fill="none" stroke={faceItem.primaryHex} strokeWidth="1" />
          </>
        )}
        <rect x="8" y="14" width="2" height="1" fill="#f4a8b2" />
        <rect x="20" y="14" width="2" height="1" fill="#f4a8b2" />
        <rect x="14" y="14" width="2" height="2" fill={featureHex} />
        <rect x="25" y="18" width="4" height="2" fill={effectiveFur} />
        <rect x="27" y="15" width="2" height="3" fill={effectiveFur} />
        {headItem && headItem.id !== 'headphones' && (
          <rect x="7" y="2" width="16" height="3" fill={headItem.primaryHex} />
        )}
        {showHeadphones && (
          <>
            <rect x="4" y="9" width="2" height="6" fill={headphoneColor} />
            <rect x="24" y="9" width="2" height="6" fill={headphoneColor} />
            <rect x="6" y="3" width="18" height="2" fill={headphoneColor} />
          </>
        )}
      </svg>
    );
  }

  const resolvedOutfit: CatOutfit = {
    head: showBeanie ? 'beanie' : outfit?.head || 'none',
    face: outfit?.face || 'none',
    body: outfit?.body || 'none',
    neck:
      outfit?.neck && outfit.neck !== 'none'
        ? outfit.neck
        : catStyle !== 'doodle' && (!outfit || outfit.body === 'none')
          ? 'red-scarf'
          : 'none',
    prop: outfit?.prop || 'none',
    furHex: effectiveFur,
  };

  void scarfColor;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 132 114"
      className="animate-float-slow drop-shadow-xs transition-transform group-hover:scale-105 overflow-visible"
    >
      <ClayMirrorFrontCatSvg
        outfit={resolvedOutfit}
        mood={mood}
        forceHeadphones={isPlayingMusic}
        transform="translate(66, 54)"
      />
    </svg>
  );
}

export function CatCompanion({
  catName,
  partnerCatName = 'Latte',
  catStyle,
  mood,
  weather,
  theme,
  entryDate,
  isPlayingMusic,
  completedCount,
  totalCount,
  fishPoints = 0,
  activeDecor = [],
  outfit1 = DEFAULT_CAT_OUTFIT,
  outfit2 = DEFAULT_PARTNER_CAT_OUTFIT,
  onOpenWardrobe,
  sharing,
  partnerOnline = false,
  onSendHeartPing,
  deskTreat,
  onPlaceDeskTreat,
  onChangeMood,
  onChangeWeather,
  compact = false,
}: CatCompanionProps) {
  const [hearts, setHearts] = useState<number[]>([]);
  const [bubble, setBubble] = useState<string | null>(null);
  const [fortuneOpen, setFortuneOpen] = useState(false);
  const [fortuneOpenedToday, setFortuneOpenedToday] = useState(false);
  const [isSunsetHour, setIsSunsetHour] = useState(false);

  const dateKey = entryDate || toLocalDateKey();
  const dailyFortune = getDailyCatFortune(dateKey);
  const { availableFish } = getClosetUnlockState({ activeDecor }, fishPoints);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const h = new Date().getHours();
    setIsSunsetHour(h >= 16 && h < 19);
    const key = `nhatki_fortune_${dateKey}`;
    setFortuneOpenedToday(window.localStorage.getItem(key) === '1');
  }, [dateKey]);

  const handleOpenFortune = () => {
    ambientEngine.playPurrChime();
    setFortuneOpen((v) => !v);
    if (!fortuneOpenedToday && typeof window !== 'undefined') {
      window.localStorage.setItem(`nhatki_fortune_${dateKey}`, '1');
      setFortuneOpenedToday(true);
    }
  };

  const isNight = theme === 'cozy-night';
  const showRain = weather === 'rainy' || isNight;
  const isDuo = sharing ? isSharedDuo(sharing) : false;

  const ownerNick = sharing ? getMemberNickname(sharing, 'owner') : 'Bạn 1';
  const partnerNick = sharing ? getMemberNickname(sharing, 'partner') : 'Bạn 2';
  const ownerHeart = sharing ? getMemberHeart(sharing, 'owner') : 'sky';
  const partnerHeart = sharing ? getMemberHeart(sharing, 'partner') : 'sage';

  const petCat = () => {
    ambientEngine.playPurrChime();
    const id = Date.now();
    setHearts((prev) => [...prev.slice(-3), id]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item !== id));
    }, 1100);

    const messages = isDuo
      ? [
          `${catName} & ${partnerCatName}: Chúc ${ownerNick} và ${partnerNick} một ngày thật êm ♡`,
          `${catName}: Ghé kho đồ chọn áo đôi cho tụi mình nha!`,
          `${partnerCatName}: Gừ gừ... ngồi nghe nhạc chung nào~`,
        ]
      : [
          `${catName}: Meow~ Hôm nay bạn vất vả rồi ♡`,
          `${catName}: Bóc mẩu giấy hôm nay chưa nè?`,
          completedCount > 0
            ? `${catName}: Đã xong ${completedCount} việc rồi, giỏi quá!`
            : `${catName}: Ghé kho đồ thử mũ mới cho mình nhé~`,
        ];
    setBubble(messages[Math.floor(Math.random() * messages.length)]);
    setTimeout(() => setBubble(null), 3200);
  };

  const hasWindowProps =
    Boolean(deskTreat) ||
    activeDecor.includes('cactus') ||
    activeDecor.includes('steaming-mug') ||
    activeDecor.includes('books') ||
    activeDecor.includes('pothos-vine') ||
    activeDecor.includes('amber-candle') ||
    activeDecor.includes('wind-chime') ||
    activeDecor.includes('moon-lamp');

  /* Sleek Mobile Compact Mode */
  if (compact) {
    return (
      <div
        className={`stationery-card relative overflow-hidden rounded-2xl border p-3 transition-colors ${
          isNight
            ? 'border-[#614835] bg-[#2c2119]/95 text-[#f4e8d6]'
            : 'border-[#c89d6d] bg-[#fbf5e9] text-[#382619]'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={petCat}
              title={`Chạm để vuốt ve ${catName}`}
              className={`group relative flex shrink-0 items-end justify-center overflow-hidden rounded-xl border px-2 pt-1.5 transition ${
                isNight
                  ? 'border-[#5a4230] bg-gradient-to-b from-[#1a2338] to-[#342c3b]'
                  : weather === 'rainy'
                    ? 'border-[#b9cfdf] bg-gradient-to-b from-[#bfd5e6] to-[#edf3f7]'
                    : 'border-[#bdd9eb] bg-gradient-to-b from-[#98ccf0] via-[#d7ecfa] to-[#f7efe0]'
              }`}
            >
              {hearts.map((h) => (
                <span
                  key={h}
                  className="pointer-events-none absolute top-0.5 right-1 animate-bounce text-xs text-[#ef7b8d]"
                >
                  ♡
                </span>
              ))}
              <CozyCatSvg
                catStyle={catStyle}
                mood={mood}
                isPlayingMusic={isPlayingMusic}
                scarfColor={HEART_BADGE_META[ownerHeart].hex}
                headphoneColor="#74b3e5"
                width={isDuo ? 54 : 64}
                height={isDuo ? 46 : 54}
                furColor="#f5efe6"
                wearBeanie={activeDecor.includes('cozy-beanie')}
                outfit={outfit1}
              />
              {isDuo && (
                <CozyCatSvg
                  catStyle={catStyle}
                  mood={mood}
                  isPlayingMusic={isPlayingMusic}
                  scarfColor={HEART_BADGE_META[partnerHeart].hex}
                  headphoneColor="#8dc99d"
                  width={50}
                  height={44}
                  furColor="#f2c089"
                  wearBeanie={activeDecor.includes('cozy-beanie')}
                  outfit={outfit2}
                />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-extrabold">
                  {isDuo ? `${catName} & ${partnerCatName}` : catName}
                </span>
                {isDuo && partnerOnline && (
                  <span
                    title="Đang online cùng nhau"
                    className="h-2 w-2 shrink-0 rounded-full bg-[#3d7c57]"
                  />
                )}
              </div>
              <p
                className={`truncate text-xs ${
                  isNight ? 'text-[#cdb9a2]' : 'text-[#6b5340]'
                }`}
              >
                {bubble ||
                  (totalCount > 0
                    ? `Hoàn thành ${completedCount}/${totalCount} lịch hẹn hôm nay`
                    : `${MOOD_META[mood].emoji} ${MOOD_META[mood].label} • ${WEATHER_META[weather].emoji} ${WEATHER_META[weather].label}`)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenFortune}
              title={`Lời nhắn hôm nay từ ${catName}`}
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isNight
                  ? 'border-[#5a4230] bg-[#36281f] text-[#f4e8d6]'
                  : 'border-[#dfc8a8] bg-[#f4ead8] text-[#553e2c]'
              }`}
            >
              <MailOpen className="h-4 w-4 text-[#b57a29]" strokeWidth={1.75} />
              {!fortuneOpenedToday && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#b57a29]" />
              )}
            </button>

            {onOpenWardrobe && (
              <button
                type="button"
                onClick={() => onOpenWardrobe('body')}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#b57a29] px-3 text-xs font-extrabold text-white shadow-2xs transition hover:bg-[#99651f] focus:outline-none"
              >
                <Shirt className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Kho đồ · {availableFish}🐟</span>
              </button>
            )}
          </div>
        </div>

        {fortuneOpen && (
          <div
            onClick={() => setFortuneOpen(false)}
            className={`mt-2.5 cursor-pointer rounded-xl border border-dashed p-2.5 text-xs ${
              isNight
                ? 'border-[#7c5d43] bg-[#36281f] text-[#f5e9d7]'
                : 'border-[#c89d6d] bg-[#fffaf0] text-[#382619]'
            }`}
          >
            <p className="font-bold leading-relaxed">“{dailyFortune.quote}”</p>
            <p className="mt-0.5 text-[11px] opacity-80">
              {dailyFortune.microHint}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`stationery-card relative overflow-hidden rounded-3xl border p-4 transition-all ${
        isNight
          ? 'border-[#6f523b] bg-[#2c2119]/95 text-[#f4e8d6]'
          : 'border-[#c69d70] bg-[#fbf5e9] text-[#382619]'
      }`}
    >
      {/* Window backdrop behind the cat(s) */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-3 transition-colors ${
          isNight
            ? 'border-[#5a4230] bg-gradient-to-b from-[#1a2338] via-[#26324d] to-[#3a3242]'
            : weather === 'rainy'
              ? 'border-[#b9cfdf] bg-gradient-to-b from-[#a8c2d8] via-[#cbe0ee] to-[#e9f1f5]'
              : isSunsetHour
                ? 'border-[#e3b996] bg-gradient-to-b from-[#e89973] via-[#f5c79c] to-[#f8ebd7]'
                : 'border-[#bdd9eb] bg-gradient-to-b from-[#89c4ee] via-[#c6e6fa] to-[#f4efe4]'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 rounded-2xl border-[3px] border-white/25" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] bg-white/25" />

        {/* Unlocked Fairy Lights across window top */}
        {activeDecor.includes('fairy-lights') && (
          <div className="pointer-events-none absolute inset-x-2 top-1 z-20 flex justify-around">
            {[0, 1, 2, 3, 4, 5, 6].map((dot) => (
              <span
                key={dot}
                className="h-2.5 w-2.5 rounded-full bg-[#ffe691] shadow-[0_0_10px_rgba(255,224,112,0.95)]"
                style={{
                  transform: `translateY(${dot % 2 === 0 ? 2 : 6}px)`,
                }}
              />
            ))}
          </div>
        )}

        {/* Wind chime / Hanging pothos on top-left */}
        <div className="pointer-events-none absolute left-3 top-2 z-20 flex items-center gap-1 text-sm">
          {activeDecor.includes('pothos-vine') && <span>🪴</span>}
          {activeDecor.includes('wind-chime') && <span>🎐</span>}
        </div>

        {isNight || weather === 'starry' ? (
          <>
            <div className="absolute right-4 top-3 h-7 w-7 rounded-full bg-[#ffe89e] shadow-[0_0_18px_rgba(255,232,158,0.85)]" />
            <div className="absolute left-6 top-4 h-1.5 w-1.5 rounded-full bg-white/90" />
            <div className="absolute left-14 top-8 h-1 w-1 rounded-full bg-white/75" />
            <div className="absolute right-16 top-6 h-1.5 w-1.5 rounded-full bg-white/80" />
          </>
        ) : (
          <>
            <div className="absolute right-4 top-3 h-8 w-8 rounded-full bg-[#fff1a8] shadow-[0_0_20px_rgba(255,235,140,0.8)]" />
            <div className="absolute left-4 top-4 h-4 w-12 rounded-full bg-white/70 blur-[0.5px]" />
            <div className="absolute left-10 top-6 h-3 w-10 rounded-full bg-white/60" />
          </>
        )}

        {showRain && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[12, 28, 44, 62, 78, 90].map((leftPct, i) => (
              <div
                key={leftPct}
                className="rain-streak absolute top-0 h-6 w-[1.5px] rounded-full bg-white/50"
                style={{ left: `${leftPct}%`, animationDelay: `${i * 0.22}s` }}
              />
            ))}
          </div>
        )}

        {/* Interactive 1-Cat (Solo) or 2-Cats (Duo) Scene */}
        <div className="relative z-10 flex items-end justify-between pt-3">
          <div className="flex flex-col items-start gap-1">
            <button
              type="button"
              onClick={petCat}
              title={
                isDuo
                  ? `Chạm để vuốt ve ${catName} & ${partnerCatName}`
                  : `Chạm để vuốt ve ${catName}`
              }
              className="group relative flex items-end focus:outline-none"
            >
              {hearts.map((h) => (
                <span
                  key={h}
                  className="pointer-events-none -top-3 left-10 absolute animate-bounce text-base text-[#ef7b8d]"
                >
                  ♡
                </span>
              ))}

              <CozyCatSvg
                catStyle={catStyle}
                mood={mood}
                isPlayingMusic={isPlayingMusic}
                scarfColor={HEART_BADGE_META[ownerHeart].hex}
                headphoneColor="#74b3e5"
                width={isDuo ? 86 : 108}
                height={isDuo ? 74 : 92}
                furColor="#f5efe6"
                wearBeanie={activeDecor.includes('cozy-beanie')}
                outfit={outfit1}
              />

              {isDuo && (
                <>
                  <span className="mb-10 -mx-2 text-sm text-[#e87989] animate-pulse">
                    ♡
                  </span>
                  <CozyCatSvg
                    catStyle={catStyle}
                    mood={mood}
                    isPlayingMusic={isPlayingMusic}
                    scarfColor={HEART_BADGE_META[partnerHeart].hex}
                    headphoneColor="#8dc99d"
                    width={82}
                    height={70}
                    furColor="#f2c089"
                    wearBeanie={activeDecor.includes('cozy-beanie')}
                    outfit={outfit2}
                  />
                </>
              )}
            </button>
          </div>

          {/* Sill Props + Kho đồ CTA + Status badge */}
          <div className="flex flex-col items-end gap-1.5 pb-1">
            {hasWindowProps && (
              <button
                type="button"
                onClick={() => onOpenWardrobe?.('window')}
                title="Mở góc cửa sổ trong Kho đồ"
                className="flex items-center gap-1 rounded-full bg-[#fffaf0]/90 px-2.5 py-0.5 text-sm shadow-2xs transition hover:scale-105"
              >
                {deskTreat && (
                  <span
                    title={
                      deskTreat.fromNickname
                        ? `${deskTreat.label} từ ${deskTreat.fromNickname}`
                        : deskTreat.label
                    }
                    className="animate-bounce"
                  >
                    {deskTreat.emoji}
                  </span>
                )}
                {activeDecor.includes('steaming-mug') && (
                  <span title="Ly cà phê ấm">☕</span>
                )}
                {activeDecor.includes('cactus') && (
                  <span title="Chậu xương rồng">🌵</span>
                )}
                {activeDecor.includes('books') && (
                  <span title="Chồng sách lofi">📚</span>
                )}
                {activeDecor.includes('amber-candle') && (
                  <span title="Nến thơm hổ phách">🕯️</span>
                )}
                {activeDecor.includes('moon-lamp') && (
                  <span title="Đèn ngủ mặt trăng">🌙</span>
                )}
              </button>
            )}

            {isDuo && partnerOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2f6e44] px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#8cf0a8]" />
                Đang online cùng nhau
              </span>
            )}

            {isPlayingMusic && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#3a75a8] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                <Music className="h-3 w-3" strokeWidth={1.75} /> Đang nghe nhạc
              </span>
            )}

            <div className="rounded-xl border border-[#dfcba9] bg-[#fffaf0] px-2.5 py-1.5 text-right text-xs text-[#382619] shadow-xs">
              <div className="font-extrabold">
                {isDuo ? `${catName} & ${partnerCatName}` : catName}
              </div>
              <div className="text-[10px] font-medium text-[#6b5340]">
                {isDuo
                  ? `${HEART_BADGE_META[ownerHeart].emoji} ${ownerNick} • ${HEART_BADGE_META[partnerHeart].emoji} ${partnerNick}`
                  : totalCount > 0
                    ? `Xong ${completedCount}/${totalCount} việc`
                    : 'Chạm mèo để nựng'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {onOpenWardrobe && (
                <button
                  type="button"
                  onClick={() => onOpenWardrobe('body')}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#b57a29] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-2xs transition hover:bg-[#99651f] focus:outline-none"
                >
                  <Shirt className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                  <span>Kho đồ · {availableFish}🐟</span>
                </button>
              )}
              {isDuo && onSendHeartPing && (
                <button
                  type="button"
                  onClick={onSendHeartPing}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#c45b6d] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-2xs transition hover:bg-[#ad4c5d] focus:outline-none"
                >
                  <Heart className="h-3 w-3 shrink-0" strokeWidth={1.85} />
                  <span>Gửi</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {bubble && (
        <div
          className={`mt-2.5 rounded-2xl border px-3 py-1.5 text-xs font-semibold ${
            isNight
              ? 'border-[#5a4230] bg-[#36281f] text-[#f4e8d6]'
              : 'border-[#dfc8a6] bg-[#fffaf0] text-[#382619]'
          }`}
        >
          {bubble}
        </div>
      )}

      {/* Daily Fortune Slip */}
      <div className="mt-2.5">
        {!fortuneOpen ? (
          <button
            type="button"
            onClick={handleOpenFortune}
            className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-bold transition ${
              !fortuneOpenedToday
                ? 'border-[#d6a360] bg-[#fff5df] text-[#5b3b18] shadow-2xs hover:bg-[#fdedca]'
                : isNight
                  ? 'border-[#5a4230] bg-[#36281f] text-[#e7d6c1]'
                  : 'border-[#e4d2b6] bg-[#f7efe0] text-[#553e2c]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <MailOpen
                className="h-3.5 w-3.5 shrink-0 text-[#b57a29]"
                strokeWidth={1.75}
              />
              <span>
                {!fortuneOpenedToday
                  ? `Lời nhắn hôm nay từ ${catName}`
                  : `Xem lại lời nhắn từ ${catName}`}
              </span>
            </span>
            {!fortuneOpenedToday && (
              <span className="shrink-0 rounded-full bg-[#b57a29] px-2 py-0.5 text-[10px] font-extrabold text-white">
                Mới
              </span>
            )}
          </button>
        ) : (
          <div
            onClick={() => setFortuneOpen(false)}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-3 text-xs transition ${
              isNight
                ? 'border-[#7c5d43] bg-[#36281f] text-[#f5e9d7]'
                : 'border-[#c89d6d] bg-[#fffaf0] text-[#382619]'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase text-[#b57a29]">
              <span>{catName} nhắn hôm nay</span>
              <span className="opacity-65">Đóng</span>
            </div>
            <p className="mt-1 font-bold leading-relaxed">
              “{dailyFortune.quote}”
            </p>
            <p className="mt-1 text-[11px] opacity-80">
              {dailyFortune.microHint}
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(MOOD_META) as CatMood[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChangeMood(m)}
              className={`rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                mood === m
                  ? `${MOOD_META[m].badgeBg} border-transparent shadow-2xs`
                  : isNight
                    ? 'border-[#5a4332] bg-[#3b2d22] text-[#f0e3d0] hover:bg-[#49372a]'
                    : 'border-[#e2cfb3] bg-[#f4ead8] text-[#4b3525] hover:bg-[#ece0c9]'
              }`}
            >
              {MOOD_META[m].emoji} {MOOD_META[m].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(WEATHER_META) as WeatherType[]).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChangeWeather(w)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                  weather === w
                    ? 'border-transparent bg-[#3a75a8] text-white shadow-2xs'
                    : isNight
                      ? 'border-[#543f2f] bg-[#382a20] text-[#e6d7c3] hover:bg-[#453428]'
                      : 'border-[#e2cfb3] bg-[#f4ead8] text-[#553e2c] hover:bg-[#ece0c9]'
                }`}
              >
                {WEATHER_META[w].emoji} {WEATHER_META[w].label}
              </button>
            ))}
          </div>

          {onOpenWardrobe && (
            <button
              type="button"
              onClick={() => onOpenWardrobe('window')}
              className="inline-flex items-center gap-1 rounded-full bg-[#3d7c57] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-2xs hover:bg-[#316647]"
            >
              <Fish className="h-3 w-3" strokeWidth={1.75} /> Cửa sổ & Kho đồ
            </button>
          )}
        </div>

        {onPlaceDeskTreat && (
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 text-[11px]">
            <span className="font-bold opacity-75">
              {isDuo ? 'Gửi lên cửa sổ chung:' : 'Đặt lên bệ cửa sổ:'}
            </span>
            <div className="flex items-center gap-1">
              {DESK_TREATS.map((tr) => (
                <button
                  key={tr.emoji}
                  type="button"
                  title={tr.label}
                  onClick={() => onPlaceDeskTreat(tr)}
                  className={`rounded-full border px-2 py-0.5 text-xs transition hover:scale-110 ${
                    deskTreat?.emoji === tr.emoji
                      ? 'border-[#b57a29] bg-[#fff3d6]'
                      : isNight
                        ? 'border-[#5a4230] bg-[#36281f]'
                        : 'border-[#e2cfb3] bg-[#fffaf0]'
                  }`}
                >
                  {tr.emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
