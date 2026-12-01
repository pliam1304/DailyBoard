import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { getDrizzleDb, schema } from '@/db';

export function isBetterAuthEnabled(): boolean {
  return Boolean(
    process.env.DATABASE_URL?.trim() && process.env.BETTER_AUTH_SECRET?.trim()
  );
}

function buildBetterAuth() {
  const db = getDrizzleDb();
  if (!db) return null;

  const baseURL =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000');

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET || 'dev-fallback-secret-not-active-unless-enabled',
    baseURL,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.authUsers,
        session: schema.authSessions,
        account: schema.authAccounts,
        verification: schema.authVerifications,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // refresh every 24h
    },
  });
}

let cachedAuthInstance: ReturnType<typeof buildBetterAuth> = null;

/**
 * Lazy Better Auth instance backed by Drizzle ORM (`user`, `session`, `account`, `verification`).
 * Activated automatically when `DATABASE_URL` and `BETTER_AUTH_SECRET` are set in environment variables.
 */
export function getBetterAuth() {
  if (!isBetterAuthEnabled()) return null;
  if (cachedAuthInstance) return cachedAuthInstance;
  cachedAuthInstance = buildBetterAuth();
  return cachedAuthInstance;
}
