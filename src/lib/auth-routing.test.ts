import { describe, expect, it } from 'vitest';
import { getRoleLandingPath, safeNextPath } from '@/lib/auth-routing';

describe('safeNextPath', () => {
  it.each([undefined, '', 'https://evil.example', '//evil.example', '/\\evil.example'])('rejects unsafe next path %s', (path) => {
    expect(safeNextPath(path)).toBeNull();
  });
  it('keeps a same-origin path', () => expect(safeNextPath('/en/orders?tab=paid')).toBe('/en/orders?tab=paid'));
});

describe('getRoleLandingPath', () => {
  it('sends a customer to orders by default', () => expect(getRoleLandingPath('en', 'CUSTOMER')).toBe('/en/orders'));
  it('sends an admin to the admin area by default', () => expect(getRoleLandingPath('id', 'ADMIN')).toBe('/id/admin'));
  it('prevents a customer from entering admin routes', () => expect(getRoleLandingPath('en', 'CUSTOMER', '/en/admin/users')).toBe('/en/orders'));
  it('preserves a safe customer next path', () => expect(getRoleLandingPath('fr', 'CUSTOMER', '/fr/products')).toBe('/fr/products'));
  it('does not duplicate the locale prefix for a locale root', () => expect(getRoleLandingPath('en', 'CUSTOMER', '/en')).toBe('/en/'));
  it('preserves a safe admin next path', () => expect(getRoleLandingPath('en', 'FINANCE', '/en/admin/reports')).toBe('/en/admin/reports'));
});
