import { NextResponse } from 'next/server';

/**
 * Placeholder image generator.
 *
 * `src/data/products.ts` and the product gallery reference `/api/placeholder/W/H`
 * for images that have not been produced yet. Without this route those URLs 404,
 * which would surface as broken images the moment a gallery is rendered.
 *
 * Returns an SVG so the response is tiny and resolution-independent. The route is
 * public and deterministic, so it is safe to cache aggressively.
 */

const MAX_DIMENSION = 2000;
const MIN_DIMENSION = 1;

function parseDimension(raw: string): number | null {
  // Reject anything that is not a plain positive integer. `Number('12abc')` is
  // NaN, but `parseInt('12abc')` is 12, so validate the string shape first.
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) return null;
  if (value < MIN_DIMENSION || value > MAX_DIMENSION) return null;
  return value;
}

function buildSvg(width: number, height: number): string {
  // Scale the label with the canvas so it stays legible on small thumbnails
  // without overflowing large banners.
  const fontSize = Math.max(10, Math.min(28, Math.round(Math.min(width, height) / 8)));
  const label = `${width} × ${height}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Placeholder ${label}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e5e7eb"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <g fill="none" stroke="#94a3b8" stroke-width="2" opacity="0.55">
    <path d="M0 0 L${width} ${height}"/>
    <path d="M${width} 0 L0 ${height}"/>
  </g>
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central"
        font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
        font-size="${fontSize}" font-weight="600" fill="#475569">${label}</text>
</svg>`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string[] }> },
) {
  const { size } = await params;

  if (!Array.isArray(size) || size.length !== 2) {
    return NextResponse.json(
      { error: 'Expected /api/placeholder/{width}/{height}' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const width = parseDimension(size[0]);
  const height = parseDimension(size[1]);

  if (width === null || height === null) {
    return NextResponse.json(
      { error: `Width and height must be integers between ${MIN_DIMENSION} and ${MAX_DIMENSION}` },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return new NextResponse(buildSvg(width, height), {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      // Deterministic output for a given size, so let browsers and CDNs keep it.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
