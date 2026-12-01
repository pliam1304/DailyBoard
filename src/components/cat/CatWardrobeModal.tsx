'use client';

import React, { useEffect, useState } from 'react';
import { Check, Fish, HelpCircle, Lock, RotateCcw, Shirt, Shuffle, X } from 'lucide-react';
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

/**
 * Renders the 3/4 FRONT-VIEW reflection of the cat inside the tilted standing mirror.
 */
function MirrorFrontCatSvg({ outfit }: { outfit: CatOutfit }) {
  const fur = outfit.furHex || '#f5efe6';
  const swatch =
    CAT_FUR_SWATCHES.find((s) => s.hex.toLowerCase() === fur.toLowerCase()) ||
    CAT_FUR_SWATCHES[0];
  const isDarkFur = fur.toLowerCase() === '#3d3c42';
  const strokeHex = isDarkFur ? '#1e1d22' : '#4a382b';

  return (
    <g transform="translate(248, 128)">
      {/* Back Wings / Cape behind body in mirror */}
      {outfit.prop === 'angel-wings' && (
        <g>
          <path
            d="M -22 8 C -48 -8, -52 24, -24 30 Z"
            fill="#ffffff"
            stroke="#bfd4e8"
            strokeWidth="1.5"
          />
          <path
            d="M 22 8 C 48 -8, 52 24, 24 30 Z"
            fill="#ffffff"
            stroke="#bfd4e8"
            strokeWidth="1.5"
          />
        </g>
      )}
      {outfit.body === 'royal-cape' && (
        <path
          d="M -26 4 L -34 52 Q 0 60 34 52 L 26 4 Z"
          fill="#8c2d3c"
          stroke="#591923"
          strokeWidth="1.5"
        />
      )}

      {/* Tail peeking from side */}
      <path
        d="M 22 44 C 42 40, 46 20, 35 16"
        fill="none"
        stroke={fur}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M 22 44 C 42 40, 46 20, 35 16"
        fill="none"
        stroke={strokeHex}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Torso Base */}
      <path
        d="M -22 8 C -26 26, -25 48, -16 54 L 16 54 C 25 48, 26 26, 22 8 Z"
        fill={fur}
        stroke={strokeHex}
        strokeWidth="1.8"
      />

      {/* BODY CLOTHES (Front View) */}
      {outfit.body === 'hoodie-cream' && (
        <g>
          <path
            d="M -24 7 C -28 26, -26 49, -18 54 L 18 54 C 26 49, 28 26, 24 7 Z"
            fill="#ede1cf"
            stroke="#8c7356"
            strokeWidth="1.6"
          />
          <path
            d="M -12 34 L 12 34 L 15 48 L -15 48 Z"
            fill="#dfd0ba"
            stroke="#9c8265"
            strokeWidth="1"
          />
          <line x1="-5" y1="12" x2="-5" y2="26" stroke="#7c6348" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="5" y1="12" x2="5" y2="26" stroke="#7c6348" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {outfit.body === 'shirt-tie' && (
        <g>
          <path
            d="M -23 8 L -25 53 L 25 53 L 23 8 Z"
            fill="#f7f9fc"
            stroke="#6d7f91"
            strokeWidth="1.5"
          />
          <polygon points="-9,8 0,16 -3,19 -12,11" fill="#ffffff" stroke="#6d7f91" strokeWidth="1" />
          <polygon points="9,8 0,16 3,19 12,11" fill="#ffffff" stroke="#6d7f91" strokeWidth="1" />
          <polygon points="0,15 -4,38 0,44 4,38" fill="#355c7d" />
        </g>
      )}
      {outfit.body === 'floral-dress' && (
        <g>
          <path
            d="M -21 9 L -31 53 Q 0 58 31 53 L 21 9 Z"
            fill="#f4b6c6"
            stroke="#a8566b"
            strokeWidth="1.5"
          />
          <path d="M -14 9 Q 0 18 14 9" fill="#fff7f9" stroke="#c9778b" strokeWidth="1.2" />
          <circle cx="-10" cy="34" r="2.5" fill="#fff5f7" />
          <circle cx="9" cy="28" r="2.5" fill="#fff5f7" />
          <circle cx="2" cy="43" r="2.5" fill="#fff5f7" />
        </g>
      )}
      {outfit.body === 'tuxedo' && (
        <g>
          <path
            d="M -24 8 L -26 53 L 26 53 L 24 8 Z"
            fill="#2b2d38"
            stroke="#161820"
            strokeWidth="1.5"
          />
          <polygon points="-10,8 10,8 0,34" fill="#ffffff" />
          <circle cx="0" cy="20" r="1.4" fill="#2b2d38" />
          <circle cx="0" cy="26" r="1.4" fill="#2b2d38" />
        </g>
      )}
      {outfit.body === 'velvet-gown' && (
        <g>
          <path
            d="M -20 10 L -33 54 Q 0 60 33 54 L 20 10 Z"
            fill="#9e3346"
            stroke="#611825"
            strokeWidth="1.5"
          />
          <path d="M -18 12 Q 0 21 18 12" fill="none" stroke="#f5d6dc" strokeWidth="2.5" />
        </g>
      )}
      {outfit.body === 'bomber-olive' && (
        <g>
          <path
            d="M -25 8 C -28 28, -27 48, -20 53 L 20 53 C 27 48, 28 28, 25 8 Z"
            fill="#556b4d"
            stroke="#34452e"
            strokeWidth="1.5"
          />
          <rect x="-5" y="8" width="10" height="45" fill="#eae2d3" />
          <line x1="0" y1="8" x2="0" y2="53" stroke="#8c7f6c" strokeWidth="1.2" />
        </g>
      )}
      {outfit.body === 'sweater-sage' && (
        <g>
          <path
            d="M -24 7 L -25 53 L 25 53 L 24 7 Z"
            fill="#6a9978"
            stroke="#3f6349"
            strokeWidth="1.5"
          />
          <rect x="-15" y="4" width="30" height="8" rx="4" fill="#588565" />
          <line x1="-10" y1="16" x2="-10" y2="50" stroke="#537d5f" strokeWidth="1.2" />
          <line x1="0" y1="16" x2="0" y2="50" stroke="#537d5f" strokeWidth="1.2" />
          <line x1="10" y1="16" x2="10" y2="50" stroke="#537d5f" strokeWidth="1.2" />
        </g>
      )}
      {outfit.body === 'kimono-sakura' && (
        <g>
          <path
            d="M -24 8 L -28 53 L 28 53 L 24 8 Z"
            fill="#f7cbd6"
            stroke="#b55d73"
            strokeWidth="1.5"
          />
          <line x1="-10" y1="8" x2="8" y2="32" stroke="#ffffff" strokeWidth="2.5" />
          <line x1="10" y1="8" x2="-4" y2="25" stroke="#ffffff" strokeWidth="2.5" />
          <rect x="-25" y="29" width="50" height="9" fill="#c95b76" />
        </g>
      )}
      {outfit.body === 'sailor-top' && (
        <g>
          <path
            d="M -23 8 L -25 53 L 25 53 L 23 8 Z"
            fill="#ffffff"
            stroke="#59738f"
            strokeWidth="1.5"
          />
          <polygon points="-20,8 20,8 0,25" fill="#345980" />
          <polygon points="-5,22 5,22 0,32" fill="#c94756" />
        </g>
      )}
      {outfit.body === 'dino-pajama' && (
        <g>
          <path
            d="M -25 7 L -26 53 L 26 53 L 25 7 Z"
            fill="#7cc48e"
            stroke="#467d54"
            strokeWidth="1.5"
          />
          <ellipse cx="0" cy="34" rx="13" ry="16" fill="#e8f7ec" />
        </g>
      )}
      {outfit.body === 'royal-cape' && (
        <rect
          x="-16"
          y="7"
          width="32"
          height="9"
          rx="4"
          fill="#f5e6c8"
          stroke="#9e7f47"
          strokeWidth="1.2"
        />
      )}

      {/* NECK ACCESSORIES */}
      {outfit.neck === 'red-scarf' && (
        <g>
          <rect x="-20" y="3" width="40" height="10" rx="5" fill="#c44747" stroke="#7d2323" strokeWidth="1.2" />
          <rect x="4" y="10" width="9" height="19" rx="3" fill="#c44747" stroke="#7d2323" strokeWidth="1.2" />
        </g>
      )}
      {outfit.neck === 'gold-bell' && (
        <g>
          <rect x="-17" y="5" width="34" height="5" rx="2.5" fill="#3d7099" />
          <circle cx="0" cy="11" r="5" fill="#f2c14e" stroke="#996f14" strokeWidth="1.2" />
          <circle cx="0" cy="12" r="1.2" fill="#6b4b08" />
        </g>
      )}
      {outfit.neck === 'pearl-collar' && (
        <g fill="#fffdf7" stroke="#b8ab93" strokeWidth="0.9">
          {[-14, -9, -4, 1, 6, 11, 15].map((x) => (
            <circle key={x} cx={x} cy={8 + Math.abs(x) * -0.08} r="2.8" />
          ))}
        </g>
      )}
      {outfit.neck === 'bowtie' && (
        <g transform="translate(0, 10)">
          <polygon points="-10,-5 0,0 -10,5" fill="#b84b5c" />
          <polygon points="10,-5 0,0 10,5" fill="#b84b5c" />
          <circle cx="0" cy="0" r="2.6" fill="#822937" />
        </g>
      )}
      {outfit.neck === 'heart-choker' && (
        <g>
          <rect x="-16" y="6" width="32" height="3.5" rx="1.5" fill="#2c2426" />
          <path d="M 0 15 C -5 11, -5 7, 0 9 C 5 7, 5 11, 0 15 Z" fill="#e3768e" />
        </g>
      )}
      {outfit.neck === 'bandana' && (
        <polygon points="-18,6 18,6 0,23" fill="#d97a43" stroke="#8f461d" strokeWidth="1.2" />
      )}

      {/* HEAD & EARS (Front 3/4 View) */}
      <g transform="translate(0, -18)">
        <polygon
          points="-24,-10 -18,-33 -4,-18"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon points="-21,-13 -17,-27 -8,-18" fill={swatch.earHex} />
        <polygon
          points="24,-10 18,-33 4,-18"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon points="21,-13 17,-27 8,-18" fill={swatch.earHex} />

        <ellipse
          cx="0"
          cy="0"
          rx="27"
          ry="23"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="1.8"
        />

        {/* Eyes, Nose, Mouth */}
        <circle cx="-10" cy="-1" r="2.8" fill={isDarkFur ? '#ffe9a8' : '#2e2118'} />
        <circle cx="-10.8" cy="-2" r="0.9" fill="#ffffff" />
        <circle cx="10" cy="-1" r="2.8" fill={isDarkFur ? '#ffe9a8' : '#2e2118'} />
        <circle cx="9.2" cy="-2" r="0.9" fill="#ffffff" />

        <polygon points="-2.5,4 2.5,4 0,7" fill="#e38895" />
        <path
          d="M -5 9 Q -2.5 12 0 8.5 Q 2.5 12 5 9"
          fill="none"
          stroke={isDarkFur ? '#f5ebe0' : '#4a382b'}
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Whiskers */}
        <line x1="-28" y1="3" x2="-17" y2="4" stroke={strokeHex} strokeWidth="1.1" strokeLinecap="round" />
        <line x1="-27" y1="8" x2="-17" y2="7" stroke={strokeHex} strokeWidth="1.1" strokeLinecap="round" />
        <line x1="28" y1="3" x2="17" y2="4" stroke={strokeHex} strokeWidth="1.1" strokeLinecap="round" />
        <line x1="27" y1="8" x2="17" y2="7" stroke={strokeHex} strokeWidth="1.1" strokeLinecap="round" />

        {/* FACE ITEMS */}
        {outfit.face === 'blush-cheeks' && (
          <>
            <ellipse cx="-16" cy="5" rx="4.5" ry="2.6" fill="#f299a9" opacity="0.65" />
            <ellipse cx="16" cy="5" rx="4.5" ry="2.6" fill="#f299a9" opacity="0.65" />
          </>
        )}
        {outfit.face === 'round-glasses' && (
          <g fill="none" stroke="#594433" strokeWidth="1.7">
            <circle cx="-10" cy="-1" r="7" />
            <circle cx="10" cy="-1" r="7" />
            <line x1="-3" y1="-1" x2="3" y2="-1" />
          </g>
        )}
        {outfit.face === 'sunglasses' && (
          <g>
            <rect x="-19" y="-6" width="15" height="9" rx="2.5" fill="#222228" stroke="#d4af37" strokeWidth="1.2" />
            <rect x="4" y="-6" width="15" height="9" rx="2.5" fill="#222228" stroke="#d4af37" strokeWidth="1.2" />
            <line x1="-4" y1="-2" x2="4" y2="-2" stroke="#d4af37" strokeWidth="1.4" />
          </g>
        )}
        {outfit.face === 'heart-glasses' && (
          <g fill="#e36b84" fillOpacity="0.78" stroke="#9e2d47" strokeWidth="1.2">
            <path d="M -10 4 C -18 -2, -17 -9, -10 -5 C -3 -9, -2 -2, -10 4 Z" />
            <path d="M 10 4 C 2 -2, 3 -9, 10 -5 C 17 -9, 18 -2, 10 4 Z" />
            <line x1="-4" y1="-2" x2="4" y2="-2" />
          </g>
        )}
        {outfit.face === 'bandaid' && (
          <rect
            x="-6"
            y="1"
            width="12"
            height="4.5"
            rx="2"
            transform="rotate(-12)"
            fill="#f0c9a5"
            stroke="#b08259"
            strokeWidth="0.9"
          />
        )}
        {outfit.face === 'monocle' && (
          <g fill="none" stroke="#d9a441" strokeWidth="1.6">
            <circle cx="10" cy="-1" r="7" />
            <path d="M 16 4 Q 18 14 13 20" strokeWidth="1" />
          </g>
        )}
        {outfit.face === 'star-cheek' && (
          <circle cx="16" cy="5" r="3.2" fill="#f2c44e" stroke="#b58319" strokeWidth="0.8" />
        )}

        {/* HEAD ITEMS */}
        {outfit.head === 'beret' && (
          <g transform="translate(-2, -21) rotate(-8)">
            <ellipse cx="0" cy="0" rx="22" ry="8" fill="#b85d43" stroke="#6e2f1d" strokeWidth="1.4" />
            <line x1="0" y1="-8" x2="2" y2="-12" stroke="#6e2f1d" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {outfit.head === 'cap' && (
          <g transform="translate(0, -19)">
            <path d="M -20 2 C -18 -12, 18 -12, 20 2 Z" fill="#3d6b8c" stroke="#223f54" strokeWidth="1.4" />
            <path d="M -18 1 Q 0 6 26 2 Q 20 -2 -18 1 Z" fill="#25445c" />
          </g>
        )}
        {outfit.head === 'ribbon' && (
          <g transform="translate(-14, -23) rotate(-15)">
            <polygon points="-10,-6 0,0 -10,6" fill="#e07a8c" stroke="#9c3b4d" strokeWidth="1.1" />
            <polygon points="10,-6 0,0 10,6" fill="#e07a8c" stroke="#9c3b4d" strokeWidth="1.1" />
            <circle cx="0" cy="0" r="3" fill="#b34b5e" />
          </g>
        )}
        {outfit.head === 'bunny-ears' && (
          <g transform="translate(0, -22)">
            <ellipse cx="-9" cy="-14" rx="5.5" ry="15" fill="#fff7f9" stroke="#cfa0ab" strokeWidth="1.3" />
            <ellipse cx="-9" cy="-13" rx="2.6" ry="10" fill="#f2aebc" />
            <ellipse cx="9" cy="-14" rx="5.5" ry="15" fill="#fff7f9" stroke="#cfa0ab" strokeWidth="1.3" />
            <ellipse cx="9" cy="-13" rx="2.6" ry="10" fill="#f2aebc" />
          </g>
        )}
        {outfit.head === 'beanie' && (
          <g transform="translate(0, -20)">
            <path d="M -22 3 C -20 -15, 20 -15, 22 3 Z" fill="#5d8a68" stroke="#35543d" strokeWidth="1.4" />
            <rect x="-23" y="0" width="46" height="6" rx="3" fill="#3f6348" />
            <circle cx="0" cy="-14" r="4.5" fill="#e8dfd1" />
          </g>
        )}
        {outfit.head === 'crown' && (
          <polygon
            points="-13,-19 -15,-32 -6,-25 0,-35 6,-25 15,-32 13,-19"
            fill="#f0c24f"
            stroke="#9c7316"
            strokeWidth="1.3"
          />
        )}
        {outfit.head === 'straw-hat' && (
          <g transform="translate(0, -21)">
            <ellipse cx="0" cy="2" rx="31" ry="6" fill="#e8cb8e" stroke="#a68649" strokeWidth="1.3" />
            <path d="M -17 1 C -15 -11, 15 -11, 17 1 Z" fill="#edd59f" stroke="#a68649" strokeWidth="1.3" />
            <rect x="-16" y="-2" width="32" height="3.5" fill="#c95f6b" />
          </g>
        )}
        {outfit.head === 'headphones' && (
          <g>
            <path
              d="M -27 -2 C -28 -28, 28 -28, 27 -2"
              fill="none"
              stroke="#4a5568"
              strokeWidth="3.5"
            />
            <rect x="-31" y="-7" width="7" height="14" rx="3.5" fill="#88b3cf" stroke="#34495e" strokeWidth="1.2" />
            <rect x="24" y="-7" width="7" height="14" rx="3.5" fill="#88b3cf" stroke="#34495e" strokeWidth="1.2" />
          </g>
        )}
        {outfit.head === 'daisy-clip' && (
          <g transform="translate(16, -19)">
            <circle cx="-4" cy="0" r="3.2" fill="#ffffff" />
            <circle cx="4" cy="0" r="3.2" fill="#ffffff" />
            <circle cx="0" cy="-4" r="3.2" fill="#ffffff" />
            <circle cx="0" cy="4" r="3.2" fill="#ffffff" />
            <circle cx="0" cy="0" r="2.8" fill="#f2be42" />
          </g>
        )}
        {outfit.head === 'wizard-hat' && (
          <g transform="translate(0, -20)">
            <ellipse cx="0" cy="2" rx="27" ry="5.5" fill="#4e3d73" stroke="#2a1f42" strokeWidth="1.3" />
            <polygon points="-15,1 15,1 3,-24" fill="#4e3d73" stroke="#2a1f42" strokeWidth="1.3" />
            <circle cx="1" cy="-10" r="2" fill="#f2cf66" />
          </g>
        )}
      </g>

      {/* HANDHELD PROPS (Front Reflection) */}
      {outfit.prop === 'boba-tea' && (
        <g transform="translate(-22, 28)">
          <line x1="0" y1="-11" x2="2" y2="2" stroke="#4a3222" strokeWidth="2" />
          <polygon points="-6,-4 6,-4 5,12 -5,12" fill="#dfb995" stroke="#6e4d30" strokeWidth="1.2" />
          <circle cx="-2" cy="9" r="1.2" fill="#362214" />
          <circle cx="1.5" cy="9.5" r="1.2" fill="#362214" />
          <circle cx="0" cy="6.8" r="1.2" fill="#362214" />
        </g>
      )}
      {outfit.prop === 'acoustic-guitar' && (
        <g transform="translate(-14, 32) rotate(-24)">
          <rect x="-2" y="-22" width="4" height="18" fill="#593418" />
          <ellipse cx="0" cy="2" rx="11" ry="9" fill="#c47d44" stroke="#593418" strokeWidth="1.3" />
          <circle cx="0" cy="2" r="3" fill="#422510" />
        </g>
      )}
      {outfit.prop === 'tulip-bouquet' && (
        <g transform="translate(-20, 30) rotate(-14)">
          <line x1="0" y1="0" x2="0" y2="14" stroke="#4f8058" strokeWidth="2" />
          <circle cx="-3" cy="-2" r="4" fill="#eb7c96" />
          <circle cx="3" cy="-1" r="4" fill="#f59cb2" />
          <polygon points="-5,5 5,5 0,14" fill="#f7ebd9" stroke="#bfa788" strokeWidth="1" />
        </g>
      )}
      {outfit.prop === 'iced-coffee' && (
        <g transform="translate(-22, 29)">
          <line x1="1" y1="-10" x2="1" y2="0" stroke="#3c6e47" strokeWidth="1.8" />
          <polygon points="-6,-3 6,-3 5,12 -5,12" fill="#7a4e2d" stroke="#472b16" strokeWidth="1.2" />
          <rect x="-5" y="7" width="10" height="4.5" fill="#f5ebe0" />
        </g>
      )}
      {outfit.prop === 'taiyaki' && (
        <g transform="translate(-21, 31) rotate(-18)">
          <ellipse cx="0" cy="0" rx="8" ry="5.5" fill="#db984c" stroke="#8c5620" strokeWidth="1.2" />
          <polygon points="7,0 12,-4 12,4" fill="#db984c" stroke="#8c5620" strokeWidth="1" />
        </g>
      )}
      {outfit.prop === 'star-wand' && (
        <g transform="translate(-23, 25) rotate(-20)">
          <line x1="0" y1="0" x2="0" y2="18" stroke="#d49b35" strokeWidth="2" />
          <circle cx="0" cy="-2" r="5" fill="#f2c94c" stroke="#9e7312" strokeWidth="1.1" />
        </g>
      )}
      {outfit.prop === 'school-bag' && (
        <g stroke="#8c5432" strokeWidth="2.5" fill="none">
          <path d="M -14 9 L -16 34" />
          <path d="M 14 9 L 16 34" />
        </g>
      )}
    </g>
  );
}

/**
 * Renders the Foreground Cat at a 45° 3/4 BACK VIEW looking toward the standing mirror!
 */
function ForegroundBack45CatSvg({ outfit }: { outfit: CatOutfit }) {
  const fur = outfit.furHex || '#f5efe6';
  const isDarkFur = fur.toLowerCase() === '#3d3c42';
  const strokeHex = isDarkFur ? '#1b1a1f' : '#4a382b';

  return (
    <g transform="translate(114, 174)">
      {/* Soft shadow on rug */}
      <ellipse cx="2" cy="64" rx="42" ry="10" fill="rgba(45, 30, 18, 0.14)" />

      {/* Back Torso (45° angled toward upper-right mirror) */}
      <path
        d="M -28 8 C -33 30, -30 56, -18 62 L 22 62 C 32 55, 33 30, 26 8 Z"
        fill={fur}
        stroke={strokeHex}
        strokeWidth="2"
      />

      {/* BACK VIEW OF BODY CLOTHES */}
      {outfit.body === 'hoodie-cream' && (
        <g>
          <path
            d="M -30 7 C -35 30, -32 56, -20 62 L 24 62 C 34 55, 34 30, 28 7 Z"
            fill="#ede1cf"
            stroke="#8c7356"
            strokeWidth="1.8"
          />
          {/* Cozy hood resting on upper back! */}
          <path
            d="M -20 5 Q 0 24 20 5 Z"
            fill="#dfd0ba"
            stroke="#8c7356"
            strokeWidth="1.5"
          />
        </g>
      )}
      {outfit.body === 'shirt-tie' && (
        <path
          d="M -29 8 L -31 61 L 29 61 L 27 8 Z"
          fill="#f7f9fc"
          stroke="#6d7f91"
          strokeWidth="1.7"
        />
      )}
      {outfit.body === 'floral-dress' && (
        <g>
          <path
            d="M -26 9 L -38 61 Q 2 67 38 61 L 26 9 Z"
            fill="#f4b6c6"
            stroke="#a8566b"
            strokeWidth="1.7"
          />
          {/* Back Waist Bow */}
          <polygon points="-12,32 0,37 -12,42" fill="#fff5f7" stroke="#b86378" strokeWidth="1.1" />
          <polygon points="12,32 0,37 12,42" fill="#fff5f7" stroke="#b86378" strokeWidth="1.1" />
          <circle cx="0" cy="37" r="3.2" fill="#e07a93" />
        </g>
      )}
      {outfit.body === 'tuxedo' && (
        <g>
          <path
            d="M -30 8 L -32 61 L 30 61 L 28 8 Z"
            fill="#2b2d38"
            stroke="#161820"
            strokeWidth="1.7"
          />
          <line x1="0" y1="38" x2="0" y2="61" stroke="#161820" strokeWidth="1.5" />
        </g>
      )}
      {outfit.body === 'velvet-gown' && (
        <path
          d="M -26 10 L -40 62 Q 0 69 40 62 L 26 10 Z"
          fill="#9e3346"
          stroke="#611825"
          strokeWidth="1.7"
        />
      )}
      {outfit.body === 'bomber-olive' && (
        <g>
          <path
            d="M -31 8 C -35 30, -33 55, -23 61 L 24 61 C 33 55, 34 30, 29 8 Z"
            fill="#556b4d"
            stroke="#34452e"
            strokeWidth="1.7"
          />
          <rect x="-25" y="55" width="50" height="6" rx="2" fill="#3b4d35" />
        </g>
      )}
      {outfit.body === 'sweater-sage' && (
        <path
          d="M -30 6 L -31 61 L 30 61 L 28 6 Z"
          fill="#6a9978"
          stroke="#3f6349"
          strokeWidth="1.7"
        />
      )}
      {outfit.body === 'kimono-sakura' && (
        <g>
          <path
            d="M -30 8 L -34 61 L 33 61 L 28 8 Z"
            fill="#f7cbd6"
            stroke="#b55d73"
            strokeWidth="1.7"
          />
          {/* Obi sash + Taiko bow on back! */}
          <rect x="-31" y="30" width="62" height="12" fill="#c95b76" />
          <rect x="-13" y="25" width="24" height="18" rx="4" fill="#d96c87" stroke="#8f3249" strokeWidth="1.3" />
        </g>
      )}
      {outfit.body === 'sailor-top' && (
        <g>
          <path
            d="M -29 8 L -31 61 L 29 61 L 27 8 Z"
            fill="#ffffff"
            stroke="#59738f"
            strokeWidth="1.7"
          />
          {/* Classic square sailor flap on the back! */}
          <rect x="-21" y="8" width="40" height="22" rx="2" fill="#345980" stroke="#ffffff" strokeWidth="1.2" />
        </g>
      )}
      {outfit.body === 'dino-pajama' && (
        <g>
          <path
            d="M -30 7 L -32 61 L 31 61 L 29 7 Z"
            fill="#7cc48e"
            stroke="#467d54"
            strokeWidth="1.7"
          />
          {/* Cute dinosaur back spikes! */}
          <polygon points="-4,14 -12,21 -4,26" fill="#eb8f5e" />
          <polygon points="-4,28 -13,35 -4,40" fill="#eb8f5e" />
          <polygon points="-4,42 -11,48 -4,53" fill="#eb8f5e" />
        </g>
      )}
      {outfit.body === 'royal-cape' && (
        <g>
          <path
            d="M -28 6 L -42 63 Q 0 71 40 62 L 28 6 Z"
            fill="#8c2d3c"
            stroke="#591923"
            strokeWidth="1.8"
          />
          <rect x="-24" y="4" width="48" height="9" rx="4.5" fill="#f5e6c8" stroke="#9e7f47" strokeWidth="1.2" />
        </g>
      )}

      {/* BACK PROPS (School Bag, Angel Wings, Guitar/Boba peeking right) */}
      {outfit.prop === 'school-bag' && (
        <g transform="translate(-2, 28)">
          <rect x="-17" y="-12" width="34" height="32" rx="7" fill="#9c623e" stroke="#5c361e" strokeWidth="1.6" />
          <path d="M -17 -6 Q 0 6 17 -6" fill="#b3744d" stroke="#5c361e" strokeWidth="1.3" />
          <rect x="-3" y="0" width="6" height="7" rx="1.5" fill="#f0c24f" />
        </g>
      )}
      {outfit.prop === 'angel-wings' && (
        <g>
          <path
            d="M -6 22 C -38 4, -44 38, -12 44 Z"
            fill="#ffffff"
            stroke="#bfd4e8"
            strokeWidth="1.6"
          />
          <path
            d="M 8 22 C 40 4, 46 38, 14 44 Z"
            fill="#ffffff"
            stroke="#bfd4e8"
            strokeWidth="1.6"
          />
        </g>
      )}
      {outfit.prop === 'boba-tea' && (
        <g transform="translate(32, 30)">
          <line x1="0" y1="-12" x2="-1" y2="0" stroke="#4a3222" strokeWidth="2.2" />
          <polygon points="-6,-4 6,-4 5,13 -5,13" fill="#dfb995" stroke="#6e4d30" strokeWidth="1.3" />
        </g>
      )}
      {outfit.prop === 'tulip-bouquet' && (
        <g transform="translate(31, 29) rotate(14)">
          <circle cx="-2" cy="-3" r="4.5" fill="#eb7c96" />
          <circle cx="3" cy="-2" r="4.5" fill="#f59cb2" />
          <polygon points="-5,4 5,4 0,14" fill="#f7ebd9" stroke="#bfa788" strokeWidth="1.1" />
        </g>
      )}
      {outfit.prop === 'acoustic-guitar' && (
        <g transform="translate(26, 26) rotate(22)">
          <rect x="-2" y="-24" width="4.5" height="20" fill="#593418" />
          <ellipse cx="0" cy="2" rx="11" ry="9" fill="#c47d44" stroke="#593418" strokeWidth="1.3" />
        </g>
      )}

      {/* BACK NECK BAND */}
      {outfit.neck === 'red-scarf' && (
        <g>
          <rect x="-24" y="2" width="48" height="11" rx="5.5" fill="#c44747" stroke="#7d2323" strokeWidth="1.3" />
          <rect x="-14" y="10" width="10" height="22" rx="3" fill="#c44747" stroke="#7d2323" strokeWidth="1.3" />
        </g>
      )}
      {(outfit.neck === 'gold-bell' || outfit.neck === 'bowtie') && (
        <rect x="-21" y="4" width="42" height="5" rx="2.5" fill="#3d7099" />
      )}
      {outfit.neck === 'pearl-collar' && (
        <g fill="#fffdf7" stroke="#b8ab93" strokeWidth="1">
          {[-16, -10, -4, 2, 8, 14, 19].map((x) => (
            <circle key={x} cx={x} cy={6} r="3" />
          ))}
        </g>
      )}

      {/* Swaying Tail in Foreground Back View */}
      <g className="cat-tail">
        <path
          d="M -6 56 C -36 56, -46 30, -32 22"
          fill="none"
          stroke={fur}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M -6 56 C -36 56, -46 30, -32 22"
          fill="none"
          stroke={strokeHex}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* BACK OF HEAD (Turned 45° looking upper-right into the mirror!) */}
      <g transform="translate(2, -21)">
        {/* Left Ear (further back-left) */}
        <polygon
          points="-27,-8 -22,-36 -5,-19"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Right Ear (angled toward mirror, tiny sliver of inner ear visible at 45°) */}
        <polygon
          points="27,-9 23,-36 6,-19"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Back of Head Skull + Slight 45° Right Cheek Profile */}
        <path
          d="M -30 2 C -31 -16, -16 -25, 0 -25 C 17 -25, 31 -14, 32 1 C 34 7, 29 15, 21 19 C 10 24, -14 23, -24 17 C -29 13, -30 7, -30 2 Z"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="2"
        />

        {/* Subtle 45° side whisker tip on right cheek facing mirror */}
        <line x1="29" y1="4" x2="39" y2="2" stroke={strokeHex} strokeWidth="1.2" strokeLinecap="round" />
        <line x1="28" y1="8" x2="38" y2="8" stroke={strokeHex} strokeWidth="1.2" strokeLinecap="round" />

        {/* BACK VIEW OF HEAD ITEMS */}
        {outfit.head === 'beret' && (
          <g transform="translate(-3, -22) rotate(-8)">
            <ellipse cx="0" cy="0" rx="25" ry="9.5" fill="#b85d43" stroke="#6e2f1d" strokeWidth="1.5" />
            <line x1="0" y1="-9" x2="2" y2="-14" stroke="#6e2f1d" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {outfit.head === 'cap' && (
          <g transform="translate(0, -20)">
            <path d="M -23 3 C -21 -14, 21 -14, 23 3 Z" fill="#3d6b8c" stroke="#223f54" strokeWidth="1.5" />
            <path d="M 16 1 L 32 -1 L 24 4 Z" fill="#25445c" />
          </g>
        )}
        {outfit.head === 'ribbon' && (
          <g transform="translate(-14, -24) rotate(-14)">
            <polygon points="-12,-7 0,0 -12,7" fill="#e07a8c" stroke="#9c3b4d" strokeWidth="1.2" />
            <polygon points="12,-7 0,0 12,7" fill="#e07a8c" stroke="#9c3b4d" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="3.5" fill="#b34b5e" />
          </g>
        )}
        {outfit.head === 'bunny-ears' && (
          <g transform="translate(0, -24)">
            <ellipse cx="-10" cy="-15" rx="6" ry="16" fill="#fff7f9" stroke="#cfa0ab" strokeWidth="1.4" />
            <ellipse cx="10" cy="-15" rx="6" ry="16" fill="#fff7f9" stroke="#cfa0ab" strokeWidth="1.4" />
          </g>
        )}
        {outfit.head === 'beanie' && (
          <g transform="translate(0, -21)">
            <path d="M -25 4 C -22 -16, 22 -16, 25 4 Z" fill="#5d8a68" stroke="#35543d" strokeWidth="1.5" />
            <rect x="-26" y="0" width="52" height="7" rx="3.5" fill="#3f6348" />
            <circle cx="0" cy="-15" r="5" fill="#e8dfd1" />
          </g>
        )}
        {outfit.head === 'crown' && (
          <polygon
            points="-15,-21 -17,-35 -7,-27 0,-38 7,-27 17,-35 15,-21"
            fill="#f0c24f"
            stroke="#9c7316"
            strokeWidth="1.4"
          />
        )}
        {outfit.head === 'straw-hat' && (
          <g transform="translate(0, -22)">
            <ellipse cx="0" cy="2" rx="34" ry="7" fill="#e8cb8e" stroke="#a68649" strokeWidth="1.4" />
            <path d="M -19 1 C -17 -12, 17 -12, 19 1 Z" fill="#edd59f" stroke="#a68649" strokeWidth="1.4" />
            <rect x="-18" y="-2" width="36" height="4" fill="#c95f6b" />
            <path d="M -4 2 L -10 16 M 2 2 L 6 16" stroke="#c95f6b" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {outfit.head === 'headphones' && (
          <g>
            <path
              d="M -31 -2 C -32 -31, 32 -31, 31 -2"
              fill="none"
              stroke="#4a5568"
              strokeWidth="4"
            />
            <rect x="-35" y="-8" width="8" height="16" rx="4" fill="#88b3cf" stroke="#34495e" strokeWidth="1.3" />
            <rect x="27" y="-8" width="8" height="16" rx="4" fill="#88b3cf" stroke="#34495e" strokeWidth="1.3" />
          </g>
        )}
        {outfit.head === 'daisy-clip' && (
          <g transform="translate(18, -20)">
            <circle cx="-4" cy="0" r="3.5" fill="#ffffff" />
            <circle cx="4" cy="0" r="3.5" fill="#ffffff" />
            <circle cx="0" cy="-4" r="3.5" fill="#ffffff" />
            <circle cx="0" cy="4" r="3.5" fill="#ffffff" />
            <circle cx="0" cy="0" r="3" fill="#f2be42" />
          </g>
        )}
        {outfit.head === 'wizard-hat' && (
          <g transform="translate(0, -22)">
            <ellipse cx="0" cy="2" rx="30" ry="6.5" fill="#4e3d73" stroke="#2a1f42" strokeWidth="1.4" />
            <polygon points="-17,1 17,1 4,-27" fill="#4e3d73" stroke="#2a1f42" strokeWidth="1.4" />
          </g>
        )}
      </g>
    </g>
  );
}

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
  const [activeSection, setActiveSection] =
    useState<ClosetSectionId>(initialSection);
  const [styleFilter, setStyleFilter] = useState<'all' | WardrobeStyleTag>(
    'all'
  );
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [showEarnTip, setShowEarnTip] = useState(false);

  useEffect(() => {
    setDraft1(outfit1);
  }, [outfit1]);

  useEffect(() => {
    setDraft2(outfit2);
  }, [outfit2]);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection, isOpen]);

  if (!isOpen) return null;

  const isNight = theme === 'cozy-night';
  const currentOutfit = activeCatSlot === 1 ? draft1 : draft2;
  const activeCatLabel = activeCatSlot === 1 ? catName : partnerCatName;

  const { unlockedKeys, availableFish } = getClosetUnlockState(
    { activeDecor },
    totalEarnedFish
  );

  const flashFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 2200);
  };

  const applyOutfit = (next: CatOutfit, baseDecor = activeDecor) => {
    if (activeCatSlot === 1) {
      setDraft1(next);
    } else {
      setDraft2(next);
    }
    const nextDecor = withUpdatedCatOutfit(baseDecor, activeCatSlot, next);
    onUpdateActiveDecor(nextDecor);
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
      flashFeedback(
        `Cần thêm ${costFish - availableFish} 🐟 (chụp ảnh +8🐟, check-in +6🐟, xong việc +5🐟)`
      );
      return;
    }

    ambientEngine.playPurrChime();
    const withUnlocked = withUnlockedClosetKey(activeDecor, key);
    applyOutfit({ ...currentOutfit, [slot]: id }, withUnlocked);
    flashFeedback(`Đã đổi "${label}" (-${costFish} 🐟) ✓`);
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
      flashFeedback(
        `Bộ "${preset.label}" cần thêm ${missingCost - availableFish} 🐟 nữa để mở đủ món`
      );
      return;
    }

    let updatedDecor = activeDecor;
    for (const k of missingKeys) {
      updatedDecor = withUnlockedClosetKey(updatedDecor, k);
    }
    if (missingCost > 0) {
      ambientEngine.playPurrChime();
      flashFeedback(`Đã mở bộ "${preset.label}" (-${missingCost} 🐟) ✓`);
    } else {
      ambientEngine.playPaperUnfurl();
      flashFeedback(`Đã mặc bộ "${preset.label}" ✓`);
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
    const isEquipped = activeDecor.includes(decorId);

    if (isUnlocked) {
      ambientEngine.playPaperUnfurl();
      const next = isEquipped
        ? activeDecor.filter((d) => d !== decorId)
        : [...activeDecor, decorId];
      onUpdateActiveDecor(next);
      flashFeedback(isEquipped ? `Đã cất "${label}"` : `Đã bày "${label}" ✓`);
      return;
    }

    if (availableFish < costFish) {
      flashFeedback(
        `Cần thêm ${costFish - availableFish} 🐟 (chụp ảnh +8🐟, check-in +6🐟, xong việc +5🐟)`
      );
      return;
    }

    ambientEngine.playPurrChime();
    const withUnlocked = withUnlockedClosetKey(activeDecor, key);
    const next = withUnlocked.includes(decorId)
      ? withUnlocked
      : [...withUnlocked, decorId];
    onUpdateActiveDecor(next);
    flashFeedback(`Đã mở & bày "${label}" (-${costFish} 🐟) ✓`);
  };

  const visibleWardrobeItems =
    activeSection === 'window'
      ? []
      : WARDROBE_ITEMS.filter(
          (item) =>
            item.slot === activeSection &&
            (styleFilter === 'all' ||
              item.id === 'none' ||
              item.styleTag === styleFilter)
        );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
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
              onClick={onClose}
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
            🐟 Cá thưởng tự động khi dùng app: Tặng sẵn <strong>+25🐟</strong> •
            Check-in ngày <strong>+6🐟</strong> • Đăng ảnh <strong>+8🐟</strong>{' '}
            • Ghi chú / Viên nang / Âm thanh <strong>+6🐟</strong> • Xong việc{' '}
            <strong>+5🐟</strong> • Chuỗi ngày <strong>+5🐟/ngày</strong>.
          </div>
        )}

        {/* Body: 2-Column on Desktop, Stacked on Mobile */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* LEFT STAGE: 45° Back-View Cat Looking Into Standing Mirror + Window Decor Preview */}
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
                {activeDecor.includes('fairy-lights') && (
                  <g>
                    {[28, 72, 116, 160, 204, 248, 292, 332].map((cx, i) => (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={i % 2 === 0 ? 10 : 15}
                        r="4"
                        fill="#ffe58f"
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

                {/* Mini Wall Hanger + Active Window Decor Preview */}
                <g transform="translate(26, 36)" opacity="0.82">
                  <line
                    x1="0"
                    y1="0"
                    x2="54"
                    y2="0"
                    stroke="#9c7a58"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="0" r="3" fill="#7a5b3e" />
                  <circle cx="46" cy="0" r="3" fill="#7a5b3e" />
                  <path
                    d="M 27 0 L 27 8 L 16 16 L 38 16 L 27 8"
                    fill="none"
                    stroke="#8c6d4f"
                    strokeWidth="1.6"
                  />
                </g>

                {/* Active Room/Window Props Preview on Left Shelf */}
                <g fontSize="16">
                  {activeDecor.includes('pothos-vine') && (
                    <text x="20" y="92">🪴</text>
                  )}
                  {activeDecor.includes('cactus') && (
                    <text x="44" y="92">🌵</text>
                  )}
                  {activeDecor.includes('wind-chime') && (
                    <text x="108" y="34">🎐</text>
                  )}
                  {activeDecor.includes('books') && (
                    <text x="20" y="192">📚</text>
                  )}
                  {activeDecor.includes('steaming-mug') && (
                    <text x="44" y="192">☕</text>
                  )}
                  {activeDecor.includes('amber-candle') && (
                    <text x="326" y="194">🕯️</text>
                  )}
                  {activeDecor.includes('moon-lamp') && (
                    <text x="326" y="168">🌙</text>
                  )}
                </g>

                {/* STANDING ARCH MIRROR (Tilted at 45° facing the cat) */}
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
                    <MirrorFrontCatSvg outfit={currentOutfit} />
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

                {/* FOREGROUND 45° BACK-VIEW CAT LOOKING INTO THE MIRROR */}
                <ForegroundBack45CatSvg outfit={currentOutfit} />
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
                    flashFeedback('Đã phối ngẫu nhiên các món đã mở ✓');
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

          {/* RIGHT CLOSET PANEL: Presets, 6 Tabs (5 Outfit Slots + Window Decor) */}
          <div className="flex flex-col p-4 md:col-span-6">
            {/* Curated Outfit Presets */}
            <div className="mb-3">
              <div className="mb-1.5 text-[11px] font-bold opacity-75">
                Bộ phối sẵn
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

            {/* 6 Category Tabs (Clothes + Window Sill Decor) */}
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

                {/* Wardrobe Items Grid */}
                <div className="grid max-h-[290px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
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
                        className={`flex flex-col items-start justify-between gap-1.5 rounded-2xl border p-2.5 text-left transition ${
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
                        <div className="flex w-full items-center justify-between">
                          <span className="text-base">{item.emoji}</span>
                          {isEquipped ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#3d7c57] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                              <Check className="h-2.5 w-2.5" /> Đang mặc
                            </span>
                          ) : isUnlocked ? (
                            <span
                              className="h-3 w-3 rounded-full border border-black/20"
                              style={{ backgroundColor: item.primaryHex }}
                            />
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#b57a29] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                              {!canAfford && <Lock className="h-2.5 w-2.5" />}
                              {item.costFish}🐟
                            </span>
                          )}
                        </div>
                        <span className="line-clamp-2 text-[11px] font-bold leading-tight">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              /* WINDOW SILL DECOR SHOP & TOGGLE TAB */
              <div className="space-y-2">
                <p className="text-[11px] opacity-80">
                  Mở khóa và bật nhiều món cùng lúc để trang trí khung cửa sổ
                  bên ngoài cho mèo:
                </p>
                <div className="grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                  {CAT_DECOR_CATALOG.map((dec) => {
                    const key = makeDecorItemKey(dec.id);
                    const isUnlocked = unlockedKeys.has(key);
                    const isActive = activeDecor.includes(dec.id);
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
                        className={`flex flex-col items-start justify-between gap-1.5 rounded-2xl border p-3 text-left transition ${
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
                        <div className="flex w-full items-center justify-between">
                          <span className="text-lg">{dec.emoji}</span>
                          {isActive ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#3d7c57] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              <Check className="h-2.5 w-2.5" /> Đang bày
                            </span>
                          ) : isUnlocked ? (
                            <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold">
                              Đã mở
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#b57a29] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              {!canAfford && <Lock className="h-2.5 w-2.5" />}
                              {dec.fishCost}🐟
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold">{dec.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
