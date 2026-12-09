import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

/**
 * Security utilities for the application
 * Contains validation, sanitization, rate limiting, CSRF protection, and security logging
 * 
 * @version 3.0.0
 * @updated January 30, 2026
 * @changelog
 * - Added CSRF token generation and validation
 * - Added Redis-compatible rate limiting with in-memory fallback
 * - Added comprehensive security logging/audit trail
 * - Added HSTS configuration support
 * - Added request body size limits
 * - Added security event alerts (webhook notifications)
 * - Added Redis production-ready configuration
 */

// ============================================
// SECURITY ALERTS / WEBHOOK NOTIFICATIONS
// ============================================

/**
 * Security Alert Configuration
 */
interface SecurityAlertConfig {
  enabled: boolean;
  webhookUrl?: string;
  emailEndpoint?: string;
  alertThresholds: {
    rateLimitStorm: number;      // Consecutive rate limit hits before alert
    csrfFailures: number;        // CSRF failures before alert
    xssAttempts: number;         // XSS attempts before alert
    validationFailures: number;  // Validation failures before alert
  };
  cooldownMs: number;            // Cooldown between alerts (prevent spam)
}

const DEFAULT_ALERT_CONFIG: SecurityAlertConfig = {
  enabled: process.env.SECURITY_ALERTS_ENABLED === 'true',
  webhookUrl: process.env.SECURITY_ALERT_WEBHOOK,
  emailEndpoint: process.env.SECURITY_ALERT_EMAIL_ENDPOINT,
  alertThresholds: {
    rateLimitStorm: 10,
    csrfFailures: 5,
    xssAttempts: 3,
    validationFailures: 20,
  },
  cooldownMs: 5 * 60 * 1000, // 5 minutes
};

/**
 * Security Alert Tracker
 */
class SecurityAlertTracker {
  private config: SecurityAlertConfig;
  private counters: Map<string, { count: number; lastReset: number }> = new Map();
  private lastAlertTime: Map<string, number> = new Map();

  constructor(config?: Partial<SecurityAlertConfig>) {
    this.config = { ...DEFAULT_ALERT_CONFIG, ...config };
  }

  /**
   * Track a security event and trigger alert if threshold exceeded
   */
  async trackEvent(eventType: string, eventData: Record<string, unknown>): Promise<void> {
    if (!this.config.enabled) return;

    const now = Date.now();
    const counter = this.counters.get(eventType) || { count: 0, lastReset: now };
    
    // Reset counter every hour
    if (now - counter.lastReset > 3600000) {
      counter.count = 0;
      counter.lastReset = now;
    }
    
    counter.count++;
    this.counters.set(eventType, counter);

    // Check if threshold exceeded
    const threshold = this.getThreshold(eventType);
    if (threshold && counter.count >= threshold) {
      await this.sendAlert(eventType, counter.count, eventData);
    }
  }

  private getThreshold(eventType: string): number | undefined {
    const thresholdMap: Record<string, number> = {
      'RATE_LIMIT_EXCEEDED': this.config.alertThresholds.rateLimitStorm,
      'CSRF_INVALID': this.config.alertThresholds.csrfFailures,
      'CSRF_TOKEN_INVALID': this.config.alertThresholds.csrfFailures,
      'XSS_ATTEMPT_DETECTED': this.config.alertThresholds.xssAttempts,
      'VALIDATION_FAILED': this.config.alertThresholds.validationFailures,
      'PAYMENT_AMOUNT_MISMATCH': 1,
    };
    return thresholdMap[eventType];
  }

