import { timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';

/**
 * Verifies an `Authorization: Bearer <secret>` header against `expected` in
 * constant time without triggering full environment validation.
 */
export function hasValidBearerSecret(
  request: NextRequest,
  expected: string | undefined
): boolean {
  if (!expected) return false;

  const header = request.headers.get('authorization') ?? '';
  const prefix = 'Bearer ';
  if (!header.startsWith(prefix)) return false;

  const supplied = header.slice(prefix.length);
  if (!supplied) return false;

  const suppliedBytes = Buffer.from(supplied, 'utf8');
  const expectedBytes = Buffer.from(expected, 'utf8');
  return (
    suppliedBytes.length === expectedBytes.length &&
    timingSafeEqual(suppliedBytes, expectedBytes)
  );
}
