import { validateAudioFile } from '@/lib/security';

export interface BoostedRecorderSession {
  stop: () => void;
  cancel: () => void;
}

/**
 * Starts a microphone recording routed through a Web Audio gain + compressor stage:
 * - Disables aggressive WebRTC `echoCancellation` ducking (which makes mobile/Mac voice recordings sound quiet & muffled)
 * - Cuts <75Hz rumble, boosts gain by +7.2dB (~2.3x), and applies soft limiting/compression so speech & music stay loud and clear without clipping.
 */
export async function startBoostedAudioRecording(options: {
  maxDurationSec?: number;
  onTick?: (elapsedSec: number) => void;
  onComplete: (result: { dataUrl: string; durationSec: number }) => void;
  onError?: (message: string) => void;
}): Promise<BoostedRecorderSession | null> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === 'undefined'
  ) {
    options.onError?.(
      'Trình duyệt chưa hỗ trợ thu âm trực tiếp (cần kết nối HTTPS hoặc bạn có thể tải tệp âm thanh lên).'
    );
    return null;
  }

  let rawStream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let tickTimer: ReturnType<typeof setInterval> | null = null;
  let maxTimer: ReturnType<typeof setTimeout> | null = null;
  let cancelled = false;
  let elapsedSec = 0;

  const cleanup = () => {
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
    if (maxTimer) {
      clearTimeout(maxTimer);
      maxTimer = null;
    }
    if (rawStream) {
      rawStream.getTracks().forEach((t) => t.stop());
      rawStream = null;
    }
    if (audioCtx && audioCtx.state !== 'closed') {
      void audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  try {
    rawStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1,
      },
    });

    let recordTargetStream: MediaStream = rawStream;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }
        const source = audioCtx.createMediaStreamSource(rawStream);

        const highpass = audioCtx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 75;

        const presence = audioCtx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2600;
        presence.Q.value = 0.9;
        presence.gain.value = 2.5;

        const preGain = audioCtx.createGain();
        preGain.gain.value = 2.35; // ~+7.4 dB boost for natural loudness

        const compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 12;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.18;

        const destination = audioCtx.createMediaStreamDestination();
        source.connect(highpass);
        highpass.connect(presence);
        presence.connect(preGain);
        preGain.connect(compressor);
        compressor.connect(destination);

        if (destination.stream.getAudioTracks().length > 0) {
          recordTargetStream = destination.stream;
        }
      }
    } catch {
      // Fallback cleanly to rawStream if AudioContext stream destination is restricted
      recordTargetStream = rawStream;
    }

    const preferredMime = [
      'audio/webm;codecs=opus',
      'audio/mp4',
      'audio/webm',
      'audio/ogg;codecs=opus',
    ].find((m) => MediaRecorder.isTypeSupported(m));

    const recorder = preferredMime
      ? new MediaRecorder(recordTargetStream, {
          mimeType: preferredMime,
          audioBitsPerSecond: 96_000,
        })
      : new MediaRecorder(recordTargetStream);

    const chunks: BlobPart[] = [];
    const startedAtMs = Date.now();

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      const actualDur = Math.max(
        1,
        elapsedSec || Math.round((Date.now() - startedAtMs) / 1000)
      );
      const finalMime = recorder.mimeType || preferredMime || 'audio/webm';
      cleanup();
      if (cancelled || chunks.length === 0) return;

      const blob = new Blob(chunks, { type: finalMime });
      const reader = new FileReader();
      reader.onloadend = () => {
        const rawUrl = typeof reader.result === 'string' ? reader.result : '';
        if (rawUrl) {
          options.onComplete({
            dataUrl: normalizeAudioDataUrlMime(rawUrl),
            durationSec: actualDur,
          });
        }
      };
      reader.readAsDataURL(blob);
    };

    recorder.start(250);
    const maxSec = options.maxDurationSec ?? 60;

    tickTimer = setInterval(() => {
      elapsedSec += 1;
      options.onTick?.(elapsedSec);
      if (elapsedSec >= maxSec && recorder.state === 'recording') {
        recorder.stop();
      }
    }, 1000);

    maxTimer = setTimeout(() => {
      if (recorder.state === 'recording') {
        recorder.stop();
      }
    }, (maxSec + 0.5) * 1000);

    return {
      stop: () => {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        } else {
          cleanup();
        }
      },
      cancel: () => {
        cancelled = true;
        if (recorder.state !== 'inactive') {
          recorder.stop();
        } else {
          cleanup();
        }
      },
    };
  } catch {
    cleanup();
    options.onError?.(
      'Chưa cấp quyền Micro — hãy bật quyền Micro trên trình duyệt hoặc chọn "Tải tệp" nhé.'
    );
    return null;
  }
}

export function normalizeAudioDataUrlMime(dataUrl: string): string {
  if (!dataUrl.startsWith('data:')) return dataUrl;
  return dataUrl
    .replace(/^data:audio\/mp3;/i, 'data:audio/mpeg;')
    .replace(/^data:audio\/m4a;/i, 'data:audio/x-m4a;')
    .replace(/^data:audio\/x-wav;/i, 'data:audio/wav;')
    .replace(/^data:video\/mp4;/i, 'data:audio/mp4;');
}

/**
 * Reads an uploaded audio file (.mp3, .m4a, .wav, .ogg, .aac, .webm) into a normalized
 * dataUrl and extracts its real playback duration in seconds.
 */
export async function readUploadedAudioFile(file: File): Promise<
  | { ok: true; dataUrl: string; durationSec: number; suggestedTitle: string }
  | { ok: false; reason: string }
> {
  const check = validateAudioFile(file);
  if (!check.ok) return check;

  const suggestedTitle =
    file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() ||
    'Tệp âm thanh';

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Không thể đọc tệp âm thanh.'));
    reader.readAsDataURL(file);
  }).catch(() => '');

  if (!dataUrl) {
    return { ok: false, reason: 'Không thể đọc dữ liệu tệp âm thanh.' };
  }

  let normalized = normalizeAudioDataUrlMime(dataUrl);
  if (normalized.startsWith('data:application/octet-stream;')) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const mappedMime =
      ext === 'mp3'
        ? 'audio/mpeg'
        : ext === 'm4a'
          ? 'audio/x-m4a'
          : ext === 'wav'
            ? 'audio/wav'
            : ext === 'ogg' || ext === 'oga' || ext === 'opus'
              ? 'audio/ogg'
              : 'audio/mp4';
    normalized = normalized.replace(
      /^data:application\/octet-stream;/,
      `data:${mappedMime};`
    );
  }

  const durationSec = await probeAudioDurationSec(file);
  return {
    ok: true,
    dataUrl: normalized,
    durationSec: Math.max(1, Math.round(durationSec || 15)),
    suggestedTitle,
  };
}

function probeAudioDurationSec(file: Blob): Promise<number> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return Promise.resolve(15);
  }
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const audio = new Audio();
    let settled = false;
    const finish = (sec: number) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      resolve(Number.isFinite(sec) && sec > 0 ? sec : 15);
    };
    const timer = setTimeout(() => finish(15), 3000);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      clearTimeout(timer);
      finish(audio.duration);
    };
    audio.onerror = () => {
      clearTimeout(timer);
      finish(15);
    };
    audio.src = objectUrl;
  });
}
