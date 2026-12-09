import { describe, expect, it } from 'vitest';
import { getRoleLandingPath, safeNextPath } from '@/lib/auth-routing';

describe('safeNextPath', () => {
  it.each([
    undefined,
    '',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/en/orders\nLocation: https://evil.example',
    '/en/orders\r',
    '/en/orders\0',
    '/en/orders\x1f',
    '/en/orders\x7f',
  ])('rejects unsafe next path %s', (path) => {
    expect(safeNextPath(path)).toBeNull();
  });
  it('keeps a same-origin path', () => expect(safeNextPath('/en/orders?tab=paid')).toBe('/en/orders?tab=paid'));
});

describe('getRoleLandingPath', () => {
  it('sends a customer to orders by default', () => expect(getRoleLandingPath('en', 'CUSTOMER')).toBe('/en/orders'));
  it('sends an admin to the admin area by default', () => expect(getRoleLandingPath('id', 'ADMIN')).toBe('/id/admin'));
  it('prevents a customer from entering admin routes', () => expect(getRoleLandingPath('en', 'CUSTOMER', '/en/admin/users')).toBe('/en/orders'));
  it('prevents a customer from entering admin routes with query strings', () => expect(getRoleLandingPath('en', 'CUSTOMER', '/admin?tab=1')).toBe('/en/orders'));
  it('prevents a customer from entering cross-locale admin routes', () => expect(getRoleLandingPath('en', 'CUSTOMER', '/id/admin')).toBe('/en/orders'));
  it('allows staff cross-locale admin redirect mapped to target locale', () => expect(getRoleLandingPath('en', 'ADMIN', '/id/admin?tab=1#sec')).toBe('/en/admin?tab=1#sec'));
  it('blocks login redirect loops with query strings', () => {
    expect(getRoleLandingPath('en', 'CUSTOMER', '/login?next=/login')).toBe('/en/orders');
    expect(getRoleLandingPath('en', 'ADMIN', '/login?next=/login')).toBe('/en/admin');
  });
  it('blocks auth/continue and api paths with query strings', () => {
    expect(getRoleLandingPath('en', 'CUSTOMER', '/auth/continue?x=1')).toBe('/en/orders');
    expect(getRoleLandingPath('en', 'ADMIN', '/auth/continue?x=1')).toBe('/en/admin');
    expect(getRoleLandingPath('en', 'CUSTOMER', '/api/orders?x=1')).toBe('/en/orders');
    expect(getRoleLandingPath('en', 'ADMIN', '/en/api/health')).toBe('/en/admin');
  });
  it('preserves a safe customer next path with query and hash', () => expect(getRoleLandingPath('fr', 'CUSTOMER', '/fr/products?sort=asc#top')).toBe('/fr/products?sort=asc#top'));
  it('does not duplicate the locale prefix for a locale root', () => expect(getRoleLandingPath('en', 'CUSTOMER', '/en')).toBe('/en/'));
  it('preserves a safe admin next path', () => expect(getRoleLandingPath('en', 'FINANCE', '/en/admin/reports')).toBe('/en/admin/reports'));
});
