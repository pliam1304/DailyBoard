import { NextResponse, type NextRequest } from 'next/server';

export interface MusicSearchHit {
  videoId: string;
  title: string;
  author: string;
  duration: string;
  thumbnail: string;
  url: string;
}

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const YT_LIST_ID_RE = /^[a-zA-Z0-9_-]{6,80}$/;

function extractYtInitialDataJson(html: string): unknown {
  const markers = ['var ytInitialData = ', 'window["ytInitialData"] = '];
  for (const marker of markers) {
    const startIdx = html.indexOf(marker);
    if (startIdx === -1) continue;
    const jsonStart = startIdx + marker.length;
    const scriptEnd = html.indexOf(';</script>', jsonStart);
    if (scriptEnd === -1) continue;
    const rawJson = html.slice(jsonStart, scriptEnd).trim();
    try {
      return JSON.parse(rawJson);
    } catch {
      continue;
    }
  }
  return null;
}

function parseSearchHits(parsed: unknown, maxHits = 12): MusicSearchHit[] {
  if (!parsed) return [];
  const hits: MusicSearchHit[] = [];
  const seen = new Set<string>();

  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object' || hits.length >= maxHits) return;
    if (Array.isArray(node)) {
      for (const child of node) {
        if (hits.length >= maxHits) break;
        walk(child);
      }
      return;
    }

    const obj = node as Record<string, unknown>;
    if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
      const vr = obj.videoRenderer as {
        videoId?: string;
        title?: { runs?: { text?: string }[]; simpleText?: string };
        ownerText?: { runs?: { text?: string }[] };
        longBylineText?: { runs?: { text?: string }[] };
        lengthText?: { simpleText?: string };
      };
      const videoId = String(vr.videoId || '');
      if (YT_ID_RE.test(videoId) && !seen.has(videoId)) {
        const title =
          vr.title?.runs?.map((r) => r.text || '').join('') ||
          vr.title?.simpleText ||
          '';
        const author =
          vr.ownerText?.runs?.[0]?.text ||
          vr.longBylineText?.runs?.[0]?.text ||
          'YouTube';
        const duration = vr.lengthText?.simpleText || 'LIVE';
        if (title) {
          seen.add(videoId);
          hits.push({
            videoId,
            title: title.slice(0, 140),
            author: author.slice(0, 80),
            duration,
            thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            url: `https://www.youtube.com/watch?v=${videoId}`,
          });
        }
      }
      return;
    }

    for (const val of Object.values(obj)) {
      if (hits.length >= maxHits) break;
      walk(val);
    }
  };

  walk(parsed);
  return hits;
}

function parsePlaylistData(
  parsed: unknown,
  maxTracks = 40
): { playlistTitle: string; tracks: MusicSearchHit[] } {
  if (!parsed || typeof parsed !== 'object') {
    return { playlistTitle: '', tracks: [] };
  }

  let playlistTitle = '';
  const tracks: MusicSearchHit[] = [];
  const seen = new Set<string>();

  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const child of node) {
        if (tracks.length >= maxTracks) break;
        walk(child);
      }
      return;
    }

    const obj = node as Record<string, unknown>;

    if (!playlistTitle && obj.playlistMetadataRenderer && typeof obj.playlistMetadataRenderer === 'object') {
      const meta = obj.playlistMetadataRenderer as { title?: string };
      if (meta.title) playlistTitle = String(meta.title).slice(0, 80);
    }
    if (!playlistTitle && obj.playlistHeaderRenderer && typeof obj.playlistHeaderRenderer === 'object') {
      const hdr = obj.playlistHeaderRenderer as {
        title?: { simpleText?: string; runs?: { text?: string }[] };
      };
      const t =
        hdr.title?.simpleText ||
        hdr.title?.runs?.map((r) => r.text || '').join('') ||
        '';
      if (t) playlistTitle = t.slice(0, 80);
    }
    if (!playlistTitle && obj.playlist && typeof obj.playlist === 'object') {
      const plPanel = obj.playlist as { title?: string };
      if (plPanel.title) playlistTitle = String(plPanel.title).slice(0, 80);
    }

    const videoEntry =
      (obj.playlistVideoRenderer as Record<string, unknown> | undefined) ||
      (obj.playlistPanelVideoRenderer as Record<string, unknown> | undefined);

    if (videoEntry && typeof videoEntry === 'object' && tracks.length < maxTracks) {
      const v = videoEntry as {
        videoId?: string;
        title?: { runs?: { text?: string }[]; simpleText?: string };
        shortBylineText?: { runs?: { text?: string }[]; simpleText?: string };
        longBylineText?: { runs?: { text?: string }[]; simpleText?: string };
        lengthText?: { simpleText?: string; runs?: { text?: string }[] };
      };
      const videoId = String(v.videoId || '');
      if (YT_ID_RE.test(videoId) && !seen.has(videoId)) {
        const title =
          v.title?.runs?.map((r) => r.text || '').join('') ||
          v.title?.simpleText ||
          '';
        const author =
          v.shortBylineText?.runs?.map((r) => r.text || '').join('') ||
          v.shortBylineText?.simpleText ||
          v.longBylineText?.runs?.[0]?.text ||
          'YouTube';
        const duration =
          v.lengthText?.simpleText ||
          v.lengthText?.runs?.[0]?.text ||
          '';
        if (title && title !== '[Deleted video]' && title !== '[Private video]') {
          seen.add(videoId);
          tracks.push({
            videoId,
            title: title.slice(0, 140),
            author: author.slice(0, 80),
            duration: duration || '♪',
            thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            url: `https://www.youtube.com/watch?v=${videoId}`,
          });
        }
      }
      return;
    }

    for (const val of Object.values(obj)) {
      if (tracks.length >= maxTracks) break;
      walk(val);
    }
  };

  walk(parsed);
  return { playlistTitle, tracks };
}

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
};