  private async sendAlert(eventType: string, count: number, data: Record<string, unknown>): Promise<void> {
    const now = Date.now();
    const lastAlert = this.lastAlertTime.get(eventType) || 0;
    
    // Check cooldown
    if (now - lastAlert < this.config.cooldownMs) {
      return;
    }
    
    this.lastAlertTime.set(eventType, now);
    
    const alertPayload = {
      type: 'SECURITY_ALERT',
      event: eventType,
      count,
      threshold: this.getThreshold(eventType),
      timestamp: new Date().toISOString(),
      application: 'syde.co',
      severity: this.getSeverity(eventType),
      data,
    };

    // Send to webhook
    if (this.config.webhookUrl) {
      try {
        await fetch(this.config.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Security-Alert': 'true',
          },
          body: JSON.stringify(alertPayload),
        });
      } catch {
        // Silent fail - don't let alert failures affect main flow
      }
    }

    // Send to email endpoint
    if (this.config.emailEndpoint) {
      try {
        await fetch(this.config.emailEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subject: `[SECURITY ALERT] ${eventType} threshold exceeded on syde.co`,
            ...alertPayload,
          }),
        });
      } catch {
        // Silent fail
      }
    }
  }

  private getSeverity(eventType: string): 'low' | 'medium' | 'high' | 'critical' {
    const severityMap: Record<string, 'low' | 'medium' | 'high' | 'critical'> = {
      'VALIDATION_FAILED': 'low',
      'RATE_LIMIT_EXCEEDED': 'medium',
      'CSRF_INVALID': 'high',
      'CSRF_TOKEN_INVALID': 'high',
      'XSS_ATTEMPT_DETECTED': 'critical',
      'PAYMENT_AMOUNT_MISMATCH': 'critical',
    };
    return severityMap[eventType] || 'medium';
  }

  /**
   * Get current alert statistics
   */
  getStatistics(): Record<string, { count: number; lastReset: string }> {
    const stats: Record<string, { count: number; lastReset: string }> = {};
    for (const [key, value] of this.counters.entries()) {
      stats[key] = {
        count: value.count,
        lastReset: new Date(value.lastReset).toISOString(),
      };
    }
    return stats;
  }
}

// Export singleton instance
export const securityAlertTracker = new SecurityAlertTracker();

// ============================================
// SECURITY LOGGING / AUDIT TRAIL (DEFINED FIRST)
// ============================================

/**
 * Security Event Levels
 */
export type SecurityEventLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical';

/**
 * Security Event Categories
 */
export type SecurityEventCategory = 
  | 'AUTHENTICATION'
  | 'AUTHORIZATION'
  | 'INPUT_VALIDATION'
  | 'RATE_LIMITING'
  | 'CSRF'
  | 'XSS'
  | 'INJECTION'
  | 'BOT_DETECTION'
  | 'SUSPICIOUS_ACTIVITY'
  | 'SYSTEM';

/**
 * Security Log Entry Interface
 */
export interface SecurityLogEntry {
  level: SecurityEventLevel;
  event: string;
  category?: SecurityEventCategory;
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  path?: string;
  method?: string;
}

/**
 * Security Logger Configuration
 */
interface SecurityLoggerConfig {
  enabled: boolean;
  minLevel: SecurityEventLevel;
  logToConsole: boolean;
  logToFile: boolean;
  logEndpoint?: string;
}

const LEVEL_PRIORITY: Record<SecurityEventLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  critical: 4,
};

function validIP(value: string | undefined): string | null {
  return value && isIP(value) !== 0 ? value : null;
}

/**
 * Internal function for IP extraction (used by logger before getClientIP is available)
 */
function getClientIPInternal(request: Request): string {
  const nfIP = validIP(request.headers.get('x-nf-client-connection-ip')?.trim());
  const cfIP = validIP(request.headers.get('cf-connecting-ip')?.trim());
  const realIP = validIP(request.headers.get('x-real-ip')?.trim());

  if (process.env.NETLIFY === 'true' && nfIP) return nfIP;
  if (cfIP) return cfIP;
  if (realIP) return realIP;
  if (nfIP) return nfIP;

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const ips = forwardedFor
      .split(',')
      .map((ip) => ip.trim())
      .filter((ip) => isIP(ip) !== 0);
    if (ips.length > 0) {
      return ips[ips.length - 1];
    }
  }

  return 'unknown';
}

/**
 * Security Logger Class
 * Provides centralized security event logging and audit trail
 */
class SecurityLogger {
  private config: SecurityLoggerConfig;
  private logBuffer: SecurityLogEntry[] = [];
  private readonly MAX_BUFFER_SIZE = 1000;

  constructor(config?: Partial<SecurityLoggerConfig>) {
    this.config = {
      enabled: process.env.NODE_ENV !== 'test',
      minLevel: (process.env.SECURITY_LOG_LEVEL as SecurityEventLevel) || 'info',
      logToConsole: true,
      logToFile: false,
      logEndpoint: process.env.SECURITY_LOG_ENDPOINT,
      ...config,
    };
  }

  log(entry: SecurityLogEntry): void {
    if (!this.config.enabled) return;
    
    if (LEVEL_PRIORITY[entry.level] < LEVEL_PRIORITY[this.config.minLevel]) {
      return;
    }

    this.logBuffer.push(entry);
    if (this.logBuffer.length > this.MAX_BUFFER_SIZE) {
      this.logBuffer.shift();
    }

    if (this.config.logToConsole) {
      this.logToConsole(entry);
    }

    if (this.config.logEndpoint) {
      this.sendToEndpoint(entry).catch(() => {});
    }
  }

