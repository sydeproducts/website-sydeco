import 'server-only';
import { getCurrentUserAccess, isAdminRole, type AdminRole } from '@/lib/user-access';

/** Server-side authorization shared by `/admin` and `/api/admin/*` routes. */

export interface AdminSession {
  userId: string;
  email: string;
  role: AdminRole;
}

export type AdminAccessResult =
  | { ok: true; admin: AdminSession }
  | { ok: false; status: 401 | 403 };

/**
 * Verifies the caller's session and admin role, distinguishing unauthenticated
 * requests (`401`) from signed-in callers lacking the required role (`403`).
 */
export async function requireAdminAccess(allowedRoles?: readonly AdminRole[]): Promise<AdminAccessResult> {
  const access = await getCurrentUserAccess();
  if (!access) return { ok: false, status: 401 };
  if (!isAdminRole(access.role)) return { ok: false, status: 403 };
  if (allowedRoles && !allowedRoles.includes(access.role)) return { ok: false, status: 403 };
  return { ok: true, admin: { userId: access.userId, email: access.email, role: access.role } };
}

/**
 * Returns the admin session, or `null` when the caller is not an admin.
 * Callers should respond 401 (not signed in) or 403 (signed in, not admin).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const result = await requireAdminAccess();
  return result.ok ? result.admin : null;
}