export async function GET(req: NextRequest) {
  const playlistParam = (req.nextUrl.searchParams.get('playlist') || '').trim();
  const seedVideoId = (req.nextUrl.searchParams.get('v') || '').trim();

  // 1. Expand a YouTube Playlist / Mix into individual song items!
  if (playlistParam && YT_LIST_ID_RE.test(playlistParam)) {
    try {
      const playlistUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(
        playlistParam
      )}&hl=vi`;
      const res = await fetch(playlistUrl, {
        headers: REQUEST_HEADERS,
        next: { revalidate: 300 },
      });
      if (res.ok) {
        const html = await res.text();
        const extracted = parsePlaylistData(extractYtInitialDataJson(html));
        if (extracted.tracks.length > 0) {
          return NextResponse.json({
            playlistTitle: extracted.playlistTitle || 'Playlist YouTube',
            tracks: extracted.tracks,
          });
        }
      }

      // Fallback for Radio Mixes (`RD...`) attached to a watch URL (`watch?v=...&list=RD...`)
      if (seedVideoId && YT_ID_RE.test(seedVideoId)) {
        const watchMixUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(
          seedVideoId
        )}&list=${encodeURIComponent(playlistParam)}&hl=vi`;
        const mixRes = await fetch(watchMixUrl, {
          headers: REQUEST_HEADERS,
          next: { revalidate: 300 },
        });
        if (mixRes.ok) {
          const mixHtml = await mixRes.text();
          const mixExtracted = parsePlaylistData(
            extractYtInitialDataJson(mixHtml)
          );
          if (mixExtracted.tracks.length > 0) {
            return NextResponse.json({
              playlistTitle: mixExtracted.playlistTitle || 'YouTube Mix',
              tracks: mixExtracted.tracks,
            });
          }
        }
      }
    } catch {
      // Fall through to empty tracks
    }
    return NextResponse.json({ playlistTitle: '', tracks: [] });
  }

  // 2. Standard keyword song search
  const rawQuery = (req.nextUrl.searchParams.get('q') || '')
    .trim()
    .slice(0, 100);
  if (!rawQuery) {
    return NextResponse.json({ hits: [] });
  }

  try {
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      rawQuery
    )}&sp=EgIQAQ%253D%253D`;
    const res = await fetch(ytUrl, {
      headers: REQUEST_HEADERS,
      next: { revalidate: 300 },
    });

    if (res.ok) {
      const html = await res.text();
      const hits = parseSearchHits(extractYtInitialDataJson(html));
      if (hits.length > 0) {
        return NextResponse.json({ hits });
      }
    }
  } catch {
    // Fall through to empty response
  }

  return NextResponse.json({ hits: [] });
}
