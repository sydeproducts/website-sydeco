import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Check if HSTS should be enabled (only after HTTPS is fully configured)
const enableHSTS = process.env.ENABLE_HSTS === 'true';

const nextConfig: NextConfig = {
  // Security headers configuration
  async headers() {
    // Base security headers
    const baseSecurityHeaders = [
      {
        key: 'X-DNS-Prefetch-Control',
        value: 'on'
      },
      {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN'
      },
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff'
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin'
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
      },
      {
        // Content Security Policy
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Next.js requires these
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: https: blob:",
          "font-src 'self' data:",
          "connect-src 'self' https://blog.ritapi.io",
          "frame-src 'self' https://accounts.google.com",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "form-action 'self' https://accounts.google.com",
        ].join('; ')
      }
    ];

    // Add HSTS header if enabled (only enable after HTTPS is fully stable)
    if (enableHSTS) {
      baseSecurityHeaders.push({
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains; preload'
      });
    }

    return [
      {
        // Apply security headers to all routes
        source: '/:path*',
        headers: baseSecurityHeaders
      },
      {
        // Additional security for API routes
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, max-age=0'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ]
      },
      {
        // SSE stream must not be buffered or cached by proxies.
        // Declared AFTER the generic /api rule so it wins (last match wins).
        source: '/api/orders/:orderId/stream',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-transform'
          },
          {
            key: 'X-Accel-Buffering',
            value: 'no'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ]
      },
      {
        // Placeholder images are deterministic per size, so they are the one API
        // route that SHOULD be cached. Declared after the generic /api rule so
        // this Cache-Control wins over `no-store`.
        source: '/api/placeholder/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ]
      },
      {
        // Blog API proxy responses are public and edge-cacheable. Declared after
        // the generic /api rule so this Cache-Control wins over `no-store`.
        source: '/api/blogs/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=300, stale-while-revalidate=600'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ]
      }
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'blog.ritapi.io',
        port: '',
        pathname: '/**',
      },
      {
        // Google profile pictures
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
    ],
    // `/api/placeholder/{w}/{h}` serves an SVG. next/image refuses to optimise
    // SVG unless this is enabled, and the accompanying CSP keeps the SVG inert
    // (no scripts, no external fetches) so it cannot be used as an XSS vector.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // Additional security configurations
  poweredByHeader: false, // Remove X-Powered-By header
  reactStrictMode: true,  // Enable React strict mode for better security practices
};

export default withNextIntl(nextConfig);
