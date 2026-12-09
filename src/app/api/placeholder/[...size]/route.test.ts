import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/placeholder/[...size]/route';

function call(size: string[]) {
  return GET(new Request('http://localhost/api/placeholder'), {
    params: Promise.resolve({ size }),
  });
}

describe('placeholder image route', () => {
  it('returns an SVG for a valid size', async () => {
    const res = await call(['600', '400']);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8');

    const body = await res.text();
    expect(body.startsWith('<svg')).toBe(true);
    expect(body).toContain('width="600"');
    expect(body).toContain('height="400"');
    expect(body).toContain('600 × 400');
  });

  it('is cacheable because the output is deterministic', async () => {
    const res = await call(['800', '400']);
    expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-security-policy')).toBe("default-src 'none'; sandbox");
  });

  it('produces identical bytes for the same size', async () => {
    const a = await (await call(['120', '90'])).text();
    const b = await (await call(['120', '90'])).text();
    expect(a).toBe(b);
  });

  it.each([
    [['600'], 'one segment'],
    [['600', '400', '200'], 'three segments'],
    [[], 'no segments'],
  ])('rejects %s (%s)', async (size) => {
    const res = await call(size as string[]);
    expect(res.status).toBe(400);
  });

  it.each([
    ['abc', '400'],
    ['600', 'abc'],
    ['0', '400'],
    ['600', '0'],
    ['-600', '400'],
    ['99999', '400'],
    ['12abc', '400'],
    ['1.5', '400'],
  ])('rejects invalid dimensions %s x %s', async (w, h) => {
    const res = await call([w, h]);
    expect(res.status).toBe(400);
  });

  it('accepts the documented boundary values', async () => {
    expect((await call(['1', '1'])).status).toBe(200);
    expect((await call(['2000', '2000'])).status).toBe(200);
  });
});
