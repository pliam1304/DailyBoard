'use client';

import React from 'react';
import {
  CAT_FUR_SWATCHES,
  getBlenderSpriteUrl,
  getWardrobeItem,
  type WardrobeItemMeta,
} from '@/lib/catWardrobe';
import type { CatDecorId, CatMood, CatOutfit } from '@/types/catyboard';

/**
 * 2.5D Clay-Plushie Garment & Prop Studio Thumbnail.
 * - Renders a sculpted miniature 2.5D garment/hat/glasses/scarf/prop (no emoji icons!)
 * - Automatically switches to `/cat-closet/thumb/{slot}/{id}.webp` when `item.hasBlenderSprite` is true.
 */
export const WardrobeItemPreview = React.memo(function WardrobeItemPreview({
  item,
}: {
  item: WardrobeItemMeta;
}) {
  if (item.hasBlenderSprite) {
    return (
      <img
        src={getBlenderSpriteUrl('thumb', item.slot, item.id)}
        alt={item.label}
        loading="lazy"
        className="h-14 w-16 object-contain select-none"
      />
    );
  }

  const { slot, id, primaryHex, secondaryHex = '#ffffff' } = item;

  return (
    <svg
      viewBox="0 0 88 66"
      className="h-14 w-full select-none overflow-visible"
      aria-hidden="true"
    >
      {/* Studio Pedestal Contact Shadow */}
      <ellipse cx="44" cy="58" rx="24" ry="5" fill="rgba(52, 34, 18, 0.12)" />

      {/* === NONE / UNEQUIP STAND === */}
      {id === 'none' && (
        <g>
          <circle
            cx="44"
            cy="31"
            r="17"
            fill="rgba(180, 155, 130, 0.12)"
            stroke="#b59b80"
            strokeWidth="1.6"
            strokeDasharray="3.5 3"
          />
          <line
            x1="34"
            y1="41"
            x2="54"
            y2="21"
            stroke="#a88c70"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* === SLOT: BODY GARMENTS (Miniature 2.5D Clay Hanger + Garment) === */}
      {slot === 'body' && id !== 'none' && (
        <g>
          {/* Mini Wooden Coat Hanger Hook */}
          <path
            d="M 44 6 C 44 3, 48 3, 48 6 C 48 8, 44 9, 44 12"
            fill="none"
            stroke="#9c7248"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 30 16 L 44 11 L 58 16"
            fill="none"
            stroke="#b58656"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Base Garment Silhouettes */}
          {id === 'hoodie-cream' && (
            <g>
              <path
                d="M 27 16 L 16 32 L 23 36 L 27 26 L 26 52 Q 44 55 62 52 L 61 26 L 65 36 L 72 32 L 61 16 Z"
                fill="#ede1cf"
                stroke="#7d6449"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M 32 15 Q 44 24 56 15 Q 51 11 37 11 Z"
                fill="#dfd0ba"
                stroke="#7d6449"
                strokeWidth="1.3"
              />
              <path
                d="M 34 38 L 54 38 L 56 49 L 32 49 Z"
                fill="#dfd0ba"
                stroke="#8f7456"
                strokeWidth="1.1"
              />
              <line x1="40" y1="20" x2="40" y2="31" stroke="#7d6449" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="48" y1="20" x2="48" y2="31" stroke="#7d6449" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M 29 19 Q 33 28 30 46" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}

          {id === 'sweater-sage' && (
            <g>
              <path
                d="M 27 17 L 16 34 L 23 37 L 27 27 L 27 52 Q 44 55 61 52 L 61 27 L 65 37 L 72 34 L 61 17 Z"
                fill="#6a9978"
                stroke="#385942"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <rect x="34" y="12" width="20" height="7" rx="3.5" fill="#568263" stroke="#385942" strokeWidth="1.3" />
              <line x1="36" y1="22" x2="36" y2="50" stroke="#4f7a5c" strokeWidth="1.4" />
              <line x1="44" y1="22" x2="44" y2="50" stroke="#4f7a5c" strokeWidth="1.4" />
              <line x1="52" y1="22" x2="52" y2="50" stroke="#4f7a5c" strokeWidth="1.4" />
              <path d="M 30 20 L 30 46" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {id === 'cardigan-preppy' && (
            <g>
              <path
                d="M 27 16 L 16 33 L 23 37 L 27 27 L 26 52 Q 44 55 62 52 L 61 27 L 65 37 L 72 33 L 61 16 Z"
                fill="#e8d5b7"
                stroke="#6e4f3a"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon points="36,16 52,16 44,31" fill="#ffffff" />
              <path d="M 36 16 L 44 31 L 52 16" fill="none" stroke="#6e4f3a" strokeWidth="2.2" strokeLinejoin="round" />
              <line x1="44" y1="31" x2="44" y2="52" stroke="#6e4f3a" strokeWidth="1.8" />
              <circle cx="44" cy="36" r="1.5" fill="#593d2b" />
              <circle cx="44" cy="43" r="1.5" fill="#593d2b" />
              <rect x="30" y="41" width="8" height="6" rx="1.5" fill="#d9c29f" stroke="#6e4f3a" strokeWidth="1" />
              <rect x="50" y="41" width="8" height="6" rx="1.5" fill="#d9c29f" stroke="#6e4f3a" strokeWidth="1" />
            </g>
          )}

          {id === 'shirt-tie' && (
            <g>
              <path
                d="M 27 16 L 17 31 L 24 35 L 28 26 L 28 52 L 60 52 L 60 26 L 64 35 L 71 31 L 61 16 Z"
                fill="#f7f9fc"
                stroke="#5b6d80"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon points="36,15 44,22 39,25 33,18" fill="#ffffff" stroke="#5b6d80" strokeWidth="1.1" />
              <polygon points="52,15 44,22 49,25 55,18" fill="#ffffff" stroke="#5b6d80" strokeWidth="1.1" />
              <polygon points="44,21 40,41 44,46 48,41" fill="#355c7d" stroke="#213d57" strokeWidth="1" />
            </g>
          )}

          {id === 'denim-overalls' && (
            <g>
              <path
                d="M 27 17 L 18 30 L 24 34 L 28 26 L 28 50 L 60 50 L 60 26 L 64 34 L 70 30 L 61 17 Z"
                fill="#fff3c4"
                stroke="#a68b4c"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M 32 17 L 36 17 L 36 27 L 52 27 L 52 17 L 56 17 L 59 53 L 29 53 Z"
                fill="#5279a8"
                stroke="#2f4e73"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="35" cy="28" r="1.7" fill="#f2c94c" />
              <circle cx="53" cy="28" r="1.7" fill="#f2c94c" />
              <rect x="38" y="34" width="12" height="9" rx="2" fill="#426794" stroke="#2f4e73" strokeWidth="1" />
            </g>
          )}

          {(id === 'floral-dress' || id === 'lolita-maid' || id === 'velvet-gown') && (
            <g>
              <path
                d="M 29 16 L 19 28 L 25 32 L 30 25 L 22 53 Q 44 58 66 53 L 58 25 L 63 32 L 69 28 L 59 16 Z"
                fill={primaryHex}
                stroke="#4a2832"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {id === 'floral-dress' && (
                <>
                  <path d="M 34 16 Q 44 24 54 16" fill="#fff7f9" stroke="#b55d72" strokeWidth="1.2" />
                  <circle cx="35" cy="39" r="2.6" fill="#fff7f9" />
                  <circle cx="49" cy="35" r="2.6" fill="#fff7f9" />
                  <circle cx="43" cy="47" r="2.6" fill="#fff7f9" />
                </>
              )}
              {id === 'lolita-maid' && (
                <>
                  <path d="M 33 27 L 55 27 L 59 52 Q 44 55 29 52 Z" fill="#fff7fa" stroke="#594d56" strokeWidth="1.2" />
                  <polygon points="38,19 44,22 38,25" fill="#e07a93" />
                  <polygon points="50,19 44,22 50,25" fill="#e07a93" />
                  <circle cx="44" cy="22" r="2" fill="#b84b68" />
                </>
              )}
              {id === 'velvet-gown' && (
                <>
                  <path d="M 32 18 Q 44 26 56 18" fill="none" stroke="#f5d6dc" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M 31 24 Q 28 38 26 50" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.2" strokeLinecap="round" />
                </>
              )}
            </g>
          )}

          {id === 'sailor-top' && (
            <g>
              <path
                d="M 27 16 L 17 31 L 24 35 L 28 26 L 28 52 L 60 52 L 60 26 L 64 35 L 71 31 L 61 16 Z"
                fill="#ffffff"
                stroke="#4a6480"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon points="29,16 59,16 44,31" fill="#345980" />
              <polygon points="39,28 49,28 44,38" fill="#c94756" />
            </g>
          )}

          {(id === 'varsity-jacket' || id === 'bomber-olive') && (
            <g>
              <path
                d="M 27 16 L 16 33 L 23 37 L 28 26 L 27 52 L 61 52 L 60 26 L 65 37 L 72 33 L 61 16 Z"
                fill={id === 'varsity-jacket' ? '#f7f4ed' : '#556b4d'}
                stroke="#2a3629"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M 28 16 L 60 16 L 61 52 L 27 52 Z"
                fill={primaryHex}
                stroke="#233044"
                strokeWidth="1.5"
              />
              {id === 'varsity-jacket' ? (
                <>
                  <line x1="44" y1="16" x2="44" y2="52" stroke="#f7f4ed" strokeWidth="2" />
                  <text x="33" y="34" fontSize="10" fontWeight="900" fill="#f7f4ed">M</text>
                </>
              ) : (
                <rect x="40" y="16" width="8" height="36" fill="#e6dccb" />
              )}
            </g>
          )}

          {(id === 'ao-dai-tet' || id === 'ao-dai-mint' || id === 'kimono-sakura') && (
            <g>
              <path
                d="M 28 16 L 17 32 L 23 36 L 29 26 L 24 54 L 42 54 L 44 38 L 46 54 L 64 54 L 59 26 L 65 36 L 71 32 L 60 16 Z"
                fill={primaryHex}
                stroke="#59252d"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {id === 'kimono-sakura' ? (
                <>
                  <line x1="36" y1="16" x2="49" y2="34" stroke="#ffffff" strokeWidth="2.2" />
                  <rect x="27" y="33" width="34" height="7" fill={secondaryHex} />
                </>
              ) : (
                <>
                  <rect x="37" y="13" width="14" height="5" rx="2" fill={primaryHex} stroke="#59252d" strokeWidth="1.2" />
                  <path d="M 38 18 Q 46 23 50 31" fill="none" stroke={secondaryHex} strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="47" cy="23" r="1.4" fill={secondaryHex} />
                  <circle cx="49" cy="28" r="1.4" fill={secondaryHex} />
                </>
              )}
            </g>
          )}

          {(id === 'dino-pajama' || id === 'bee-onesie') && (
            <g>
              <path
                d="M 27 16 L 16 33 L 23 37 L 28 26 L 27 52 Q 44 55 61 52 L 60 26 L 65 37 L 72 33 L 61 16 Z"
                fill={primaryHex}
                stroke="#3b3324"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {id === 'bee-onesie' ? (
                <>
                  <rect x="28" y="25" width="32" height="5" fill="#33291e" />
                  <rect x="28" y="36" width="32" height="5" fill="#33291e" />
                </>
              ) : (
                <ellipse cx="44" cy="36" rx="10" ry="12" fill="#e8f7ec" />
              )}
            </g>
          )}

          {id === 'tuxedo' && (
            <g>
              <path
                d="M 27 16 L 17 32 L 24 36 L 28 26 L 28 52 L 60 52 L 60 26 L 64 36 L 71 32 L 61 16 Z"
                fill="#2b2d38"
                stroke="#14151c"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon points="36,16 52,16 44,36" fill="#ffffff" />
              <polygon points="40,19 44,21 40,23" fill="#b84b5c" />
              <polygon points="48,19 44,21 48,23" fill="#b84b5c" />
            </g>
          )}

          {id === 'royal-cape' && (
            <g>
              <path
                d="M 28 16 L 18 53 Q 44 59 70 53 L 60 16 Z"
                fill="#8c2d3c"
                stroke="#4d141d"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <rect x="26" y="14" width="36" height="8" rx="4" fill="#f5e6c8" stroke="#8c6f3e" strokeWidth="1.3" />
              <circle cx="44" cy="24" r="3" fill="#f0c24f" stroke="#8c6412" strokeWidth="1" />
            </g>
          )}
        </g>
      )}

      {/* === SLOT: HEADWEAR (2.5D Clay Hat on Cushion Stand) === */}
      {slot === 'head' && id !== 'none' && (
        <g>
          {id === 'beret' && (
            <g transform="translate(44, 34) rotate(-8)">
              <ellipse cx="0" cy="2" rx="24" ry="10" fill="#b85d43" stroke="#632919" strokeWidth="1.7" />
              <ellipse cx="-6" cy="-1" rx="12" ry="4" fill="rgba(255,255,255,0.25)" />
              <line x1="0" y1="-8" x2="3" y2="-14" stroke="#632919" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}
          {id === 'sprout-clip' && (
            <g transform="translate(44, 42)">
              <path d="M 0 6 Q 0 -10 2 -18" fill="none" stroke="#458237" strokeWidth="2.8" strokeLinecap="round" />
              <ellipse cx="-8" cy="-18" rx="9" ry="5" transform="rotate(-22 -8 -18)" fill="#7ed169" stroke="#3c7330" strokeWidth="1.4" />
              <ellipse cx="9" cy="-19" rx="9" ry="5" transform="rotate(20 9 -19)" fill="#6ab859" stroke="#3c7330" strokeWidth="1.4" />
            </g>
          )}
          {id === 'beanie' && (
            <g transform="translate(44, 38)">
              <path d="M -21 4 C -19 -17, 19 -17, 21 4 Z" fill="#5d8a68" stroke="#324f39" strokeWidth="1.6" />
              <rect x="-23" y="1" width="46" height="8" rx="4" fill="#3f6348" stroke="#294230" strokeWidth="1.4" />
              <circle cx="0" cy="-16" r="5.5" fill="#f5ede0" stroke="#8c7b65" strokeWidth="1.3" />
            </g>
          )}
          {id === 'cap' && (
            <g transform="translate(42, 38)">
              <path d="M -20 3 C -18 -15, 18 -15, 20 3 Z" fill="#3d6b8c" stroke="#203b4f" strokeWidth="1.6" />
              <path d="M -16 2 Q 6 8 29 3 Q 22 -3 -16 2 Z" fill="#25445c" stroke="#182e3d" strokeWidth="1.3" />
              <circle cx="0" cy="-12" r="2" fill="#25445c" />
            </g>
          )}
          {id === 'ribbon' && (
            <g transform="translate(44, 34)">
              <polygon points="-20,-11 0,0 -20,11" fill="#e07a8c" stroke="#8f3546" strokeWidth="1.5" strokeLinejoin="round" />
              <polygon points="20,-11 0,0 20,11" fill="#e07a8c" stroke="#8f3546" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="0" cy="0" r="5" fill="#b34b5e" stroke="#782736" strokeWidth="1.4" />
            </g>
          )}
          {id === 'velvet-headband' && (
            <g transform="translate(44, 38)">
              <path d="M -22 10 C -24 -16, 24 -16, 22 10" fill="none" stroke="#a82c3e" strokeWidth="6" strokeLinecap="round" />
              <path d="M -16 -5 C -6 -13, 6 -13, 16 -5" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="15" cy="-8" r="4" fill="#f5d6dc" stroke="#821d2c" strokeWidth="1.2" />
            </g>
          )}
          {id === 'daisy-clip' && (
            <g transform="translate(44, 33)">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-10"
                  rx="5.5"
                  ry="9"
                  transform={`rotate(${deg})`}
                  fill="#ffffff"
                  stroke="#cbbba6"
                  strokeWidth="1.2"
                />
              ))}
              <circle cx="0" cy="0" r="6.5" fill="#f2be42" stroke="#a67914" strokeWidth="1.3" />
            </g>
          )}
          {id === 'non-la' && (
            <g transform="translate(44, 36)">
              <polygon points="-28,6 28,6 0,-16" fill="#ebd5a7" stroke="#997941" strokeWidth="1.6" strokeLinejoin="round" />
              <line x1="-18" y1="-2" x2="18" y2="-2" stroke="#c9ae77" strokeWidth="1.1" />
              <line x1="-10" y1="-8" x2="10" y2="-8" stroke="#c9ae77" strokeWidth="1.1" />
              <path d="M -14 6 Q 0 20 14 6" fill="none" stroke="#c95f6b" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {id === 'headphones' && (
            <g transform="translate(44, 36)">
              <path d="M -21 4 C -22 -20, 22 -20, 21 4" fill="none" stroke="#4a5568" strokeWidth="4.2" strokeLinecap="round" />
              <rect x="-26" y="-3" width="9" height="17" rx="4.5" fill="#88b3cf" stroke="#34495e" strokeWidth="1.5" />
              <rect x="17" y="-3" width="9" height="17" rx="4.5" fill="#88b3cf" stroke="#34495e" strokeWidth="1.5" />
            </g>
          )}
          {id === 'bear-hood' && (
            <g transform="translate(44, 36)">
              <circle cx="-16" cy="-12" r="7" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.5" />
              <circle cx="-16" cy="-12" r="3.5" fill="#ebd4be" />
              <circle cx="16" cy="-12" r="7" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.5" />
              <circle cx="16" cy="-12" r="3.5" fill="#ebd4be" />
              <path d="M -22 10 C -24 -14, 24 -14, 22 10 Q 0 15 -22 10 Z" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.6" />
              <ellipse cx="0" cy="2" rx="13" ry="9" fill="#f7efe6" />
            </g>
          )}
          {id === 'bunny-ears' && (
            <g transform="translate(44, 42)">
              <path d="M -18 4 C -14 -4, 14 -4, 18 4" fill="none" stroke="#d9a7b2" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="-9" cy="-14" rx="6" ry="15" fill="#fff7f9" stroke="#bf8c98" strokeWidth="1.4" />
              <ellipse cx="-9" cy="-13" rx="3" ry="10" fill="#f2aebc" />
              <ellipse cx="9" cy="-14" rx="6" ry="15" fill="#fff7f9" stroke="#bf8c98" strokeWidth="1.4" />
              <ellipse cx="9" cy="-13" rx="3" ry="10" fill="#f2aebc" />
            </g>
          )}
          {id === 'straw-hat' && (
            <g transform="translate(44, 38)">
              <ellipse cx="0" cy="3" rx="29" ry="7" fill="#e8cb8e" stroke="#997a3d" strokeWidth="1.5" />
              <path d="M -16 1 C -14 -13, 14 -13, 16 1 Z" fill="#f0d8a1" stroke="#997a3d" strokeWidth="1.5" />
              <rect x="-15" y="-2" width="30" height="4" fill="#c95f6b" />
            </g>
          )}
          {id === 'crown' && (
            <g transform="translate(44, 38)">
              <polygon
                points="-18,6 -21,-12 -9,-3 0,-16 9,-3 21,-12 18,6"
                fill="#f0c24f"
                stroke="#916812"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-2" r="2.5" fill="#d95b6c" />
              <circle cx="-11" cy="0" r="2" fill="#5294c9" />
              <circle cx="11" cy="0" r="2" fill="#5294c9" />
            </g>
          )}
          {id === 'wizard-hat' && (
            <g transform="translate(44, 40)">
              <ellipse cx="0" cy="3" rx="26" ry="6" fill="#4e3d73" stroke="#281d40" strokeWidth="1.5" />
              <polygon points="-15,2 15,2 3,-24" fill="#5b4885" stroke="#281d40" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="0" cy="-8" r="2.5" fill="#f2cf66" />
              <circle cx="-5" cy="-2" r="1.5" fill="#f2cf66" />
            </g>
          )}
        </g>
      )}

      {/* === SLOT: FACE / EYEWEAR (2.5D Clay Eyewear & Cheek Art) === */}
      {slot === 'face' && id !== 'none' && (
        <g transform="translate(44, 34)">
          {id === 'round-glasses' && (
            <g>
              <circle cx="-13" cy="0" r="9.5" fill="rgba(255,255,255,0.45)" stroke="#594433" strokeWidth="2.4" />
              <circle cx="13" cy="0" r="9.5" fill="rgba(255,255,255,0.45)" stroke="#594433" strokeWidth="2.4" />
              <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#594433" strokeWidth="2.4" />
              <line x1="-17" y1="-4" x2="-12" y2="-7" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}
          {id === 'square-glasses' && (
            <g>
              <rect x="-24" y="-8" width="19" height="15" rx="3.5" fill="rgba(255,248,235,0.5)" stroke="#2d2a28" strokeWidth="2.6" />
              <rect x="5" y="-8" width="19" height="15" rx="3.5" fill="rgba(255,248,235,0.5)" stroke="#2d2a28" strokeWidth="2.6" />
              <line x1="-5" y1="-2" x2="5" y2="-2" stroke="#2d2a28" strokeWidth="2.6" />
            </g>
          )}
          {id === 'sunglasses' && (
            <g>
              <rect x="-24" y="-8" width="19" height="14" rx="4" fill="#242429" stroke="#d4af37" strokeWidth="1.8" />
              <rect x="5" y="-8" width="19" height="14" rx="4" fill="#242429" stroke="#d4af37" strokeWidth="1.8" />
              <line x1="-5" y1="-3" x2="5" y2="-3" stroke="#d4af37" strokeWidth="2" />
              <line x1="-20" y1="-4" x2="-12" y2="2" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {id === 'heart-glasses' && (
            <g fill="#e36b84" stroke="#962942" strokeWidth="1.6">
              <path d="M -13 8 C -24 0, -23 -11, -13 -5 C -3 -11, -2 0, -13 8 Z" />
              <path d="M 13 8 C 2 0, 3 -11, 13 -5 C 23 -11, 24 0, 13 8 Z" />
              <line x1="-4" y1="-2" x2="4" y2="-2" strokeWidth="2" />
            </g>
          )}
          {id === 'sleep-mask' && (
            <g>
              <path d="M -24 -2 C -24 -12, -6 -12, 0 -6 C 6 -12, 24 -12, 24 -2 C 24 8, 8 10, 0 5 C -8 10, -24 8, -24 -2 Z" fill="#9cc2e6" stroke="#4b7299" strokeWidth="1.6" />
              <path d="M -16 -1 Q -12 3 -8 -1 M 8 -1 Q 12 3 16 -1" fill="none" stroke="#2f4f70" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}
          {id === 'monocle' && (
            <g>
              <circle cx="0" cy="-2" r="11" fill="rgba(255,255,255,0.45)" stroke="#d9a441" strokeWidth="2.5" />
              <path d="M 10 4 Q 14 16 6 20" fill="none" stroke="#d9a441" strokeWidth="1.6" strokeDasharray="2 2" />
            </g>
          )}
          {id === 'blush-cheeks' && (
            <g>
              <ellipse cx="-14" cy="0" rx="9" ry="5.5" fill="#f59eae" />
              <ellipse cx="14" cy="0" rx="9" ry="5.5" fill="#f59eae" />
              <line x1="-16" y1="-1" x2="-13" y2="2" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="12" y1="-1" x2="15" y2="2" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          )}
          {id === 'whisker-freckles' && (
            <g fill="#c97b63">
              <circle cx="-16" cy="-2" r="2.2" />
              <circle cx="-11" cy="2" r="2.2" />
              <circle cx="-17" cy="4" r="2.2" />
              <circle cx="16" cy="-2" r="2.2" />
              <circle cx="11" cy="2" r="2.2" />
              <circle cx="17" cy="4" r="2.2" />
            </g>
          )}
          {id === 'star-cheek' && (
            <polygon
              points="0,-13 3.5,-4 13,-4 5.5,2 8.5,11 0,5.5 -8.5,11 -5.5,2 -13,-4 -3.5,-4"
              fill="#f2c44e"
              stroke="#9e7211"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          )}
          {id === 'bandaid' && (
            <g transform="rotate(-16)">
              <rect x="-18" y="-6" width="36" height="12" rx="5" fill="#f0c9a5" stroke="#9e7048" strokeWidth="1.5" />
              <rect x="-6" y="-6" width="12" height="12" fill="#fae1c8" stroke="#c4956c" strokeWidth="1" />
            </g>
          )}
        </g>
      )}

      {/* === SLOT: NECKWEAR (2.5D Clay Scarf / Collar) === */}
      {slot === 'neck' && id !== 'none' && (
        <g transform="translate(44, 32)">
          {(id === 'red-scarf' || id === 'plaid-scarf') && (
            <g>
              <rect x="-22" y="-8" width="44" height="13" rx="6.5" fill={primaryHex} stroke="#592222" strokeWidth="1.6" />
              <rect x="3" y="2" width="11" height="19" rx="4" fill={primaryHex} stroke="#592222" strokeWidth="1.5" />
              {id === 'plaid-scarf' && (
                <>
                  <line x1="-14" y1="-8" x2="-14" y2="5" stroke={secondaryHex} strokeWidth="2" />
                  <line x1="0" y1="-8" x2="0" y2="5" stroke={secondaryHex} strokeWidth="2" />
                  <line x1="14" y1="-8" x2="14" y2="5" stroke={secondaryHex} strokeWidth="2" />
                </>
              )}
            </g>
          )}
          {id === 'gold-bell' && (
            <g>
              <ellipse cx="0" cy="-2" rx="20" ry="7" fill="none" stroke="#3d7099" strokeWidth="5" />
              <circle cx="0" cy="8" r="7" fill="#f2c14e" stroke="#8c6412" strokeWidth="1.5" />
              <circle cx="0" cy="10" r="1.8" fill="#593d06" />
            </g>
          )}
          {id === 'silver-fish' && (
            <g>
              <path d="M -18 -6 Q 0 12 18 -6" fill="none" stroke="#9aaab8" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="0" cy="9" rx="8" ry="4.5" fill="#dbe4ed" stroke="#5d7285" strokeWidth="1.4" />
              <polygon points="7,9 12,5 12,13" fill="#dbe4ed" stroke="#5d7285" strokeWidth="1.2" />
            </g>
          )}
          {id === 'bandana' && (
            <polygon points="-22,-6 22,-6 0,18" fill="#d97a43" stroke="#854018" strokeWidth="1.6" strokeLinejoin="round" />
          )}
          {id === 'bowtie' && (
            <g>
              <polygon points="-18,-10 0,0 -18,10" fill="#b84b5c" stroke="#6e202c" strokeWidth="1.5" strokeLinejoin="round" />
              <polygon points="18,-10 0,0 18,10" fill="#b84b5c" stroke="#6e202c" strokeWidth="1.5" strokeLinejoin="round" />
              <rect x="-4" y="-4.5" width="8" height="9" rx="2.5" fill="#822937" />
            </g>
          )}
          {id === 'pearl-collar' && (
            <g fill="#fffdf7" stroke="#b0a189" strokeWidth="1.2">
              {[-18, -12, -6, 0, 6, 12, 18].map((x) => (
                <circle key={x} cx={x} cy={Math.abs(x) * -0.18 + 4} r="3.8" />
              ))}
            </g>
          )}
          {id === 'heart-choker' && (
            <g>
              <rect x="-21" y="-5" width="42" height="5" rx="2.5" fill="#2c2426" />
              <path d="M 0 13 C -9 6, -8 -2, 0 3 C 8 -2, 9 6, 0 13 Z" fill="#e3768e" stroke="#8f3046" strokeWidth="1.3" />
            </g>
          )}
        </g>
      )}

      {/* === SLOT: PROPS & BACKPACKS (2.5D Clay Objects) === */}
      {slot === 'prop' && id !== 'none' && (
        <g transform="translate(44, 33)">
          {id === 'boba-tea' && (
            <g>
              <line x1="2" y1="-22" x2="0" y2="-6" stroke="#4a3222" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M -11 -8 C -10 -15, 10 -15, 11 -8 Z" fill="rgba(255,255,255,0.65)" stroke="#7a583b" strokeWidth="1.4" />
              <polygon points="-11,-8 11,-8 9,18 -9,18" fill="#dfb995" stroke="#7a583b" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="-4" cy="13" r="2" fill="#362214" />
              <circle cx="1" cy="14" r="2" fill="#362214" />
              <circle cx="5" cy="12" r="2" fill="#362214" />
            </g>
          )}
          {id === 'iced-coffee' && (
            <g>
              <line x1="3" y1="-21" x2="1" y2="-6" stroke="#3c6e47" strokeWidth="2.8" strokeLinecap="round" />
              <polygon points="-11,-7 11,-7 9,18 -9,18" fill="#6e472b" stroke="#3d2412" strokeWidth="1.5" strokeLinejoin="round" />
              <polygon points="-9.5,9 9.5,9 9,18 -9,18" fill="#f5ebe0" />
            </g>
          )}
          {id === 'taiyaki' && (
            <g transform="rotate(-12)">
              <ellipse cx="-3" cy="0" rx="15" ry="10" fill="#db984c" stroke="#824e18" strokeWidth="1.6" />
              <polygon points="10,0 20,-8 20,8" fill="#db984c" stroke="#824e18" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="-10" cy="-2" r="1.8" fill="#4f2d0b" />
            </g>
          )}
          {id === 'school-bag' && (
            <g>
              <path d="M -8 -15 C -8 -21, 8 -21, 8 -15" fill="none" stroke="#5c361e" strokeWidth="2.5" />
              <rect x="-16" y="-14" width="32" height="30" rx="7" fill="#9c623e" stroke="#5c361e" strokeWidth="1.6" />
              <path d="M -16 -6 Q 0 5 16 -6" fill="#b3744d" stroke="#5c361e" strokeWidth="1.4" />
              <rect x="-3" y="-1" width="6" height="7" rx="1.5" fill="#f0c24f" />
            </g>
          )}
          {id === 'duck-bag' && (
            <g>
              <rect x="-16" y="-13" width="32" height="29" rx="12" fill="#f5ca3c" stroke="#997311" strokeWidth="1.6" />
              <circle cx="-6" cy="-3" r="2" fill="#2e2418" />
              <circle cx="6" cy="-3" r="2" fill="#2e2418" />
              <ellipse cx="0" cy="2" rx="6" ry="3.5" fill="#e87a38" stroke="#994211" strokeWidth="1.2" />
            </g>
          )}
          {id === 'retro-camera' && (
            <g>
              <rect x="-18" y="-10" width="36" height="24" rx="5" fill="#3a3d42" stroke="#1d1f22" strokeWidth="1.6" />
              <rect x="-18" y="-10" width="36" height="7" rx="3" fill="#d4c7b4" stroke="#6e6252" strokeWidth="1.2" />
              <rect x="-12" y="-14" width="8" height="4" rx="1" fill="#c9a26b" />
              <circle cx="2" cy="3" r="8" fill="#242930" stroke="#d4c7b4" strokeWidth="2" />
              <circle cx="0" cy="1" r="2" fill="rgba(255,255,255,0.5)" />
            </g>
          )}
          {id === 'tulip-bouquet' && (
            <g>
              <circle cx="-6" cy="-9" r="6" fill="#eb7c96" stroke="#9e3953" strokeWidth="1.3" />
              <circle cx="6" cy="-8" r="6" fill="#f59cb2" stroke="#9e3953" strokeWidth="1.3" />
              <polygon points="-11,-1 11,-1 0,19" fill="#f5e6cf" stroke="#a68963" strokeWidth="1.4" strokeLinejoin="round" />
            </g>
          )}
          {id === 'peach-blossom' && (
            <g>
              <path d="M -14 16 Q -2 2 14 -14" fill="none" stroke="#6e4730" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M -2 2 L -12 -8" fill="none" stroke="#6e4730" strokeWidth="2" strokeLinecap="round" />
              <circle cx="11" cy="-12" r="5" fill="#f28ca6" />
              <circle cx="1" cy="-3" r="5.5" fill="#f7a8bc" />
              <circle cx="-11" cy="-8" r="4.5" fill="#f28ca6" />
            </g>
          )}
          {id === 'acoustic-guitar' && (
            <g transform="rotate(-28)">
              <rect x="-2.5" y="-23" width="5" height="19" fill="#593418" />
              <ellipse cx="0" cy="5" rx="13" ry="11" fill="#c47d44" stroke="#593418" strokeWidth="1.6" />
              <circle cx="0" cy="5" r="4" fill="#3d220e" />
            </g>
          )}
          {id === 'star-wand' && (
            <g transform="rotate(-24)">
              <line x1="0" y1="-4" x2="0" y2="19" stroke="#e07a9a" strokeWidth="3.5" strokeLinecap="round" />
              <polygon
                points="0,-18 3,-10 11,-10 5,-5 7,3 0,-2 -7,3 -5,-5 -11,-10 -3,-10"
                fill="#f2c94c"
                stroke="#9c7111"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}
          {id === 'angel-wings' && (
            <g>
              <path d="M -3 4 C -28 -14, -32 16, -6 16 Z" fill="#ffffff" stroke="#a8c2db" strokeWidth="1.6" />
              <path d="M 3 4 C 28 -14, 32 16, 6 16 Z" fill="#ffffff" stroke="#a8c2db" strokeWidth="1.6" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
});

/**
 * 2.5D Clay Studio Preview for Window Sill Props (replaces emojis on the `Cửa sổ` tab).
 */
export const WindowDecorPreview = React.memo(function WindowDecorPreview({
  id,
}: {
  id: CatDecorId;
}) {
  return (
    <svg
      viewBox="0 0 88 62"
      className="h-12 w-full select-none overflow-visible"
      aria-hidden="true"
    >
      <ellipse cx="44" cy="54" rx="22" ry="4.5" fill="rgba(52, 34, 18, 0.12)" />

      {id === 'steaming-mug' && (
        <g transform="translate(44, 34)">
          <path d="M -5 -18 Q -8 -13 -4 -9 M 3 -19 Q 0 -14 4 -9" fill="none" stroke="#b89d82" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 11 -4 C 18 -4, 18 8, 11 8" fill="none" stroke="#8c5a38" strokeWidth="2.8" />
          <rect x="-13" y="-7" width="24" height="21" rx="5" fill="#f5e8d3" stroke="#7a4e30" strokeWidth="1.6" />
          <ellipse cx="-1" cy="-6" rx="10" ry="2.8" fill="#6e4427" />
        </g>
      )}
      {id === 'cactus' && (
        <g transform="translate(44, 36)">
          <polygon points="-11,2 11,2 8,16 -8,16" fill="#c9744c" stroke="#7d4022" strokeWidth="1.5" />
          <path d="M -6 2 C -6 -16, 6 -16, 6 2 Z" fill="#5da665" stroke="#316337" strokeWidth="1.5" />
          <circle cx="0" cy="-14" r="3" fill="#f28ca6" />
        </g>
      )}
      {id === 'fairy-lights' && (
        <g transform="translate(44, 28)">
          <path d="M -28 -6 Q 0 8 28 -6" fill="none" stroke="#7a5e42" strokeWidth="1.6" />
          {[-18, -6, 6, 18].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={idx % 2 === 0 ? 1 : 4}
              r="5"
              fill="#ffe484"
              stroke="#c49425"
              strokeWidth="1.3"
            />
          ))}
        </g>
      )}
      {id === 'books' && (
        <g transform="translate(44, 36)">
          <rect x="-18" y="6" width="36" height="8" rx="2" fill="#4d7a99" stroke="#29485e" strokeWidth="1.4" />
          <rect x="-15" y="-2" width="31" height="8" rx="2" fill="#c45b5b" stroke="#782c2c" strokeWidth="1.4" />
          <rect x="-13" y="-10" width="26" height="8" rx="2" fill="#d9a441" stroke="#855e14" strokeWidth="1.4" />
        </g>
      )}
      {id === 'pothos-vine' && (
        <g transform="translate(44, 32)">
          <polygon points="-10,-6 10,-6 7,8 -7,8" fill="#b87a52" stroke="#6e4226" strokeWidth="1.5" />
          <circle cx="-9" cy="-9" r="6" fill="#63ad6b" stroke="#316337" strokeWidth="1.3" />
          <circle cx="3" cy="-11" r="6.5" fill="#74bf7c" stroke="#316337" strokeWidth="1.3" />
          <circle cx="11" cy="3" r="4.5" fill="#63ad6b" stroke="#316337" strokeWidth="1.2" />
          <circle cx="14" cy="13" r="4" fill="#74bf7c" stroke="#316337" strokeWidth="1.2" />
        </g>
      )}
      {id === 'amber-candle' && (
        <g transform="translate(44, 36)">
          <rect x="-10" y="-4" width="20" height="19" rx="4" fill="#d99b52" stroke="#7d501d" strokeWidth="1.5" />
          <path d="M 0 -16 C -5 -10, -4 -5, 0 -5 C 4 -5, 5 -10, 0 -16 Z" fill="#ffcf5c" stroke="#d48217" strokeWidth="1.1" />
        </g>
      )}
      {id === 'wind-chime' && (
        <g transform="translate(44, 26)">
          <line x1="0" y1="-12" x2="0" y2="20" stroke="#7a6855" strokeWidth="1.3" />
          <path d="M -12 -2 C -12 -13, 12 -13, 12 -2 Z" fill="rgba(186, 224, 245, 0.78)" stroke="#5b8ca8" strokeWidth="1.5" />
          <rect x="-3" y="12" width="6" height="12" rx="1.5" fill="#f2b8c6" stroke="#a65b6d" strokeWidth="1.1" />
        </g>
      )}
      {id === 'moon-lamp' && (
        <g transform="translate(44, 33)">
          <rect x="-9" y="13" width="18" height="4" rx="2" fill="#8c623e" />
          <path
            d="M 6 -13 A 14 14 0 1 0 14 9 A 11 11 0 1 1 6 -13 Z"
            fill="#ffe89c"
            stroke="#b88d28"
            strokeWidth="1.5"
          />
        </g>
      )}
    </svg>
  );
});

/**
 * Renders the 2.5D Clay Front-View Cat (used inside the standing mirror AND adaptable on the window sill).
 * Supports automatic Blender WebP layer overrides whenever `hasBlenderSprite` is enabled on an item.
 */
export const ClayMirrorFrontCatSvg = React.memo(function ClayMirrorFrontCatSvg({
  outfit,
  transform = 'translate(248, 128)',
  mood,
  forceHeadphones = false,
}: {
  outfit: CatOutfit;
  transform?: string;
  mood?: CatMood;
  forceHeadphones?: boolean;
}) {
  const fur = outfit.furHex || '#f5efe6';
  const swatch =
    CAT_FUR_SWATCHES.find((s) => s.hex.toLowerCase() === fur.toLowerCase()) ||
    CAT_FUR_SWATCHES[0];
  const isDarkFur = fur.toLowerCase() === '#3d3c42';
  const strokeHex = isDarkFur ? '#1e1d22' : '#4a382b';

  const bodyMeta = getWardrobeItem('body', outfit.body);
  const headMeta = getWardrobeItem('head', outfit.head);
  const faceMeta = getWardrobeItem('face', outfit.face);
  const neckMeta = getWardrobeItem('neck', outfit.neck);
  const propMeta = getWardrobeItem('prop', outfit.prop);

  return (
    <g transform={transform}>
      {/* Back Wings / Royal Cape behind body */}
      {outfit.prop === 'angel-wings' && (
        <g>
          <path
            d="M -22 8 C -48 -8, -52 24, -24 30 Z"
            fill="#ffffff"
            stroke="#bfd4e8"
            strokeWidth="1.6"
          />
          <path
            d="M 22 8 C 48 -8, 52 24, 24 30 Z"
            fill="#ffffff"
            stroke="#bfd4e8"
            strokeWidth="1.6"
          />
        </g>
      )}
      {outfit.body === 'royal-cape' && (
        <path
          d="M -26 4 L -35 53 Q 0 61 35 53 L 26 4 Z"
          fill="#8c2d3c"
          stroke="#591923"
          strokeWidth="1.6"
        />
      )}

      {/* Tail with soft plush outline */}
      <path
        d="M 22 44 C 42 40, 46 20, 35 16"
        fill="none"
        stroke={fur}
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d="M 22 44 C 42 40, 46 20, 35 16"
        fill="none"
        stroke={strokeHex}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Plush 2.5D Torso Base + Clay Belly Sheen */}
      <path
        d="M -22 8 C -26 26, -25 48, -16 54 L 16 54 C 25 48, 26 26, 22 8 Z"
        fill={fur}
        stroke={strokeHex}
        strokeWidth="1.8"
      />
      <ellipse
        cx="-6"
        cy="28"
        rx="8"
        ry="14"
        fill="rgba(255,255,255,0.22)"
      />

      {/* BODY CLOTHES (Front View — All 18 Outfits + Blender Sprite Hook) */}
      {bodyMeta?.hasBlenderSprite ? (
        <image
          href={getBlenderSpriteUrl('front', 'body', outfit.body)}
          x="-38"
          y="-2"
          width="76"
          height="64"
        />
      ) : (
        <>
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
                strokeWidth="1.1"
              />
              <line x1="-5" y1="12" x2="-5" y2="26" stroke="#7c6348" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="5" y1="12" x2="5" y2="26" stroke="#7c6348" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          )}
          {outfit.body === 'cardigan-preppy' && (
            <g>
              <path
                d="M -24 8 L -26 53 L 26 53 L 24 8 Z"
                fill="#e8d5b7"
                stroke="#6e4f3a"
                strokeWidth="1.6"
              />
              <polygon points="-9,8 9,8 0,25" fill="#ffffff" />
              <path d="M -9 8 L 0 25 L 9 8" fill="none" stroke="#6e4f3a" strokeWidth="2.2" />
              <line x1="0" y1="25" x2="0" y2="53" stroke="#6e4f3a" strokeWidth="1.6" />
              <circle cx="0" cy="33" r="1.5" fill="#593d2b" />
              <circle cx="0" cy="42" r="1.5" fill="#593d2b" />
            </g>
          )}
          {outfit.body === 'shirt-tie' && (
            <g>
              <path d="M -23 8 L -25 53 L 25 53 L 23 8 Z" fill="#f7f9fc" stroke="#6d7f91" strokeWidth="1.5" />
              <polygon points="-9,8 0,16 -3,19 -12,11" fill="#ffffff" stroke="#6d7f91" strokeWidth="1" />
              <polygon points="9,8 0,16 3,19 12,11" fill="#ffffff" stroke="#6d7f91" strokeWidth="1" />
              <polygon points="0,15 -4,38 0,44 4,38" fill="#355c7d" />
            </g>
          )}
          {outfit.body === 'denim-overalls' && (
            <g>
              <path d="M -23 8 L -25 53 L 25 53 L 23 8 Z" fill="#fff3c4" stroke="#a68b4c" strokeWidth="1.4" />
              <path d="M -14 8 L -9 8 L -9 20 L 9 20 L 9 8 L 14 8 L 22 53 L -22 53 Z" fill="#5279a8" stroke="#2f4e73" strokeWidth="1.5" />
              <circle cx="-11" cy="22" r="1.8" fill="#f2c94c" />
              <circle cx="11" cy="22" r="1.8" fill="#f2c94c" />
              <rect x="-7" y="29" width="14" height="10" rx="2" fill="#426794" stroke="#2f4e73" strokeWidth="1" />
            </g>
          )}
          {outfit.body === 'floral-dress' && (
            <g>
              <path d="M -21 9 L -31 53 Q 0 58 31 53 L 21 9 Z" fill="#f4b6c6" stroke="#a8566b" strokeWidth="1.5" />
              <path d="M -14 9 Q 0 18 14 9" fill="#fff7f9" stroke="#c9778b" strokeWidth="1.2" />
              <circle cx="-10" cy="34" r="2.5" fill="#fff5f7" />
              <circle cx="9" cy="28" r="2.5" fill="#fff5f7" />
              <circle cx="2" cy="43" r="2.5" fill="#fff5f7" />
            </g>
          )}
          {outfit.body === 'lolita-maid' && (
            <g>
              <path d="M -21 9 L -32 53 Q 0 58 32 53 L 21 9 Z" fill="#38343e" stroke="#1e1b22" strokeWidth="1.5" />
              <path d="M -13 22 L 13 22 L 19 52 Q 0 56 -19 52 Z" fill="#fff7fa" stroke="#bfb0b7" strokeWidth="1.2" />
              <polygon points="-7,13 0,16 -7,19" fill="#e07a93" />
              <polygon points="7,13 0,16 7,19" fill="#e07a93" />
            </g>
          )}
          {outfit.body === 'tuxedo' && (
            <g>
              <path d="M -24 8 L -26 53 L 26 53 L 24 8 Z" fill="#2b2d38" stroke="#161820" strokeWidth="1.5" />
              <polygon points="-10,8 10,8 0,34" fill="#ffffff" />
              <circle cx="0" cy="20" r="1.4" fill="#2b2d38" />
              <circle cx="0" cy="26" r="1.4" fill="#2b2d38" />
            </g>
          )}
          {outfit.body === 'velvet-gown' && (
            <g>
              <path d="M -20 10 L -33 54 Q 0 60 33 54 L 20 10 Z" fill="#9e3346" stroke="#611825" strokeWidth="1.5" />
              <path d="M -18 12 Q 0 21 18 12" fill="none" stroke="#f5d6dc" strokeWidth="2.5" />
            </g>
          )}
          {outfit.body === 'varsity-jacket' && (
            <g>
              <path d="M -25 8 C -29 28, -27 48, -20 53 L 20 53 C 27 48, 29 28, 25 8 Z" fill="#f7f4ed" stroke="#233659" strokeWidth="1.5" />
              <path d="M -16 8 L 16 8 L 18 53 L -18 53 Z" fill="#2e4a7d" />
              <line x1="0" y1="8" x2="0" y2="53" stroke="#f7f4ed" strokeWidth="1.8" />
              <circle cx="-8" cy="24" r="3.5" fill="#f2c94c" />
            </g>
          )}
          {outfit.body === 'bomber-olive' && (
            <g>
              <path d="M -25 8 C -28 28, -27 48, -20 53 L 20 53 C 27 48, 28 28, 25 8 Z" fill="#556b4d" stroke="#34452e" strokeWidth="1.5" />
              <rect x="-5" y="8" width="10" height="45" fill="#eae2d3" />
              <line x1="0" y1="8" x2="0" y2="53" stroke="#8c7f6c" strokeWidth="1.2" />
            </g>
          )}
          {outfit.body === 'sweater-sage' && (
            <g>
              <path d="M -24 7 L -25 53 L 25 53 L 24 7 Z" fill="#6a9978" stroke="#3f6349" strokeWidth="1.5" />
              <rect x="-15" y="4" width="30" height="8" rx="4" fill="#588565" />
              <line x1="-10" y1="16" x2="-10" y2="50" stroke="#537d5f" strokeWidth="1.2" />
              <line x1="0" y1="16" x2="0" y2="50" stroke="#537d5f" strokeWidth="1.2" />
              <line x1="10" y1="16" x2="10" y2="50" stroke="#537d5f" strokeWidth="1.2" />
            </g>
          )}
          {(outfit.body === 'ao-dai-tet' || outfit.body === 'ao-dai-mint') && (
            <g>
              <path
                d="M -23 8 L -28 54 L -2 54 L 0 36 L 2 54 L 28 54 L 23 8 Z"
                fill={outfit.body === 'ao-dai-tet' ? '#c83e4d' : '#3e7a8c'}
                stroke={outfit.body === 'ao-dai-tet' ? '#781d27' : '#214854'}
                strokeWidth="1.5"
              />
              <path
                d="M -8 9 Q 6 16 11 28"
                fill="none"
                stroke={outfit.body === 'ao-dai-tet' ? '#f5d37a' : '#e8f2f5'}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle
                cx="6"
                cy="18"
                r="1.6"
                fill={outfit.body === 'ao-dai-tet' ? '#f5d37a' : '#e8f2f5'}
              />
            </g>
          )}
          {outfit.body === 'kimono-sakura' && (
            <g>
              <path d="M -24 8 L -28 53 L 28 53 L 24 8 Z" fill="#f7cbd6" stroke="#b55d73" strokeWidth="1.5" />
              <line x1="-10" y1="8" x2="8" y2="32" stroke="#ffffff" strokeWidth="2.5" />
              <line x1="10" y1="8" x2="-4" y2="25" stroke="#ffffff" strokeWidth="2.5" />
              <rect x="-25" y="29" width="50" height="9" fill="#c95b76" />
            </g>
          )}
          {outfit.body === 'sailor-top' && (
            <g>
              <path d="M -23 8 L -25 53 L 25 53 L 23 8 Z" fill="#ffffff" stroke="#59738f" strokeWidth="1.5" />
              <polygon points="-20,8 20,8 0,25" fill="#345980" />
              <polygon points="-5,22 5,22 0,32" fill="#c94756" />
            </g>
          )}
          {outfit.body === 'dino-pajama' && (
            <g>
              <path d="M -25 7 L -26 53 L 26 53 L 25 7 Z" fill="#7cc48e" stroke="#467d54" strokeWidth="1.5" />
              <ellipse cx="0" cy="34" rx="13" ry="16" fill="#e8f7ec" />
            </g>
          )}
          {outfit.body === 'bee-onesie' && (
            <g>
              <path d="M -25 7 L -26 53 L 26 53 L 25 7 Z" fill="#f2c138" stroke="#6e5311" strokeWidth="1.5" />
              <rect x="-24" y="18" width="48" height="6" fill="#33291e" />
              <rect x="-25" y="31" width="50" height="6" fill="#33291e" />
              <rect x="-25" y="44" width="50" height="5" fill="#33291e" />
            </g>
          )}
          {outfit.body === 'royal-cape' && (
            <rect x="-16" y="7" width="32" height="9" rx="4" fill="#f5e6c8" stroke="#9e7f47" strokeWidth="1.2" />
          )}
        </>
      )}

      {/* Plush Front Paws */}
      <ellipse cx="-11" cy="53" rx="6.5" ry="4" fill={fur} stroke={strokeHex} strokeWidth="1.5" />
      <ellipse cx="11" cy="53" rx="6.5" ry="4" fill={fur} stroke={strokeHex} strokeWidth="1.5" />

      {/* NECK ACCESSORIES */}
      {neckMeta?.hasBlenderSprite ? (
        <image
          href={getBlenderSpriteUrl('front', 'neck', outfit.neck)}
          x="-24"
          y="-2"
          width="48"
          height="32"
        />
      ) : (
        <>
          {(outfit.neck === 'red-scarf' || outfit.neck === 'plaid-scarf') && (
            <g>
              <rect
                x="-20"
                y="3"
                width="40"
                height="10"
                rx="5"
                fill={outfit.neck === 'plaid-scarf' ? '#c99b68' : '#c44747'}
                stroke="#6b2820"
                strokeWidth="1.2"
              />
              <rect
                x="4"
                y="10"
                width="9"
                height="19"
                rx="3"
                fill={outfit.neck === 'plaid-scarf' ? '#c99b68' : '#c44747'}
                stroke="#6b2820"
                strokeWidth="1.2"
              />
              {outfit.neck === 'plaid-scarf' && (
                <>
                  <line x1="-10" y1="3" x2="-10" y2="13" stroke="#7a2e2e" strokeWidth="1.8" />
                  <line x1="2" y1="3" x2="2" y2="13" stroke="#7a2e2e" strokeWidth="1.8" />
                </>
              )}
            </g>
          )}
          {outfit.neck === 'gold-bell' && (
            <g>
              <rect x="-17" y="5" width="34" height="5" rx="2.5" fill="#3d7099" />
              <circle cx="0" cy="11" r="5" fill="#f2c14e" stroke="#996f14" strokeWidth="1.2" />
              <circle cx="0" cy="12" r="1.2" fill="#6b4b08" />
            </g>
          )}
          {outfit.neck === 'silver-fish' && (
            <g>
              <path d="M -15 6 Q 0 16 15 6" fill="none" stroke="#a6b5c4" strokeWidth="1.8" />
              <ellipse cx="0" cy="15" rx="5.5" ry="3" fill="#dbe4ed" stroke="#5d7285" strokeWidth="1" />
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
        </>
      )}

      {/* HEAD & EARS (2.5D Plush Clay Head) */}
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

        {/* Bear hood outer cowl behind cheeks if worn */}
        {outfit.head === 'bear-hood' && !headMeta?.hasBlenderSprite && (
          <g>
            <circle cx="-21" cy="-22" r="7" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.5" />
            <circle cx="-21" cy="-22" r="3.5" fill="#ebd4be" />
            <circle cx="21" cy="-22" r="7" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.5" />
            <circle cx="21" cy="-22" r="3.5" fill="#ebd4be" />
            <ellipse cx="0" cy="-1" rx="30" ry="26" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.6" />
          </g>
        )}

        <ellipse
          cx="0"
          cy="0"
          rx="27"
          ry="23"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="1.8"
        />
        {/* 2.5D Clay Forehead Specular Highlight */}
        <ellipse
          cx="-8"
          cy="-12"
          rx="10"
          ry="4.5"
          transform="rotate(-12 -8 -12)"
          fill="rgba(255,255,255,0.28)"
        />

        {/* Eyes, Nose, Mouth */}
        {mood === 'sleepy' ? (
          <>
            <path
              d="M -14 -1 Q -10 3 -6 -1"
              fill="none"
              stroke={isDarkFur ? '#ffe9a8' : '#2e2118'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M 6 -1 Q 10 3 14 -1"
              fill="none"
              stroke={isDarkFur ? '#ffe9a8' : '#2e2118'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </>
        ) : mood === 'happy' || mood === 'love' ? (
          <>
            <path
              d="M -14 0 Q -10 -5 -6 0"
              fill="none"
              stroke={isDarkFur ? '#ffe9a8' : '#2e2118'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M 6 0 Q 10 -5 14 0"
              fill="none"
              stroke={isDarkFur ? '#ffe9a8' : '#2e2118'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="-10" cy="-1" r="3.1" fill={isDarkFur ? '#ffe9a8' : '#2e2118'} />
            <circle cx="-11" cy="-2.2" r="1.1" fill="#ffffff" />
            <circle cx="10" cy="-1" r="3.1" fill={isDarkFur ? '#ffe9a8' : '#2e2118'} />
            <circle cx="9" cy="-2.2" r="1.1" fill="#ffffff" />
          </>
        )}

        <ellipse cx="0" cy="5.2" rx="2.8" ry="2" fill="#e38895" />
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
        {faceMeta?.hasBlenderSprite ? (
          <image
            href={getBlenderSpriteUrl('front', 'face', outfit.face)}
            x="-28"
            y="-18"
            width="56"
            height="36"
          />
        ) : (
          <>
            {outfit.face === 'blush-cheeks' && (
              <>
                <ellipse cx="-16" cy="5" rx="5" ry="3" fill="#f299a9" opacity="0.72" />
                <ellipse cx="16" cy="5" rx="5" ry="3" fill="#f299a9" opacity="0.72" />
              </>
            )}
            {outfit.face === 'whisker-freckles' && (
              <g fill="#c97b63">
                <circle cx="-15" cy="4" r="1.2" />
                <circle cx="-18" cy="6" r="1.2" />
                <circle cx="-13" cy="7" r="1.2" />
                <circle cx="15" cy="4" r="1.2" />
                <circle cx="18" cy="6" r="1.2" />
                <circle cx="13" cy="7" r="1.2" />
              </g>
            )}
            {outfit.face === 'round-glasses' && (
              <g fill="rgba(255,255,255,0.22)" stroke="#594433" strokeWidth="1.8">
                <circle cx="-10" cy="-1" r="7" />
                <circle cx="10" cy="-1" r="7" />
                <line x1="-3" y1="-1" x2="3" y2="-1" />
              </g>
            )}
            {outfit.face === 'square-glasses' && (
              <g fill="rgba(255,248,235,0.22)" stroke="#2d2a28" strokeWidth="2">
                <rect x="-18" y="-6.5" width="14" height="11" rx="2.5" />
                <rect x="4" y="-6.5" width="14" height="11" rx="2.5" />
                <line x1="-4" y1="-2" x2="4" y2="-2" />
              </g>
            )}
            {outfit.face === 'sleep-mask' && (
              <g transform="translate(0, -13)">
                <rect x="-20" y="-5" width="40" height="10" rx="5" fill="#9cc2e6" stroke="#4b7299" strokeWidth="1.2" />
                <path d="M -13 0 Q -9 3 -5 0 M 5 0 Q 9 3 13 0" fill="none" stroke="#2f4f70" strokeWidth="1.3" strokeLinecap="round" />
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
              <g fill="#e36b84" fillOpacity="0.8" stroke="#9e2d47" strokeWidth="1.2">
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
              <g fill="rgba(255,255,255,0.22)" stroke="#d9a441" strokeWidth="1.6">
                <circle cx="10" cy="-1" r="7" />
                <path d="M 16 4 Q 18 14 13 20" fill="none" strokeWidth="1" />
              </g>
            )}
            {outfit.face === 'star-cheek' && (
              <circle cx="16" cy="5" r="3.2" fill="#f2c44e" stroke="#b58319" strokeWidth="0.8" />
            )}
          </>
        )}

        {/* HEAD ITEMS */}
        {headMeta?.hasBlenderSprite ? (
          <image
            href={getBlenderSpriteUrl('front', 'head', outfit.head)}
            x="-36"
            y="-46"
            width="72"
            height="48"
          />
        ) : (
          <>
            {outfit.head === 'beret' && (
              <g transform="translate(-2, -21) rotate(-8)">
                <ellipse cx="0" cy="0" rx="22" ry="8.5" fill="#b85d43" stroke="#6e2f1d" strokeWidth="1.4" />
                <line x1="0" y1="-8" x2="2" y2="-12" stroke="#6e2f1d" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
            {outfit.head === 'sprout-clip' && (
              <g transform="translate(0, -23)">
                <path d="M 0 2 Q 0 -7 1 -12" fill="none" stroke="#458237" strokeWidth="2.2" strokeLinecap="round" />
                <ellipse cx="-5" cy="-12" rx="6" ry="3.2" transform="rotate(-20 -5 -12)" fill="#7ed169" stroke="#3c7330" strokeWidth="1" />
                <ellipse cx="6" cy="-12" rx="6" ry="3.2" transform="rotate(20 6 -12)" fill="#6ab859" stroke="#3c7330" strokeWidth="1" />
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
            {outfit.head === 'velvet-headband' && (
              <path
                d="M -24 -6 C -22 -27, 22 -27, 24 -6"
                fill="none"
                stroke="#a82c3e"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            )}
            {outfit.head === 'non-la' && (
              <g transform="translate(0, -21)">
                <polygon points="-32,4 32,4 0,-16" fill="#ebd5a7" stroke="#997941" strokeWidth="1.4" strokeLinejoin="round" />
                <line x1="-18" y1="-3" x2="18" y2="-3" stroke="#c9ae77" strokeWidth="1" />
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
            {(outfit.head === 'headphones' || forceHeadphones) && (
              <g>
                <path d="M -27 -2 C -28 -28, 28 -28, 27 -2" fill="none" stroke="#4a5568" strokeWidth="3.5" />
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
          </>
        )}
      </g>

      {/* HANDHELD PROPS (Front Reflection) */}
      {propMeta?.hasBlenderSprite ? (
        <image
          href={getBlenderSpriteUrl('front', 'prop', outfit.prop)}
          x="-34"
          y="12"
          width="32"
          height="32"
        />
      ) : (
        <>
          {outfit.prop === 'boba-tea' && (
            <g transform="translate(-22, 28)">
              <line x1="0" y1="-11" x2="2" y2="2" stroke="#4a3222" strokeWidth="2" />
              <polygon points="-6,-4 6,-4 5,12 -5,12" fill="#dfb995" stroke="#6e4d30" strokeWidth="1.2" />
              <circle cx="-2" cy="9" r="1.2" fill="#362214" />
              <circle cx="1.5" cy="9.5" r="1.2" fill="#362214" />
              <circle cx="0" cy="6.8" r="1.2" fill="#362214" />
            </g>
          )}
          {outfit.prop === 'retro-camera' && (
            <g transform="translate(0, 29)">
              <path d="M -11 -18 L -9 -2 M 11 -18 L 9 -2" stroke="#5c422c" strokeWidth="1.4" />
              <rect x="-10" y="-3" width="20" height="13" rx="3" fill="#3a3d42" stroke="#1c1e22" strokeWidth="1.2" />
              <circle cx="1" cy="4" r="4.2" fill="#242930" stroke="#d4c7b4" strokeWidth="1.4" />
            </g>
          )}
          {outfit.prop === 'peach-blossom' && (
            <g transform="translate(-22, 27) rotate(-18)">
              <line x1="0" y1="-10" x2="2" y2="14" stroke="#6e4730" strokeWidth="2" strokeLinecap="round" />
              <circle cx="-2" cy="-7" r="3.8" fill="#f28ca6" />
              <circle cx="4" cy="-2" r="3.5" fill="#f7a8bc" />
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
          {(outfit.prop === 'school-bag' || outfit.prop === 'duck-bag') && (
            <g
              stroke={outfit.prop === 'duck-bag' ? '#c99718' : '#8c5432'}
              strokeWidth="2.6"
              fill="none"
            >
              <path d="M -14 9 L -16 34" />
              <path d="M 14 9 L 16 34" />
            </g>
          )}
        </>
      )}
    </g>
  );
});

/**
 * Renders the Foreground Cat at a 45° 3/4 BACK VIEW looking toward the standing mirror!
 */
export const ClayBack45CatSvg = React.memo(function ClayBack45CatSvg({
  outfit,
}: {
  outfit: CatOutfit;
}) {
  const fur = outfit.furHex || '#f5efe6';
  const isDarkFur = fur.toLowerCase() === '#3d3c42';
  const strokeHex = isDarkFur ? '#1b1a1f' : '#4a382b';

  const bodyMeta = getWardrobeItem('body', outfit.body);
  const headMeta = getWardrobeItem('head', outfit.head);
  const propMeta = getWardrobeItem('prop', outfit.prop);

  return (
    <g transform="translate(114, 174)">
      {/* Soft shadow on rug */}
      <ellipse cx="2" cy="64" rx="44" ry="10.5" fill="rgba(45, 30, 18, 0.16)" />

      {/* Back Torso (45° angled toward upper-right mirror) */}
      <path
        d="M -28 8 C -33 30, -30 56, -18 62 L 22 62 C 32 55, 33 30, 26 8 Z"
        fill={fur}
        stroke={strokeHex}
        strokeWidth="2"
      />
      <ellipse
        cx="-10"
        cy="28"
        rx="10"
        ry="16"
        fill="rgba(255,255,255,0.18)"
      />

      {/* BACK VIEW OF BODY CLOTHES */}
      {bodyMeta?.hasBlenderSprite ? (
        <image
          href={getBlenderSpriteUrl('back45', 'body', outfit.body)}
          x="-42"
          y="0"
          width="84"
          height="68"
        />
      ) : (
        <>
          {outfit.body === 'hoodie-cream' && (
            <g>
              <path
                d="M -30 7 C -35 30, -32 56, -20 62 L 24 62 C 34 55, 34 30, 28 7 Z"
                fill="#ede1cf"
                stroke="#8c7356"
                strokeWidth="1.8"
              />
              <path
                d="M -20 5 Q 0 24 20 5 Z"
                fill="#dfd0ba"
                stroke="#8c7356"
                strokeWidth="1.5"
              />
            </g>
          )}
          {outfit.body === 'cardigan-preppy' && (
            <path
              d="M -30 8 L -32 61 L 30 61 L 28 8 Z"
              fill="#e8d5b7"
              stroke="#6e4f3a"
              strokeWidth="1.7"
            />
          )}
          {outfit.body === 'shirt-tie' && (
            <path
              d="M -29 8 L -31 61 L 29 61 L 27 8 Z"
              fill="#f7f9fc"
              stroke="#6d7f91"
              strokeWidth="1.7"
            />
          )}
          {outfit.body === 'denim-overalls' && (
            <g>
              <path d="M -29 8 L -31 61 L 29 61 L 27 8 Z" fill="#fff3c4" stroke="#a68b4c" strokeWidth="1.6" />
              <path d="M -24 26 L 24 26 L 28 61 L -28 61 Z" fill="#5279a8" stroke="#2f4e73" strokeWidth="1.6" />
              <line x1="-14" y1="8" x2="10" y2="26" stroke="#5279a8" strokeWidth="4.5" />
              <line x1="14" y1="8" x2="-10" y2="26" stroke="#5279a8" strokeWidth="4.5" />
            </g>
          )}
          {outfit.body === 'floral-dress' && (
            <g>
              <path d="M -26 9 L -38 61 Q 2 67 38 61 L 26 9 Z" fill="#f4b6c6" stroke="#a8566b" strokeWidth="1.7" />
              <polygon points="-12,32 0,37 -12,42" fill="#fff5f7" stroke="#b86378" strokeWidth="1.1" />
              <polygon points="12,32 0,37 12,42" fill="#fff5f7" stroke="#b86378" strokeWidth="1.1" />
              <circle cx="0" cy="37" r="3.2" fill="#e07a93" />
            </g>
          )}
          {outfit.body === 'lolita-maid' && (
            <g>
              <path d="M -26 9 L -39 61 Q 2 67 39 61 L 26 9 Z" fill="#38343e" stroke="#1e1b22" strokeWidth="1.7" />
              <polygon points="-15,32 0,38 -15,44" fill="#fff7fa" stroke="#a6989f" strokeWidth="1.2" />
              <polygon points="15,32 0,38 15,44" fill="#fff7fa" stroke="#a6989f" strokeWidth="1.2" />
              <circle cx="0" cy="38" r="3.5" fill="#fff7fa" />
            </g>
          )}
          {outfit.body === 'tuxedo' && (
            <g>
              <path d="M -30 8 L -32 61 L 30 61 L 28 8 Z" fill="#2b2d38" stroke="#161820" strokeWidth="1.7" />
              <line x1="0" y1="38" x2="0" y2="61" stroke="#161820" strokeWidth="1.5" />
            </g>
          )}
          {outfit.body === 'velvet-gown' && (
            <path d="M -26 10 L -40 62 Q 0 69 40 62 L 26 10 Z" fill="#9e3346" stroke="#611825" strokeWidth="1.7" />
          )}
          {outfit.body === 'varsity-jacket' && (
            <g>
              <path d="M -31 8 C -35 30, -33 55, -23 61 L 24 61 C 33 55, 34 30, 29 8 Z" fill="#2e4a7d" stroke="#1c2f52" strokeWidth="1.7" />
              <rect x="-25" y="55" width="50" height="6" rx="2" fill="#f7f4ed" />
            </g>
          )}
          {outfit.body === 'bomber-olive' && (
            <g>
              <path d="M -31 8 C -35 30, -33 55, -23 61 L 24 61 C 33 55, 34 30, 29 8 Z" fill="#556b4d" stroke="#34452e" strokeWidth="1.7" />
              <rect x="-25" y="55" width="50" height="6" rx="2" fill="#3b4d35" />
            </g>
          )}
          {outfit.body === 'sweater-sage' && (
            <path d="M -30 6 L -31 61 L 30 61 L 28 6 Z" fill="#6a9978" stroke="#3f6349" strokeWidth="1.7" />
          )}
          {(outfit.body === 'ao-dai-tet' || outfit.body === 'ao-dai-mint') && (
            <path
              d="M -29 8 L -34 62 L 33 62 L 28 8 Z"
              fill={outfit.body === 'ao-dai-tet' ? '#c83e4d' : '#3e7a8c'}
              stroke={outfit.body === 'ao-dai-tet' ? '#781d27' : '#214854'}
              strokeWidth="1.7"
            />
          )}
          {outfit.body === 'kimono-sakura' && (
            <g>
              <path d="M -30 8 L -34 61 L 33 61 L 28 8 Z" fill="#f7cbd6" stroke="#b55d73" strokeWidth="1.7" />
              <rect x="-31" y="30" width="62" height="12" fill="#c95b76" />
              <rect x="-13" y="25" width="24" height="18" rx="4" fill="#d96c87" stroke="#8f3249" strokeWidth="1.3" />
            </g>
          )}
          {outfit.body === 'sailor-top' && (
            <g>
              <path d="M -29 8 L -31 61 L 29 61 L 27 8 Z" fill="#ffffff" stroke="#59738f" strokeWidth="1.7" />
              <rect x="-21" y="8" width="40" height="22" rx="2" fill="#345980" stroke="#ffffff" strokeWidth="1.2" />
            </g>
          )}
          {outfit.body === 'dino-pajama' && (
            <g>
              <path d="M -30 7 L -32 61 L 31 61 L 29 7 Z" fill="#7cc48e" stroke="#467d54" strokeWidth="1.7" />
              <polygon points="-4,14 -12,21 -4,26" fill="#eb8f5e" />
              <polygon points="-4,28 -13,35 -4,40" fill="#eb8f5e" />
              <polygon points="-4,42 -11,48 -4,53" fill="#eb8f5e" />
            </g>
          )}
          {outfit.body === 'bee-onesie' && (
            <g>
              <path d="M -30 7 L -32 61 L 31 61 L 29 7 Z" fill="#f2c138" stroke="#6e5311" strokeWidth="1.7" />
              <rect x="-30" y="20" width="60" height="7" fill="#33291e" />
              <rect x="-31" y="36" width="62" height="7" fill="#33291e" />
              <ellipse cx="-8" cy="24" rx="10" ry="5" fill="rgba(255,255,255,0.8)" stroke="#9ab4cc" strokeWidth="1" />
              <ellipse cx="8" cy="24" rx="10" ry="5" fill="rgba(255,255,255,0.8)" stroke="#9ab4cc" strokeWidth="1" />
            </g>
          )}
          {outfit.body === 'royal-cape' && (
            <g>
              <path d="M -28 6 L -42 63 Q 0 71 40 62 L 28 6 Z" fill="#8c2d3c" stroke="#591923" strokeWidth="1.8" />
              <rect x="-24" y="4" width="48" height="9" rx="4.5" fill="#f5e6c8" stroke="#9e7f47" strokeWidth="1.2" />
            </g>
          )}
        </>
      )}

      {/* BACK PROPS */}
      {propMeta?.hasBlenderSprite ? (
        <image
          href={getBlenderSpriteUrl('back45', 'prop', outfit.prop)}
          x="-32"
          y="6"
          width="68"
          height="52"
        />
      ) : (
        <>
          {outfit.prop === 'school-bag' && (
            <g transform="translate(-2, 28)">
              <rect x="-17" y="-12" width="34" height="32" rx="7" fill="#9c623e" stroke="#5c361e" strokeWidth="1.6" />
              <path d="M -17 -6 Q 0 6 17 -6" fill="#b3744d" stroke="#5c361e" strokeWidth="1.3" />
              <rect x="-3" y="0" width="6" height="7" rx="1.5" fill="#f0c24f" />
            </g>
          )}
          {outfit.prop === 'duck-bag' && (
            <g transform="translate(-2, 29)">
              <rect x="-17" y="-12" width="34" height="31" rx="13" fill="#f5ca3c" stroke="#997311" strokeWidth="1.6" />
              <circle cx="-6" cy="-2" r="2" fill="#2e2418" />
              <circle cx="6" cy="-2" r="2" fill="#2e2418" />
              <ellipse cx="0" cy="3" rx="6" ry="3.2" fill="#e87a38" stroke="#994211" strokeWidth="1.1" />
            </g>
          )}
          {outfit.prop === 'angel-wings' && (
            <g>
              <path d="M -6 22 C -38 4, -44 38, -12 44 Z" fill="#ffffff" stroke="#bfd4e8" strokeWidth="1.6" />
              <path d="M 8 22 C 40 4, 46 38, 14 44 Z" fill="#ffffff" stroke="#bfd4e8" strokeWidth="1.6" />
            </g>
          )}
          {outfit.prop === 'boba-tea' && (
            <g transform="translate(32, 30)">
              <line x1="0" y1="-12" x2="-1" y2="0" stroke="#4a3222" strokeWidth="2.2" />
              <polygon points="-6,-4 6,-4 5,13 -5,13" fill="#dfb995" stroke="#6e4d30" strokeWidth="1.3" />
            </g>
          )}
          {outfit.prop === 'peach-blossom' && (
            <g transform="translate(32, 26) rotate(18)">
              <line x1="0" y1="-12" x2="-2" y2="14" stroke="#6e4730" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="1" cy="-8" r="4.5" fill="#f28ca6" />
              <circle cx="-3" cy="-2" r="4" fill="#f7a8bc" />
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
        </>
      )}

      {/* BACK NECK BAND */}
      {(outfit.neck === 'red-scarf' || outfit.neck === 'plaid-scarf') && (
        <g>
          <rect
            x="-24"
            y="2"
            width="48"
            height="11"
            rx="5.5"
            fill={outfit.neck === 'plaid-scarf' ? '#c99b68' : '#c44747'}
            stroke="#6b2820"
            strokeWidth="1.3"
          />
          <rect
            x="-14"
            y="10"
            width="10"
            height="22"
            rx="3"
            fill={outfit.neck === 'plaid-scarf' ? '#c99b68' : '#c44747'}
            stroke="#6b2820"
            strokeWidth="1.3"
          />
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

      {/* Swaying Tail */}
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

      {/* BACK OF HEAD (45° looking upper-right into the mirror) */}
      <g transform="translate(2, -21)">
        <polygon
          points="-27,-8 -22,-36 -5,-19"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="27,-9 23,-36 6,-19"
          fill={fur}
          stroke={strokeHex}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {outfit.head === 'bear-hood' && !headMeta?.hasBlenderSprite && (
          <g>
            <circle cx="-22" cy="-24" r="8" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.5" />
            <circle cx="22" cy="-24" r="8" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="33" ry="26" fill="#a6744c" stroke="#5c3d24" strokeWidth="1.7" />
          </g>
        )}

        {outfit.head !== 'bear-hood' && (
          <path
            d="M -30 2 C -31 -16, -16 -25, 0 -25 C 17 -25, 31 -14, 32 1 C 34 7, 29 15, 21 19 C 10 24, -14 23, -24 17 C -29 13, -30 7, -30 2 Z"
            fill={fur}
            stroke={strokeHex}
            strokeWidth="2"
          />
        )}

        {/* 2.5D Clay Specular Sheen on Back of Head */}
        <ellipse
          cx="-8"
          cy="-12"
          rx="12"
          ry="5"
          transform="rotate(-12 -8 -12)"
          fill="rgba(255,255,255,0.22)"
        />

        <line x1="29" y1="4" x2="39" y2="2" stroke={strokeHex} strokeWidth="1.2" strokeLinecap="round" />
        <line x1="28" y1="8" x2="38" y2="8" stroke={strokeHex} strokeWidth="1.2" strokeLinecap="round" />

        {/* BACK VIEW OF HEAD ITEMS */}
        {headMeta?.hasBlenderSprite ? (
          <image
            href={getBlenderSpriteUrl('back45', 'head', outfit.head)}
            x="-38"
            y="-48"
            width="76"
            height="52"
          />
        ) : (
          <>
            {outfit.head === 'beret' && (
              <g transform="translate(-3, -22) rotate(-8)">
                <ellipse cx="0" cy="0" rx="25" ry="9.5" fill="#b85d43" stroke="#6e2f1d" strokeWidth="1.5" />
                <line x1="0" y1="-9" x2="2" y2="-14" stroke="#6e2f1d" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            )}
            {outfit.head === 'sprout-clip' && (
              <g transform="translate(0, -25)">
                <path d="M 0 2 Q 0 -8 1 -14" fill="none" stroke="#458237" strokeWidth="2.4" strokeLinecap="round" />
                <ellipse cx="-6" cy="-14" rx="6.5" ry="3.5" transform="rotate(-20 -6 -14)" fill="#7ed169" stroke="#3c7330" strokeWidth="1.1" />
                <ellipse cx="7" cy="-14" rx="6.5" ry="3.5" transform="rotate(20 7 -14)" fill="#6ab859" stroke="#3c7330" strokeWidth="1.1" />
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
            {outfit.head === 'velvet-headband' && (
              <path
                d="M -27 -5 C -25 -29, 25 -29, 27 -5"
                fill="none"
                stroke="#a82c3e"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}
            {outfit.head === 'non-la' && (
              <g transform="translate(0, -22)">
                <polygon points="-36,5 36,5 0,-18" fill="#ebd5a7" stroke="#997941" strokeWidth="1.5" strokeLinejoin="round" />
                <line x1="-20" y1="-3" x2="20" y2="-3" stroke="#c9ae77" strokeWidth="1.1" />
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
                <path d="M -31 -2 C -32 -31, 32 -31, 31 -2" fill="none" stroke="#4a5568" strokeWidth="4" />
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
          </>
        )}
      </g>
    </g>
  );
});