  logWithRequest(request: Request, entry: Omit<SecurityLogEntry, 'ip' | 'userAgent' | 'path' | 'method' | 'timestamp'>): void {
    const enrichedEntry: SecurityLogEntry = {
      ...entry,
      timestamp: new Date().toISOString(),
      ip: getClientIPInternal(request),
      userAgent: request.headers.get('user-agent') || 'unknown',
      path: new URL(request.url).pathname,
      method: request.method,
    };
    
    this.log(enrichedEntry);
  }

  getRecentEvents(count: number = 100, level?: SecurityEventLevel): SecurityLogEntry[] {
    let events = [...this.logBuffer];
    
    if (level) {
      events = events.filter(e => LEVEL_PRIORITY[e.level] >= LEVEL_PRIORITY[level]);
    }
    
    return events.slice(-count);
  }

  getStatistics(): Record<string, number> {
    const stats: Record<string, number> = {
      total: this.logBuffer.length,
      debug: 0,
      info: 0,
      warn: 0,
      error: 0,
      critical: 0,
    };
    
    for (const entry of this.logBuffer) {
      stats[entry.level]++;
    }
    
    return stats;
  }

  clearBuffer(): void {
    this.logBuffer = [];
  }

  private logToConsole(entry: SecurityLogEntry): void {
    const prefix = `[SECURITY][${entry.level.toUpperCase()}]`;
    const message = `${prefix} ${entry.event}: ${entry.message}`;
    
    switch (entry.level) {
      case 'debug':
        console.debug(message, entry.data || '');
        break;
      case 'info':
        console.info(message, entry.data || '');
        break;
      case 'warn':
        console.warn(message, entry.data || '');
        break;
      case 'error':
      case 'critical':
        console.error(message, entry.data || '');
        break;
    }
  }

  private async sendToEndpoint(entry: SecurityLogEntry): Promise<void> {
    if (!this.config.logEndpoint) return;
    
    try {
      await fetch(this.config.logEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Security-Log': 'true',
        },
        body: JSON.stringify(entry),
      });
    } catch {
      // Silently fail
    }
  }
}

// Export singleton instance (defined early so other modules can use it)
export const securityLogger = new SecurityLogger();

// ============================================
// IP ADDRESS UTILITIES
// ============================================

/**
 * Extracts client IP address from request headers
 * Handles various proxy configurations
 */
export function getClientIP(request: Request): string {
  return getClientIPInternal(request);
}

// ============================================
// INPUT VALIDATION
// ============================================

/**
 * Validates email format using RFC 5322 compliant regex
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Validates that a string is within acceptable length limits
 */
export function isValidLength(str: string, min: number, max: number): boolean {
  return str.length >= min && str.length <= max;
}

// ============================================
// INPUT SANITIZATION
// ============================================

/**
 * Sanitizes string input by escaping HTML special characters
 * Prevents XSS attacks in email templates and responses
 */
