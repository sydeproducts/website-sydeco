import 'server-only';
import { getCurrentUserAccess, isAdminRole, type AdminRole } from '@/lib/user-access';

/** Server-side authorization shared by `/admin` and `/api/admin/*` routes. */

export interface AdminSession {
  userId: string;
  email: string;
  role: AdminRole;
}

/**
 * Returns the admin session, or `null` when the caller is not an admin.
 * Callers should respond 401 (not signed in) or 403 (signed in, not admin).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const access = await getCurrentUserAccess();
  if (!access || !isAdminRole(access.role)) return null;
  return { userId: access.userId, email: access.email, role: access.role };
}
