import 'server-only';
import { auth } from '@/auth';
import { env } from '@/lib/env';

/**
 * Admin authorization for `/api/admin/*` routes.
 *
 * There is no `User.isAdmin` column yet, so admin access is granted by
 * listing email addresses in the `ADMIN_EMAILS` environment variable
 * (comma-separated, case-insensitive). When the variable is empty nobody is
 * an admin and every admin endpoint stays locked.
 *
 * This is deliberately simple and reversible: when a proper role column is
 * introduced, only this file needs to change.
 */

export interface AdminSession {
  userId: string;
  email: string;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return env.ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

/**
 * Returns the admin session, or `null` when the caller is not an admin.
 * Callers should respond 401 (not signed in) or 403 (signed in, not admin).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await auth();
  const email = session?.user?.email;
  const userId = session?.user?.id;

  if (!email || !userId) return null;
  if (!isAdminEmail(email)) return null;

  return { userId, email };
}
