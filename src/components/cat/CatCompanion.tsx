'use client';

import React, { useEffect, useState } from 'react';
import { Fish, Heart, MailOpen, Music, Shirt } from 'lucide-react';
import { ambientEngine } from '@/lib/audio';
import {
  DEFAULT_CAT_OUTFIT,
  DEFAULT_PARTNER_CAT_OUTFIT,
  getWardrobeItem,
} from '@/lib/catWardrobe';
import { toLocalDateKey } from '@/lib/date';
import { getDailyCatFortune } from '@/lib/prompts';
import { CAT_DECOR_CATALOG } from '@/lib/search';
import {
  getMemberHeart,
  getMemberNickname,
  HEART_BADGE_META,
  isSharedDuo,
} from '@/lib/sharing';
import { MOOD_META, WEATHER_META } from '@/components/decor/ScrapbookDecor';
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
  onOpenWardrobe?: () => void;
  onToggleDecor?: (decorId: CatDecorId) => void;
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
  const strokeHex = isDarkFur ? '#1e1b18' : '#423022';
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
  const propItem =
    outfit && outfit.prop !== 'none'
      ? getWardrobeItem('prop', outfit.prop)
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

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 112"
      className="animate-float-slow drop-shadow-xs transition-transform group-hover:scale-105"
    >
      {/* Angel wings prop behind cat */}
      {outfit?.prop === 'angel-wings' && (
        <g opacity="0.92">
          <path
            d="M36 74 C14 64 12 86 34 88 Z"
            fill="#ffffff"
            stroke="#c7d6e6"
            strokeWidth="2"
          />
          <path
            d="M93 74 C115 64 117 86 95 88 Z"
            fill="#ffffff"
            stroke="#c7d6e6"
            strokeWidth="2"
          />
        </g>
      )}

      <path
        d="M102 88 C122 86 128 66 118 58"
        fill="none"
        stroke={strokeHex}
        strokeWidth="4"
        strokeLinecap="round"
        className="cat-tail"
      />
      {showHeadphones && (
        <path
          d="M32 52 C32 16 96 16 96 52"
          fill="none"
          stroke={headItem?.secondaryHex || headphoneColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      <path
        d="M34 94 C32 66 36 44 43 32 L54 44 C61 42 68 42 75 44 L86 32 C93 44 97 66 95 94 Z"
        fill={effectiveFur}
        stroke={strokeHex}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Body outfit overlay */}
      {bodyItem && (
        <g>
          <path
            d="M35 76 Q64.5 81 94 76 L95 94 L34 94 Z"
            fill={bodyItem.primaryHex}
            stroke={strokeHex}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {bodyItem.secondaryHex && (
            <path
              d="M54 78 L64.5 88 L75 78"
              fill="none"
              stroke={bodyItem.secondaryHex}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      )}

      <path d="M44 37 L48 44 L41 44 Z" fill="#f3b6bc" opacity="0.85" />
      <path d="M84 37 L87 44 L80 44 Z" fill="#f3b6bc" opacity="0.85" />

      {showHeadphones && (
        <>
          <rect
            x="26"
            y="47"
            width="10"
            height="18"
            rx="5"
            fill={headItem?.secondaryHex || headphoneColor}
            stroke={strokeHex}
            strokeWidth="2.4"
          />
          <rect
            x="92"
            y="47"
            width="10"
            height="18"
            rx="5"
            fill={headItem?.secondaryHex || headphoneColor}
            stroke={strokeHex}
            strokeWidth="2.4"
          />
        </>
      )}

      {mood === 'sleepy' ? (
        <>
          <path
            d="M48 59 Q53 63 58 59"
            fill="none"
            stroke={featureHex}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M71 59 Q76 63 81 59"
            fill="none"
            stroke={featureHex}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      ) : mood === 'happy' || mood === 'love' ? (
        <>
          <path
            d="M48 60 Q53 54 58 60"
            fill="none"
            stroke={featureHex}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M71 60 Q76 54 81 60"
            fill="none"
            stroke={featureHex}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="53" cy="59" r="3" fill={featureHex} />
          <circle cx="76" cy="59" r="3" fill={featureHex} />
          <circle
            cx="54"
            cy="58"
            r="1"
            fill={isDarkFur ? '#3d3c42' : '#ffffff'}
          />
          <circle
            cx="77"
            cy="58"
            r="1"
            fill={isDarkFur ? '#3d3c42' : '#ffffff'}
          />
        </>
      )}

      {/* Face Accessories */}
      {outfit?.face === 'round-glasses' && (
        <g stroke="#594433" strokeWidth="2" fill="rgba(255,255,255,0.2)">
          <circle cx="53" cy="59" r="6.5" />
          <circle cx="76" cy="59" r="6.5" />
          <line x1="59.5" y1="59" x2="69.5" y2="59" />
        </g>
      )}
      {outfit?.face === 'sunglasses' && (
        <g>
          <rect x="45" y="54" width="16" height="9" rx="3" fill="#242429" stroke="#d4af37" strokeWidth="1.5" />
          <rect x="68" y="54" width="16" height="9" rx="3" fill="#242429" stroke="#d4af37" strokeWidth="1.5" />
          <line x1="61" y1="57" x2="68" y2="57" stroke="#d4af37" strokeWidth="1.8" />
        </g>
      )}
      {outfit?.face === 'heart-glasses' && (
        <g fill="rgba(227,107,132,0.45)" stroke="#d14b68" strokeWidth="1.8">
          <circle cx="53" cy="59" r="6" />
          <circle cx="76" cy="59" r="6" />
          <line x1="59" y1="59" x2="70" y2="59" />
        </g>
      )}
      {outfit?.face === 'monocle' && (
        <circle cx="76" cy="59" r="6.5" fill="rgba(255,255,255,0.22)" stroke="#d9a441" strokeWidth="2" />
      )}
      {outfit?.face === 'bandaid' && (
        <rect x="74" y="63" width="10" height="4.5" rx="2" transform="rotate(-14 79 65)" fill="#e8c39e" stroke="#8a6240" strokeWidth="1.2" />
      )}
      {outfit?.face === 'star-cheek' && (
        <circle cx="83" cy="65" r="3.2" fill="#f2c44e" />
      )}

      <ellipse
        cx="46"
        cy="65"
        rx={outfit?.face === 'blush-cheeks' ? '6' : '4.5'}
        ry={outfit?.face === 'blush-cheeks' ? '3.4' : '2.5'}
        fill="#f4b2b9"
        opacity="0.85"
      />
      <ellipse
        cx="83"
        cy="65"
        rx={outfit?.face === 'blush-cheeks' ? '6' : '4.5'}
        ry={outfit?.face === 'blush-cheeks' ? '3.4' : '2.5'}
        fill="#f4b2b9"
        opacity="0.85"
      />
      <path
        d="M61 64 Q64.5 68 68 64"
        fill="none"
        stroke={featureHex}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M64.5 66 Q61 71 57 69 M64.5 66 Q68 71 72 69"
        fill="none"
        stroke={featureHex}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M28 58 L41 61 M27 65 L40 65 M101 58 L88 61 M102 65 L89 65"
        stroke={strokeHex}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Neck / Scarf */}
      {(neckItem || catStyle !== 'doodle') && (
        <g>
          <path
            d="M42 75 Q64.5 82 87 75 L85 81 Q64.5 87 44 81 Z"
            fill={neckItem ? neckItem.primaryHex : scarfColor}
            stroke={strokeHex}
            strokeWidth="2"
          />
          {outfit?.neck === 'gold-bell' && (
            <circle cx="64.5" cy="83" r="3.8" fill="#f2c14e" stroke={strokeHex} strokeWidth="1.5" />
          )}
          {outfit?.neck === 'bowtie' && (
            <path d="M58 78 L71 84 L71 78 L58 84 Z" fill="#b84b5c" stroke={strokeHex} strokeWidth="1.4" />
          )}
        </g>
      )}

      {/* Headwear */}
      {showBeanie && (
        <g>
          <path
            d="M44 42 C46 24 83 24 85 42 Z"
            fill={headItem?.primaryHex || '#d4727e'}
            stroke={strokeHex}
            strokeWidth="2.2"
          />
          <rect
            x="42"
            y="39"
            width="45"
            height="7"
            rx="3.5"
            fill={headItem?.secondaryHex || '#f4d092'}
            stroke={strokeHex}
            strokeWidth="1.8"
          />
          <circle cx="64.5" cy="23" r="4.5" fill="#fffaf0" stroke={strokeHex} strokeWidth="1.8" />
        </g>
      )}
      {outfit?.head === 'beret' && (
        <ellipse cx="66" cy="34" rx="22" ry="8" transform="rotate(-8 66 34)" fill="#b85d43" stroke={strokeHex} strokeWidth="2" />
      )}
      {outfit?.head === 'cap' && (
        <g>
          <path d="M44 40 C46 25 83 25 85 40 Z" fill="#3d6b8c" stroke={strokeHex} strokeWidth="2" />
          <path d="M62 39 L97 42 L84 44 Z" fill="#25445c" stroke={strokeHex} strokeWidth="1.8" />
        </g>
      )}
      {outfit?.head === 'crown' && (
        <path
          d="M50 40 L48 25 L58 33 L64.5 22 L71 33 L81 25 L79 40 Z"
          fill="#f0c24f"
          stroke={strokeHex}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {outfit?.head === 'ribbon' && (
        <g>
          <path d="M53 36 L43 29 L45 41 Z M53 36 L63 29 L61 41 Z" fill="#e07a8c" stroke={strokeHex} strokeWidth="1.6" />
          <circle cx="53" cy="36" r="3" fill="#b34b5e" />
        </g>
      )}
      {outfit?.head === 'bunny-ears' && (
        <g>
          <ellipse cx="55" cy="22" rx="4.5" ry="13" fill="#fff5f7" stroke={strokeHex} strokeWidth="1.8" />
          <ellipse cx="74" cy="22" rx="4.5" ry="13" fill="#fff5f7" stroke={strokeHex} strokeWidth="1.8" />
        </g>
      )}
      {outfit?.head === 'straw-hat' && (
        <g>
          <ellipse cx="64.5" cy="38" rx="29" ry="6" fill="#e8cb8e" stroke={strokeHex} strokeWidth="1.8" />
          <path d="M48 37 C50 24 79 24 81 37 Z" fill="#e8cb8e" stroke={strokeHex} strokeWidth="1.8" />
        </g>
      )}
      {outfit?.head === 'wizard-hat' && (
        <g>
          <ellipse cx="64.5" cy="39" rx="26" ry="5" fill="#4e3d73" stroke={strokeHex} strokeWidth="1.8" />
          <path d="M49 38 L65 12 L80 38 Z" fill="#4e3d73" stroke={strokeHex} strokeWidth="1.8" />
        </g>
      )}
      {outfit?.head === 'daisy-clip' && (
        <g>
          <circle cx="82" cy="39" r="5.5" fill="#ffffff" stroke={strokeHex} strokeWidth="1.4" />
          <circle cx="82" cy="39" r="2.2" fill="#f2be42" />
        </g>
      )}

      <ellipse cx="52" cy="94" rx="7" ry="4.5" fill={effectiveFur} stroke={strokeHex} strokeWidth="2.4" />
      <ellipse cx="77" cy="94" rx="7" ry="4.5" fill={effectiveFur} stroke={strokeHex} strokeWidth="2.4" />

      {/* Handheld prop emoji badge */}
      {propItem && propItem.id !== 'angel-wings' && (
        <text x="95" y="92" fontSize="18">
          {propItem.emoji}
        </text>
      )}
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
  onToggleDecor,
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
  const [decorOpen, setDecorOpen] = useState(false);
  const [fortuneOpen, setFortuneOpen] = useState(false);
  const [fortuneOpenedToday, setFortuneOpenedToday] = useState(false);
  const [isSunsetHour, setIsSunsetHour] = useState(false);

  const dateKey = entryDate || toLocalDateKey();
  const dailyFortune = getDailyCatFortune(dateKey);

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
          `${catName}: Ghé tủ đồ chọn áo đôi cho tụi mình nha!`,
          `${partnerCatName}: Gừ gừ... ngồi nghe nhạc chung nào~`,
        ]
      : [
          `${catName}: Meow~ Hôm nay bạn vất vả rồi ♡`,
          `${catName}: Bóc mẩu giấy hôm nay chưa nè?`,
          completedCount > 0
            ? `${catName}: Đã xong ${completedCount} việc rồi, giỏi quá!`
            : `${catName}: Ghé tủ đồ thử mũ mới cho mình nhé~`,
        ];
    setBubble(messages[Math.floor(Math.random() * messages.length)]);
    setTimeout(() => setBubble(null), 3200);
  };

  /* Sleek Mobile Compact Mode: calm horizontal Warm Stationery card */
  if (compact) {
    return (
      <div
        className={`stationery-card relative overflow-hidden rounded-2xl border p-3 transition-colors ${
          isNight
            ? 'border-[#302A24] bg-[#1D1916] text-[#F2ECE4]'
            : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#2C2520]'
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
                  ? 'border-[#352E28] bg-gradient-to-b from-[#1e2638] to-[#2d2633]'
                  : weather === 'rainy'
                    ? 'border-[#c8dae6] bg-gradient-to-b from-[#bfd5e6] to-[#edf3f7]'
                    : 'border-[#dde6ee] bg-gradient-to-b from-[#b9dcf4] via-[#dff0fb] to-[#f8f3ea]'
              }`}
            >
              {hearts.map((h) => (
                <span
                  key={h}
                  className="pointer-events-none absolute top-0.5 right-1 animate-bounce text-xs text-[#d66879]"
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
                <span className="truncate text-sm font-bold">
                  {isDuo ? `${catName} & ${partnerCatName}` : catName}
                </span>
                {isDuo && partnerOnline && (
                  <span
                    title="Đang online cùng nhau"
                    className="h-2 w-2 shrink-0 rounded-full bg-[#487A58]"
                  />
                )}
              </div>
              <p
                className={`truncate text-xs ${
                  isNight ? 'text-[#A89F93]' : 'text-[#786E65]'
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
                  ? 'border-[#383028] bg-[#26211D] text-[#E6D5C3]'
                  : 'border-[#E6DDD0] bg-[#F5EFE6] text-[#6E5D4F]'
              }`}
            >
              <MailOpen className="h-4 w-4" strokeWidth={1.75} />
              {!fortuneOpenedToday && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#B86B4B]" />
              )}
            </button>

            {onOpenWardrobe && (
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#B86B4B] px-3 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#A35C3E]"
              >
                <Shirt className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Tủ đồ</span>
              </button>
            )}
          </div>
        </div>

        {fortuneOpen && (
          <div
            onClick={() => setFortuneOpen(false)}
            className={`mt-2.5 cursor-pointer rounded-xl border border-dashed p-2.5 text-xs ${
              isNight
                ? 'border-[#453B31] bg-[#25201B] text-[#EDE3D8]'
                : 'border-[#D9CCBA] bg-[#FAF6EE] text-[#3A312A]'
            }`}
          >
            <p className="font-semibold leading-relaxed">“{dailyFortune.quote}”</p>
            <p className="mt-0.5 text-[11px] opacity-75">{dailyFortune.microHint}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`stationery-card relative overflow-hidden rounded-2xl border p-4 transition-all ${
        isNight
          ? 'border-[#302A24] bg-[#1D1916] text-[#F2ECE4]'
          : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#2C2520]'
      }`}
    >
      {/* Window backdrop behind the cat(s) */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-3 transition-colors ${
          isNight
            ? 'border-[#352E28] bg-gradient-to-b from-[#1a2234] via-[#253047] to-[#342e3b]'
            : weather === 'rainy'
              ? 'border-[#c5d7e5] bg-gradient-to-b from-[#abc3d8] via-[#cfe1ee] to-[#edf3f6]'
              : isSunsetHour
                ? 'border-[#e5c2a3] bg-gradient-to-b from-[#e89f7b] via-[#f5cba4] to-[#faf0e1]'
                : 'border-[#cadeed] bg-gradient-to-b from-[#98ccf0] via-[#cee9fa] to-[#f7f2e8]'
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
                className="h-2 w-2 rounded-full bg-[#ffe691] shadow-[0_0_8px_rgba(255,224,112,0.9)]"
                style={{
                  transform: `translateY(${dot % 2 === 0 ? 2 : 6}px)`,
                }}
              />
            ))}
          </div>
        )}

        {isNight || weather === 'starry' ? (
          <>
            <div className="absolute right-4 top-3 h-6 w-6 rounded-full bg-[#ffe89e] shadow-[0_0_16px_rgba(255,232,158,0.8)]" />
            <div className="absolute left-6 top-4 h-1.5 w-1.5 rounded-full bg-white/90" />
            <div className="absolute left-14 top-8 h-1 w-1 rounded-full bg-white/75" />
            <div className="absolute right-16 top-6 h-1.5 w-1.5 rounded-full bg-white/80" />
          </>
        ) : (
          <>
            <div className="absolute right-4 top-3 h-7 w-7 rounded-full bg-[#fff1a8] shadow-[0_0_18px_rgba(255,235,140,0.75)]" />
            <div className="absolute left-4 top-4 h-3.5 w-11 rounded-full bg-white/70 blur-[0.5px]" />
            <div className="absolute left-10 top-6 h-2.5 w-9 rounded-full bg-white/60" />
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

          {/* Sill Props + Wardrobe CTA + Status badge */}
          <div className="flex flex-col items-end gap-1.5 pb-1">
            {(deskTreat ||
              activeDecor.includes('cactus') ||
              activeDecor.includes('steaming-mug') ||
              activeDecor.includes('books')) && (
              <div className="flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-sm shadow-2xs">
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
              </div>
            )}

            {isDuo && partnerOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#487A58] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#b0f5c6]" />
                Đang online cùng nhau
              </span>
            )}

            {isPlayingMusic && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#4A6FA5] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-2xs">
                <Music className="h-3 w-3" strokeWidth={1.75} /> Đang nghe nhạc
              </span>
            )}

            <div className="rounded-xl border border-[#E6DDD0] bg-[#FCF9F4]/95 px-2.5 py-1.5 text-right text-xs text-[#2C2520] shadow-2xs">
              <div className="font-bold">
                {isDuo ? `${catName} & ${partnerCatName}` : catName}
              </div>
              <div className="text-[10px] font-medium text-[#786E65]">
                {isDuo
                  ? `${HEART_BADGE_META[ownerHeart].emoji} ${ownerNick} • ${HEART_BADGE_META[partnerHeart].emoji} ${partnerNick}`
                  : totalCount > 0
                    ? `Xong ${completedCount}/${totalCount} việc`
                    : 'Chạm mèo để nựng'}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {onOpenWardrobe && (
                <button
                  type="button"
                  onClick={onOpenWardrobe}
                  className="inline-flex items-center gap-1 rounded-full bg-[#B86B4B] px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-[#A35C3E]"
                >
                  <Shirt className="h-3 w-3" strokeWidth={1.75} /> Tủ đồ
                </button>
              )}
              {isDuo && onSendHeartPing && (
                <button
                  type="button"
                  onClick={onSendHeartPing}
                  className="inline-flex items-center gap-1 rounded-full bg-[#C45B6D] px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-[#AD4C5D]"
                >
                  <Heart className="h-3 w-3" strokeWidth={1.75} /> Gửi ♡
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {bubble && (
        <div
          className={`mt-2.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
            isNight
              ? 'border-[#383028] bg-[#25201B] text-[#EFE6DC]'
              : 'border-[#E6DDD0] bg-[#FAF6EE] text-[#3A312A]'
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
            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
              !fortuneOpenedToday
                ? isNight
                  ? 'border-[#5C4435] bg-[#2B211A] text-[#F2DFCE] hover:bg-[#33271E]'
                  : 'border-[#DFC4AA] bg-[#FAF1E6] text-[#5C3D28] hover:bg-[#F5E7D6]'
                : isNight
                  ? 'border-[#332C26] bg-[#241F1B] text-[#CFC4B8]'
                  : 'border-[#E6DDD0] bg-[#F5EFE6] text-[#5E5349]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <MailOpen
                className="h-3.5 w-3.5 shrink-0 text-[#B86B4B]"
                strokeWidth={1.75}
              />
              <span>
                {!fortuneOpenedToday
                  ? `Lời nhắn hôm nay từ ${catName}`
                  : `Xem lại lời nhắn từ ${catName}`}
              </span>
            </span>
            {!fortuneOpenedToday && (
              <span className="shrink-0 rounded-full bg-[#B86B4B] px-2 py-0.5 text-[10px] font-semibold text-white">
                Mới
              </span>
            )}
          </button>
        ) : (
          <div
            onClick={() => setFortuneOpen(false)}
            className={`cursor-pointer rounded-xl border border-dashed p-3 text-xs transition ${
              isNight
                ? 'border-[#4A3E33] bg-[#25201B] text-[#F2E8DC]'
                : 'border-[#D5C5B0] bg-[#FAF6EE] text-[#2C2520]'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-[#B86B4B]">
              <span>{catName} nhắn hôm nay</span>
              <span className="opacity-65">Đóng</span>
            </div>
            <p className="mt-1 font-semibold leading-relaxed">
              “{dailyFortune.quote}”
            </p>
            <p className="mt-1 text-[11px] opacity-75">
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
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                mood === m
                  ? 'border-[#B86B4B] bg-[#B86B4B] text-white'
                  : isNight
                    ? 'border-[#342D27] bg-[#25201B] text-[#D8CEC2] hover:bg-[#2E2822]'
                    : 'border-[#E6DDD0] bg-[#F5EFE6] text-[#52473E] hover:bg-[#ECE3D5]'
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
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  weather === w
                    ? 'border-[#487A58] bg-[#487A58] text-white'
                    : isNight
                      ? 'border-[#342D27] bg-[#25201B] text-[#CFC4B8] hover:bg-[#2E2822]'
                      : 'border-[#E6DDD0] bg-[#F5EFE6] text-[#5E5349] hover:bg-[#ECE3D5]'
                }`}
              >
                {WEATHER_META[w].emoji} {WEATHER_META[w].label}
              </button>
            ))}
          </div>

          {onToggleDecor && (
            <button
              type="button"
              onClick={() => setDecorOpen((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                isNight
                  ? 'border-[#4A3D31] bg-[#2B231C] text-[#EBD6C0] hover:bg-[#352B22]'
                  : 'border-[#DFCBB4] bg-[#FAF1E6] text-[#7A5035] hover:bg-[#F3E5D3]'
              }`}
            >
              <Fish className="h-3 w-3" strokeWidth={1.75} /> {fishPoints} cá •
              Cửa sổ
            </button>
          )}
        </div>

        {onPlaceDeskTreat && (
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 text-[11px]">
            <span className="font-medium opacity-75">
              {isDuo ? 'Gửi lên cửa sổ chung:' : 'Đặt lên bệ cửa sổ:'}
            </span>
            <div className="flex items-center gap-1">
              {DESK_TREATS.map((tr) => (
                <button
                  key={tr.emoji}
                  type="button"
                  title={tr.label}
                  onClick={() => onPlaceDeskTreat(tr)}
                  className={`rounded-full border px-2 py-0.5 text-xs transition hover:scale-105 ${
                    deskTreat?.emoji === tr.emoji
                      ? 'border-[#B86B4B] bg-[#FAF1E6]'
                      : isNight
                        ? 'border-[#342D27] bg-[#25201B]'
                        : 'border-[#E6DDD0] bg-white'
                  }`}
                >
                  {tr.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {decorOpen && onToggleDecor && (
          <div
            className={`rounded-xl border p-2.5 text-xs ${
              isNight
                ? 'border-[#342D27] bg-[#241F1B] text-[#EDE3D8]'
                : 'border-[#E6DDD0] bg-[#F5EFE6] text-[#2C2520]'
            }`}
          >
            <div className="mb-1.5 text-[11px] font-semibold opacity-80">
              Đồ trang trí bệ cửa sổ
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAT_DECOR_CATALOG.map((item) => {
                const unlocked = fishPoints >= item.fishCost;
                const active = activeDecor.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onToggleDecor(item.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                      !unlocked
                        ? 'cursor-not-allowed bg-black/10 opacity-50'
                        : active
                          ? 'bg-[#487A58] text-white'
                          : isNight
                            ? 'bg-[#2E2822] text-[#EDE3D8] hover:bg-[#38312A]'
                            : 'bg-white text-[#2C2520] hover:bg-[#EAE0D2]'
                    }`}
                  >
                    {item.emoji} {item.label}
                    {!unlocked ? ` (${item.fishCost}🐟)` : active ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
