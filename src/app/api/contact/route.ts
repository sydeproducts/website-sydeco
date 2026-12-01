import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import {
  isValidEmail,
  isValidLength,
  sanitizeHtml,
  sanitizeInput,
  sanitizeEmailSubject,
  checkRateLimitDistributed,
  getClientIP,
  isHoneypotTriggered,
  securityHeaders,
  generateCSRFToken,
  validateCSRFToken,
  getCSRFSessionId,
  invalidateCSRFToken,
  securityLogger,
  logRateLimitEvent,
  logValidationFailure,
  logBotDetection,
  logCSRFEvent,
  logSecuritySuccess,
} from '@/lib/security';

// Rate limiting configuration for contact form
const RATE_LIMIT_CONFIG = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // Max 5 submissions per 15 minutes per IP
};

// Body size limit for contact form (50KB max)
const CONTACT_BODY_LIMIT = 50 * 1024;

/**
 * GET handler - Returns CSRF token for form
 */
export async function GET(request: NextRequest) {
  const sessionId = getCSRFSessionId(request);
  const token = generateCSRFToken(sessionId);
  
  return NextResponse.json(
    { csrfToken: token },
    { 
      status: 200, 
      headers: {
        ...securityHeaders,
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      }
    }
  );
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Get client IP for rate limiting
    const clientIP = getClientIP(request);
    const sessionId = getCSRFSessionId(request);
    
    // Check Content-Length before processing
    const contentLength = request.headers.get('content-length');
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      if (size > CONTACT_BODY_LIMIT) {
        logValidationFailure(request, 'body_size', `Body size ${size} exceeds limit ${CONTACT_BODY_LIMIT}`);
        return NextResponse.json(
          { error: `Request body too large. Maximum size is ${Math.round(CONTACT_BODY_LIMIT / 1024)}KB` },
          { status: 413, headers: securityHeaders }
        );
      }
    }
    
    // Check rate limit
    const rateLimitResult = await checkRateLimitDistributed(`contact:${clientIP}`, RATE_LIMIT_CONFIG);
    if (!rateLimitResult.success) {
      logRateLimitEvent(request, clientIP, true);
      
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
            'X-RateLimit-Remaining': '0',
            ...securityHeaders,
          }
        }
      );
    }
    
    logRateLimitEvent(request, clientIP, false);

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch {
      logValidationFailure(request, 'body', 'Invalid JSON');
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400, headers: securityHeaders }
      );
    }

    const { name, email, subject, message, website, csrfToken } = body;

    // CSRF token validation (if token is provided)
    // For backwards compatibility, CSRF is optional but recommended
    if (csrfToken) {
      const isValidCSRF = validateCSRFToken(sessionId, csrfToken);
      logCSRFEvent(request, isValidCSRF);
      
      if (!isValidCSRF) {
        return NextResponse.json(
          { error: 'Invalid or expired security token. Please refresh the page and try again.' },
          { status: 403, headers: securityHeaders }
        );
      }
      
      // Invalidate used token (one-time use)
      invalidateCSRFToken(sessionId);
    } else {
      // Log that CSRF was not provided (for monitoring)
      securityLogger.logWithRequest(request, {
        level: 'info',
        event: 'CSRF_TOKEN_MISSING',
        category: 'CSRF',
        message: 'Request submitted without CSRF token (backwards compatibility mode)',
      });
    }

    // Honeypot check - 'website' is a hidden field that should be empty
    if (isHoneypotTriggered(website)) {
      logBotDetection(request, 'honeypot');
      // Silently accept but don't process (appears successful to bots)
      return NextResponse.json(
        { message: 'Email sent successfully' },
        { status: 200, headers: securityHeaders }
      );
    }

    // Validate required fields
    if (!name || !email || !subject || !message) {
      logValidationFailure(request, 'required_fields', 'Missing required fields');
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Validate email format
    if (!isValidEmail(email)) {
      logValidationFailure(request, 'email', 'Invalid email format');
      return NextResponse.json(
        { error: 'Invalid email address format' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Validate input lengths
    if (!isValidLength(name, 2, 100)) {
      logValidationFailure(request, 'name', 'Length out of range (2-100)');
      return NextResponse.json(
        { error: 'Name must be between 2 and 100 characters' },
        { status: 400, headers: securityHeaders }
      );
    }

    if (!isValidLength(subject, 3, 200)) {
      logValidationFailure(request, 'subject', 'Length out of range (3-200)');
      return NextResponse.json(
        { error: 'Subject must be between 3 and 200 characters' },
        { status: 400, headers: securityHeaders }
      );
    }

    if (!isValidLength(message, 10, 5000)) {
      logValidationFailure(request, 'message', 'Length out of range (10-5000)');
      return NextResponse.json(
        { error: 'Message must be between 10 and 5000 characters' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Sanitize all inputs
    const sanitizedName = sanitizeHtml(sanitizeInput(name));
    const sanitizedEmail = sanitizeHtml(sanitizeInput(email));
    const sanitizedSubject = sanitizeEmailSubject(sanitizeInput(subject));
    const sanitizedMessage = sanitizeHtml(sanitizeInput(message));

    // Create transporter using environment variables
    const smtpPort = parseInt(process.env.SMTP_PORT || '465');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'mail.privateemail.com',
      port: smtpPort,
      secure: smtpPort === 465, // 465 uses implicit TLS; 587 uses STARTTLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Email content with sanitized inputs
    const mailOptions = {
      from: "Sydeco Contact Form" + ' <' + process.env.SMTP_USER + '>',
      to: 'info@syde.co',
      subject: `Contact Form: ${sanitizedSubject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #374151; margin-top: 0;">Contact Details</h3>
            <p><strong>Name:</strong> ${sanitizedName}</p>
            <p><strong>Email:</strong> ${sanitizedEmail}</p>
            <p><strong>Subject:</strong> ${sanitizedSubject}</p>
          </div>
          
          <div style="background-color: #ffffff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
            <h3 style="color: #374151; margin-top: 0;">Message</h3>
            <p style="white-space: pre-wrap; line-height: 1.6;">${sanitizedMessage}</p>
          </div>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #f3f4f6; border-radius: 8px; font-size: 14px; color: #6b7280;">
            <p><strong>Submitted:</strong> ${new Date().toLocaleString('en-US', {
              timeZone: 'Asia/Jakarta',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            })} WIB</p>
            <p><strong>Source:</strong> PT. Sydeco Website Contact Form</p>
            <p><strong>Client IP:</strong> ${clientIP}</p>
          </div>
        </div>
      `,
      text: `
        New Contact Form Submission
        
        Name: ${sanitizedName}
        Email: ${sanitizedEmail}
        Subject: ${sanitizedSubject}
        
        Message:
        ${sanitizedMessage}
        
        Submitted: ${new Date().toLocaleString('en-US', {
          timeZone: 'Asia/Jakarta',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })} WIB
        Source: PT. Sydeco Website Contact Form
        Client IP: ${clientIP}
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Log successful submission
    logSecuritySuccess(request, 'contact_form_submission');
    
    const processingTime = Date.now() - startTime;
    securityLogger.logWithRequest(request, {
      level: 'info',
      event: 'CONTACT_FORM_SUCCESS',
      category: 'SYSTEM',
      message: 'Contact form submitted successfully',
      data: { processingTimeMs: processingTime },
    });

    return NextResponse.json(
      { message: 'Email sent successfully' },
      { 
        status: 200,
        headers: {
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          ...securityHeaders,
        }
      }
    );
  } catch (error) {
    // Log error securely (don't expose internal details)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    securityLogger.logWithRequest(request, {
      level: 'error',
      event: 'CONTACT_FORM_ERROR',
      category: 'SYSTEM',
      message: 'Contact form submission failed',
      data: { error: errorMessage },
    });
    
    return NextResponse.json(
      { error: 'Failed to send email. Please try again later.' },
      { status: 500, headers: securityHeaders }
    );
  }
}
