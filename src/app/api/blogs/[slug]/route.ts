import { NextRequest, NextResponse } from 'next/server';
import { isValidBlogSlug } from '@/lib/blog';
import { 
  checkRateLimitDistributed, 
  getClientIP, 
  securityHeaders,
  logRateLimitEvent,
  logValidationFailure,
  securityLogger,
} from '@/lib/security';

// Rate limiting configuration for blog detail API
const RATE_LIMIT_CONFIG = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // Max 100 requests per minute per IP
};
const ERROR_HEADERS = { ...securityHeaders, 'Cache-Control': 'no-store' };

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  // Get client IP for rate limiting
  const clientIP = getClientIP(request);
  
  // Check rate limit
  const rateLimitResult = await checkRateLimitDistributed(`blog-detail:${clientIP}`, RATE_LIMIT_CONFIG);
  if (!rateLimitResult.success) {
    logRateLimitEvent(request, clientIP, true);
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { 
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          ...ERROR_HEADERS,
        }
      }
    );
  }

  const { slug } = await context.params;
  
  // Validate slug format to prevent injection attacks
  if (!isValidBlogSlug(slug)) {
    logValidationFailure(request, 'slug', 'Invalid slug format');
    return NextResponse.json(
      { success: false, message: 'Invalid blog slug format' },
      { status: 400, headers: ERROR_HEADERS }
    );
  }

  const url = `https://blog.ritapi.io/api/blogs/${encodeURIComponent(slug)}`;
  
  try {
    const res = await fetch(url, { 
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8_000),
      headers: {
        'User-Agent': 'Sydeco-Website/1.0',
      }
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      console.error('[api/blogs/[slug]] upstream error or non-JSON response', {
        slug,
        status: res.status,
        contentType,
      });
      return NextResponse.json(
        { success: false, message: 'Failed to fetch blog detail' },
        { status: res.ok ? 502 : res.status, headers: ERROR_HEADERS }
      );
    }
    const data = await res.json();
    return NextResponse.json(data, { 
      status: res.status,
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
        ...securityHeaders,
      }
    });
  } catch (error) {
    console.error('[api/blogs/[slug]] failed to fetch blog detail:', { slug, error });
    securityLogger.logWithRequest(request, {
      level: 'error',
      event: 'BLOG_DETAIL_API_ERROR',
      category: 'SYSTEM',
      message: 'Failed to fetch blog detail from external API',
      data: { slug, error: error instanceof Error ? error.message : 'Unknown error' },
    });
    return NextResponse.json(
      { success: false, message: 'Failed to fetch blog detail' }, 
      { status: 500, headers: ERROR_HEADERS }
    );
  }
}


