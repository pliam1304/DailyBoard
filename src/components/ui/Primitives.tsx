'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Lock, Users, Volume2, X } from 'lucide-react';
import type { ItemVisibility, ThemeMode } from '@/types/catyboard';

export function BoostableAudioPlayer({
  src,
  theme = 'sunlit',
  compact = false,
}: {
  src: string;
  theme?: ThemeMode;
  compact?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const wiredRef = useRef(false);
  const [boosted, setBoosted] = useState(false);

  useEffect(() => {
    return () => {
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const toggleBoost = () => {
    const next = !boosted;
    const el = audioRef.current;
    if (el && !wiredRef.current) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          if (src.startsWith('http') && !el.crossOrigin) {
            el.crossOrigin = 'anonymous';
          }
          const ctx = new AudioCtx();
          const source = ctx.createMediaElementSource(el);
          const gain = ctx.createGain();
          gain.gain.value = next ? 1.85 : 1.0;
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -4;
          limiter.ratio.value = 12;
          source.connect(gain);
          gain.connect(limiter);
          limiter.connect(ctx.destination);
          ctxRef.current = ctx;
          gainNodeRef.current = gain;
          wiredRef.current = true;
        }
      } catch {
        // Fallback if MediaElementSource cannot attach
      }
    }
    if (ctxRef.current?.state === 'suspended') {
      void ctxRef.current.resume().catch(() => {});
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = next ? 1.85 : 1.0;
    }
    setBoosted(next);
  };

  const isNight = theme === 'cozy-night';

  return (
    <div className="flex items-center gap-1.5">
      <audio
        ref={audioRef}
        controls
        preload="metadata"
        src={src}
        onPlay={() => {
          if (ctxRef.current?.state === 'suspended') {
            void ctxRef.current.resume().catch(() => {});
          }
        }}
        className={`${compact ? 'h-7' : 'h-8'} min-w-0 flex-1`}
      />
      <button
        type="button"
        onClick={toggleBoost}
        title={
          boosted
            ? 'Đang khuếch đại âm lượng 1.8x — bấm để về mặc định'
            : 'Khuếch đại âm lượng 1.8x cho bản thu nhỏ tiếng'
        }
        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
          boosted
            ? 'border-[#B86B4B] bg-[#B86B4B] text-white'
            : isNight
              ? 'border-[#5a4230] bg-[#36281f] text-[#e6d5bf] hover:bg-[#433227]'
              : 'border-[#d5bc99] bg-[#f7efe0] text-[#5b432f] hover:bg-[#efe2ca]'
        }`}
      >
        <Volume2 className="h-3 w-3" strokeWidth={1.75} />
        <span>1.8x</span>
      </button>
    </div>
  );
}

export function VisibilityToggle({
  value = 'shared',
  onChange,
  isDuo,
  theme = 'sunlit',
  compact = false,
}: {
  value?: ItemVisibility;
  onChange: (next: ItemVisibility) => void;
  isDuo: boolean;
  theme?: ThemeMode;
  compact?: boolean;
}) {
  if (!isDuo) return null;
  const isSolo = value === 'solo';
  const isNight = theme === 'cozy-night';

  return (
    <button
      type="button"
      onClick={() => onChange(isSolo ? 'shared' : 'solo')}
      title={
        isSolo
          ? 'Chỉ mình bạn nhìn thấy mục này — bấm để đổi sang Chung 2 người'
          : 'Cả 2 người đều thấy mục này — bấm để đổi sang Chỉ mình tôi'
      }
      className={`inline-flex items-center gap-1 rounded-full border font-semibold transition ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } ${
        isSolo
          ? isNight
            ? 'border-[#6b5344] bg-[#332720] text-[#f2d2be]'
            : 'border-[#e4cab8] bg-[#fdf3ec] text-[#9a4f32]'
          : isNight
            ? 'border-[#5a4230] bg-[#36281f] text-[#d9c7b2] hover:bg-[#433227]'
            : 'border-[#d8c1a0] bg-[#f4ead8] text-[#5b432f] hover:bg-[#eadcc4]'
      }`}
    >
      {isSolo ? (
        <>
          <Lock className="h-3 w-3" strokeWidth={1.8} />
          <span>Chỉ mình tôi</span>
        </>
      ) : (
        <>
          <Users className="h-3 w-3" strokeWidth={1.8} />
          <span>Chung</span>
        </>
      )}
    </button>
  );
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  theme = 'sunlit',
  children,
  maxWidthClass = 'sm:max-w-md',
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  theme?: ThemeMode;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  if (!isOpen) return null;
  const isNight = theme === 'cozy-night';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[86vh] overflow-y-auto rounded-t-[26px] border p-4 pb-7 shadow-2xl sm:rounded-[24px] sm:p-5 ${
          isNight
            ? 'border-[#5a4230] bg-[#261c15] text-[#f4e8d6]'
            : 'border-[#d5bc99] bg-[#f7efe0] text-[#382619]'
        }`}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-current/15 sm:hidden" />
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-[11px] opacity-65">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className={`rounded-full p-1.5 transition ${
              isNight ? 'bg-white/8 hover:bg-white/15' : 'bg-black/5 hover:bg-black/10'
            }`}
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
