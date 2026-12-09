import { NextRequest, NextResponse } from 'next/server';
import { 
  checkRateLimitDistributed, 
  getClientIP, 
  securityHeaders,
  isValidLength,
  logRateLimitEvent,
  logValidationFailure,
  securityLogger,
} from '@/lib/security';

const BASE_URL = 'https://blog.ritapi.io/api/blogs';

// Rate limiting configuration for blog API
const RATE_LIMIT_CONFIG = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60, // Max 60 requests per minute per IP
};

// Allowed values for validation
const ALLOWED_LANGUAGES = ['en', 'fr', 'id', ''];
const MAX_PER_PAGE = 50;

export async function GET(request: NextRequest) {
  // Get client IP for rate limiting
  const clientIP = getClientIP(request);
  
  // Check rate limit
  const rateLimitResult = await checkRateLimitDistributed(`blogs:${clientIP}`, RATE_LIMIT_CONFIG);
  if (!rateLimitResult.success) {
    logRateLimitEvent(request, clientIP, true);
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { 
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          ...securityHeaders,
        }
      }
    );
  }

  const { searchParams } = new URL(request.url);
  
  // Validate and sanitize pagination parameters
  const pageRaw = searchParams.get('page') ?? '1';
  const perpageRaw = searchParams.get('perpage') ?? '10';
  
  // Parse and validate numeric parameters
  const page = Math.max(1, Math.min(1000, parseInt(pageRaw, 10) || 1));
  const perpage = Math.max(1, Math.min(MAX_PER_PAGE, parseInt(perpageRaw, 10) || 10));
  
  // Validate and sanitize string parameters
  const title = (searchParams.get('title') ?? '').substring(0, 200);
  const lang = searchParams.get('lang') ?? '';
  const writer = (searchParams.get('writer') ?? '').substring(0, 100);

  // Validate language parameter
  if (lang && !ALLOWED_LANGUAGES.includes(lang)) {
    logValidationFailure(request, 'lang', 'Invalid language value');
    return NextResponse.json(
      { success: false, message: 'Invalid language parameter' },
      { status: 400, headers: securityHeaders }
    );
  }

  // Validate title and writer don't contain potentially harmful characters
  if (title && !isValidLength(title, 0, 200)) {
    logValidationFailure(request, 'title', 'Title exceeds max length');
    return NextResponse.json(
      { success: false, message: 'Invalid title parameter' },
      { status: 400, headers: securityHeaders }
    );
  }

  const url = new URL(BASE_URL);
  url.searchParams.set('page', page.toString());
  url.searchParams.set('perpage', perpage.toString());
  if (title) url.searchParams.set('title', title);
  if (lang) url.searchParams.set('lang', lang);
  if (writer) url.searchParams.set('writer', writer);

  try {
    const res = await fetch(url.toString(), { 
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8_000),
      headers: {
        'User-Agent': 'Sydeco-Website/1.0',
      }
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      console.error('[api/blogs] upstream error or non-JSON response', {
        status: res.status,
        contentType,
      });
      return NextResponse.json(
        { success: false, message: 'Failed to fetch blogs' },
        { status: res.ok ? 502 : res.status, headers: securityHeaders }
      );
    }
    const data = await res.json();
    return NextResponse.json(data, { 
      status: res.status,
      headers: {
        'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
        ...securityHeaders,
      }
    });
  } catch (error) {
    console.error('[api/blogs] failed to fetch blogs:', error);
    securityLogger.logWithRequest(request, {
      level: 'error',
      event: 'BLOG_API_ERROR',
      category: 'SYSTEM',
      message: 'Failed to fetch blogs from external API',
      data: { error: error instanceof Error ? error.message : 'Unknown error' },
    });
    return NextResponse.json(
      { success: false, message: 'Failed to fetch blogs' }, 
      { status: 500, headers: securityHeaders }
    );
  }
}