export function sanitizeHtml(str: string): string {
  const htmlEntities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
    '`': '&#x60;',
    '=': '&#x3D;'
  };
  
  return str.replace(/[&<>"'`=/]/g, (char) => htmlEntities[char] || char);
}

/**
 * Removes potentially dangerous characters while preserving readability
 */
export function sanitizeInput(str: string): string {
  return str
    .trim()
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .substring(0, 10000);
}

/**
 * Sanitizes email subject to prevent header injection
 */
export function sanitizeEmailSubject(subject: string): string {
  return subject
    .replace(/[\r\n]/g, '')
    .replace(/[^\w\s\-.,!?()[\]{}:;'"@#$%&*+=]/g, '')
    .substring(0, 200);
}

// ============================================
// RATE LIMITING
// ============================================

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store for rate limiting (bounded to prevent unbounded growth under spray)
const MAX_RATE_LIMIT_ENTRIES = 10_000;
const rateLimitStore = new Map<string, RateLimitEntry>();

function pruneRateLimitStore(now: number): void {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

// Clean up expired entries periodically
if (typeof setInterval !== 'undefined') {
  const rateLimitCleanupTimer = setInterval(() => {
    pruneRateLimitStore(Date.now());
  }, 60000);
  (rateLimitCleanupTimer as unknown as { unref?: () => void }).unref?.();
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetTime: number;
}

/**
 * Check rate limit for a given identifier (IP address, user ID, etc.)
 * Now async for future Redis compatibility
 */
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const now = Date.now();
  const key = `rate_limit:${identifier}`;
  
  let entry = rateLimitStore.get(key);
  
  if (!entry || now > entry.resetTime) {
    if (entry) {
      rateLimitStore.delete(key);
    } else if (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
      pruneRateLimitStore(now);
      if (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
        const oldestKey = rateLimitStore.keys().next().value;
        if (oldestKey !== undefined) {
          rateLimitStore.delete(oldestKey);
        }
      }
    }

    entry = {
      count: 1,
      resetTime: now + config.windowMs
    };
    rateLimitStore.set(key, entry);
    
    return {
      success: true,
      remaining: config.maxRequests - 1,
      resetTime: entry.resetTime
    };
  }
  
  if (entry.count >= config.maxRequests) {
    securityLogger.log({
      level: 'warn',
      event: 'RATE_LIMIT_EXCEEDED',
      message: `Rate limit exceeded for identifier: ${identifier.substring(0, 20)}...`,
      data: { 
        identifier: identifier.substring(0, 20), 
        count: entry.count, 
        limit: config.maxRequests 
      },
      timestamp: new Date().toISOString(),
    });
    
    // Track for alerting (async, non-blocking)
    securityAlertTracker.trackEvent('RATE_LIMIT_EXCEEDED', {
      identifier: identifier.substring(0, 20),
    }).catch(() => {});
    
    return {
      success: false,
      remaining: 0,
      resetTime: entry.resetTime
    };
  }
  
  entry.count++;
  rateLimitStore.set(key, entry);
  
  return {
    success: true,
    remaining: config.maxRequests - entry.count,
    resetTime: entry.resetTime
  };
}

// ============================================
// SECURITY HEADERS
// ============================================

export const securityHeaders: Record<string, string> = {
  'X-XSS-Protection': '1; mode=block',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

// ============================================
// HONEYPOT DETECTION
// ============================================

export function isHoneypotTriggered(honeypotValue?: string): boolean {
  return honeypotValue !== undefined && honeypotValue !== '';
}

// ============================================
// TIMING ATTACK PREVENTION
// ============================================

export function secureCompare(a: string, b: string): boolean {
  const aBytes = Buffer.from(a);
  const bBytes = Buffer.from(b);
  return aBytes.length === bBytes.length && timingSafeEqual(aBytes, bBytes);
}

// ============================================
// CSRF PROTECTION
// ============================================

const STATELESS_CSRF_TTL_MS = 60 * 60 * 1000;
let processBootKey: string | null = null;

function getStatelessCsrfSecret(): string {
  const configured = process.env.AUTH_SECRET || process.env.CRON_SECRET;
  if (configured) return configured;
  if (!processBootKey) {
    processBootKey = randomBytes(32).toString('hex');
  }
  return processBootKey;
}

function hmacSha256Hex(secret: string, message: string): string {
  return createHmac('sha256', secret).update(message).digest('hex');
}

/** Issues a stateless HMAC-SHA256 signed CSRF token valid for 1 hour. */
export function createStatelessCsrfToken(): string {
  const issuedAt = Date.now().toString();
  const nonce = randomBytes(16).toString('hex');
  const payload = `${issuedAt}.${nonce}`;
  const sig = hmacSha256Hex(getStatelessCsrfSecret(), payload);
  return `${payload}.${sig}`;
}

/** Verifies a stateless double-submit CSRF token against its cookie pair and HMAC signature. */
export function verifyStatelessCsrfToken(token: string, cookieToken: string | undefined): boolean {
  if (!token || !cookieToken) return false;
  if (!secureCompare(token, cookieToken)) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [issuedAtStr, nonce, sig] = parts;
  if (!issuedAtStr || !nonce || !sig) return false;

  const issuedAt = Number(issuedAtStr);
  if (!Number.isInteger(issuedAt) || issuedAt <= 0) return false;

  const now = Date.now();
  if (issuedAt > now + 60_000 || now - issuedAt > STATELESS_CSRF_TTL_MS) {
    return false;
  }

  const expectedSig = hmacSha256Hex(getStatelessCsrfSecret(), `${issuedAtStr}.${nonce}`);
  return secureCompare(sig, expectedSig);
}

// ============================================
// SECURITY EVENT HELPERS
// ============================================

export function logRateLimitEvent(request: Request, identifier: string, blocked: boolean): void {
  securityLogger.logWithRequest(request, {
    level: blocked ? 'warn' : 'debug',
    event: blocked ? 'RATE_LIMIT_BLOCKED' : 'RATE_LIMIT_CHECK',
    category: 'RATE_LIMITING',
    message: blocked 
      ? `Request blocked due to rate limiting` 
      : `Rate limit check passed`,
    data: { identifier: identifier.substring(0, 20) },
  });
}

export function logValidationFailure(request: Request, field: string, reason: string): void {
  securityLogger.logWithRequest(request, {
    level: 'warn',
    event: 'VALIDATION_FAILED',
    category: 'INPUT_VALIDATION',
    message: `Input validation failed for field: ${field}`,
    data: { field, reason },
  });
}

export function logXSSAttempt(request: Request, field: string, payload: string): void {
  securityLogger.logWithRequest(request, {
    level: 'error',
    event: 'XSS_ATTEMPT_DETECTED',
    category: 'XSS',
    message: `Potential XSS attempt detected in field: ${field}`,
    data: { field, payloadPreview: payload.substring(0, 50) },
  });
}

export function logBotDetection(request: Request, method: string): void {
  securityLogger.logWithRequest(request, {
    level: 'warn',
    event: 'BOT_DETECTED',
    category: 'BOT_DETECTION',
    message: `Bot activity detected via ${method}`,
    data: { detectionMethod: method },
  });
}

export function logCSRFEvent(request: Request, valid: boolean): void {
  securityLogger.logWithRequest(request, {
    level: valid ? 'debug' : 'error',
    event: valid ? 'CSRF_VALID' : 'CSRF_INVALID',
    category: 'CSRF',
    message: valid ? 'CSRF token validated successfully' : 'CSRF token validation failed',
  });
}

export function logSecuritySuccess(request: Request, action: string): void {
  securityLogger.logWithRequest(request, {
    level: 'info',
    event: 'SECURITY_ACTION_SUCCESS',
    category: 'SYSTEM',
    message: `Security action completed: ${action}`,
    data: { action },
  });
}

// ============================================
// REDIS RATE LIMITING (PRODUCTION-READY)
// ============================================

/**
 * Redis Rate Limiter Interface
 * This provides the interface for production Redis implementation
 * Actual Redis client should be injected in production
 */
export interface RedisClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, options?: { EX?: number }): Promise<void>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

let redisClient: RedisClient | null = null;

/**
 * Set Redis client for distributed rate limiting
 * Call this during app initialization with your Redis client
 */
export function setRedisClient(client: RedisClient): void {
  redisClient = client;
  securityLogger.log({
    level: 'info',
    event: 'REDIS_CLIENT_SET',
    category: 'SYSTEM',
    message: 'Redis client configured for distributed rate limiting',
    timestamp: new Date().toISOString(),
  });
}

/**
 * Check if Redis is configured
 */
export function isRedisConfigured(): boolean {
  return redisClient !== null;
}

/**
 * Check rate limit using Redis (if available) or fallback to in-memory
 */
export async function checkRateLimitDistributed(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  // Use Redis if available
  if (redisClient) {
    try {
      const key = `rate_limit:${identifier}`;
      const windowSeconds = Math.ceil(config.windowMs / 1000);
      
      const currentCount = await redisClient.incr(key);
      
      // Set expiry on first request; clean up on failure so the key is not stranded with -1 TTL
      if (currentCount === 1) {
        try {
          await redisClient.expire(key, windowSeconds);
        } catch (expireError) {
          await redisClient.del(key).catch(() => {});
          throw expireError;
        }
      }
      
      if (currentCount > config.maxRequests) {
        securityLogger.log({
          level: 'warn',
          event: 'RATE_LIMIT_EXCEEDED',
          category: 'RATE_LIMITING',
          message: `Redis rate limit exceeded for: ${identifier.substring(0, 20)}...`,
          data: { identifier: identifier.substring(0, 20), count: currentCount, limit: config.maxRequests },
          timestamp: new Date().toISOString(),
        });
        
        // Track for alerting
        await securityAlertTracker.trackEvent('RATE_LIMIT_EXCEEDED', { identifier: identifier.substring(0, 20) });
        
        return {
          success: false,
          remaining: 0,
          resetTime: Date.now() + config.windowMs,
        };
      }
      
      return {
        success: true,
        remaining: config.maxRequests - currentCount,
        resetTime: Date.now() + config.windowMs,
      };
    } catch (error) {
      // Fallback to in-memory on Redis error
      console.error('[security] distributed rate limit unavailable; using per-instance fallback', error);
      securityLogger.log({
        level: 'error',
        event: 'REDIS_ERROR',
        category: 'SYSTEM',
        message: 'Redis rate limiting failed, falling back to in-memory',
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        timestamp: new Date().toISOString(),
      });
    }
  }
  
  // Fallback to in-memory rate limiting
  return checkRateLimit(identifier, config);
}
