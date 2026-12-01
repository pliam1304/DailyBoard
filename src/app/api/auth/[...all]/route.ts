import { NextResponse } from 'next/server';
import { toNextJsHandler } from 'better-auth/next-js';
import { getBetterAuth, isBetterAuthEnabled } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.endsWith('/status')) {
    return NextResponse.json({
      betterAuthEnabled: isBetterAuthEnabled(),
      drizzleEnabled: Boolean(process.env.DATABASE_URL?.trim()),
    });
  }

  const auth = getBetterAuth();
  if (!auth) {
    return NextResponse.json(
      {
        betterAuthEnabled: false,
        message:
          'Better Auth đang ở chế độ chờ (bổ sung DATABASE_URL và BETTER_AUTH_SECRET để kích hoạt).',
      },
      { status: 503 }
    );
  }
  const handler = toNextJsHandler(auth);
  return handler.GET(request);
}

export async function POST(request: Request) {
  const auth = getBetterAuth();
  if (!auth) {
    return NextResponse.json(
      {
        betterAuthEnabled: false,
        message:
          'Better Auth đang ở chế độ chờ (bổ sung DATABASE_URL và BETTER_AUTH_SECRET để kích hoạt).',
      },
      { status: 503 }
    );
  }
  const handler = toNextJsHandler(auth);
  return handler.POST(request);
}
