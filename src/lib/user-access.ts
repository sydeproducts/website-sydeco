import 'server-only';
import { cache } from 'react';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import type { UserRole } from '@prisma/client';

export interface UserAccess {
  userId: string;
  email: string;
  role: UserRole;
}

export type AdminRole = Exclude<UserRole, 'CUSTOMER'>;

/**
 * Resolves access from the database on each server request so role changes
 * take effect without waiting for an auth token/session claim to refresh.
 * ADMIN_EMAILS is retained as a server-only bootstrap allowlist.
 */
export const getCurrentUserAccess = cache(async (): Promise<UserAccess | null> => {
  const session = await auth();
  const userId = session?.user?.id;
  const sessionEmail = session?.user?.email?.trim().toLowerCase();
  if (!userId || !sessionEmail) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });
  if (!user || user.email.trim().toLowerCase() !== sessionEmail) return null;

  const bootstrapAdmin = env.ADMIN_EMAILS.includes(sessionEmail);
  return {
    userId: user.id,
    email: sessionEmail,
    role: bootstrapAdmin ? 'ADMIN' : user.role,
  };
});

export function isAdminRole(role: UserRole): role is AdminRole {
  return role !== 'CUSTOMER';
}
