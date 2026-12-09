import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { rejectCrossOriginMutation } from '@/lib/request-origin';

function post(headers: Record<string, string>, url = 'https://www.syde.co/api/checkout') {
  return new NextRequest(url, { method: 'POST', headers, body: '{}' });
}

describe('rejectCrossOriginMutation', () => {
  it('allows a same-origin JSON request', () => {
    const res = rejectCrossOriginMutation(
      post({
        origin: 'https://www.syde.co',
        'sec-fetch-site': 'same-origin',
        'content-type': 'application/json; charset=utf-8',
      }),
      { requireJson: true }
    );
    expect(res).toBeNull();
  });

  it('respects x-forwarded-proto and x-forwarded-host behind loopback proxies', () => {
    const res = rejectCrossOriginMutation(
      post(
        {
          host: '127.0.0.1:3000',
          origin: 'https://www.syde.co',
          'sec-fetch-site': 'same-origin',
          'x-forwarded-proto': 'https',
          'x-forwarded-host': 'www.syde.co',
          'content-type': 'application/json',
        },
        'http://127.0.0.1:3000/api/checkout'
      ),
      { requireJson: true }
    );
    expect(res).toBeNull();
  });

  it('ignores spoofed x-forwarded-host when Host is already a non-loopback public host', () => {
    const res = rejectCrossOriginMutation(
      post(
        {
          host: 'sydeco-server.tail244657.ts.net',
          'x-forwarded-host': 'evil.example',
          'x-forwarded-proto': 'https',
          origin: 'https://evil.example',
          'content-type': 'application/json',
        },
        'http://127.0.0.1:3000/api/checkout'
      ),
      { requireJson: true }
    );
    expect(res?.status).toBe(403);
  });

  it('rejects sibling-subdomain same-site requests via Sec-Fetch-Site', () => {
    const res = rejectCrossOriginMutation(
      post({
        origin: 'https://evil.syde.co',
        'sec-fetch-site': 'same-site',
        'content-type': 'application/json',
      }),
      { requireJson: true }
    );
    expect(res?.status).toBe(403);
  });

  it('rejects cross-site origins and null origins from sandboxed frames', () => {
    expect(
      rejectCrossOriginMutation(post({ origin: 'https://attacker.example', 'content-type': 'application/json' }), {
        requireJson: true,
      })?.status
    ).toBe(403);
    expect(
      rejectCrossOriginMutation(post({ origin: 'null', 'content-type': 'application/json' }), {
        requireJson: true,
      })?.status
    ).toBe(403);
  });

  it('rejects mismatched Referer when Origin is absent', () => {
    const res = rejectCrossOriginMutation(
      post({ referer: 'https://sub.syde.co/exploit', 'content-type': 'application/json' }),
      { requireJson: true }
    );
    expect(res?.status).toBe(403);
  });

  it('rejects non-JSON Content-Type such as text/plain when requireJson is true', () => {
    const res = rejectCrossOriginMutation(
      post({
        origin: 'https://www.syde.co',
        'sec-fetch-site': 'same-origin',
        'content-type': 'text/plain',
      }),
      { requireJson: true }
    );
    expect(res?.status).toBe(415);
  });
});
