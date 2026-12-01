# Contact Form Email Setup

This document explains how to set up the contact form to send emails to info@syde.co.

## Prerequisites

- Node.js and npm installed
- SMTP credentials for the mailbox that sends the mail

## What this project actually uses

`syde.co` mail is hosted by **Namecheap Private Email**, not Google. Verified from DNS:

```
MX  syde.co  →  mx1.privateemail.com (10)
MX  syde.co  →  mx2.privateemail.com (10)
TXT syde.co  →  v=spf1 include:spf.privateemail.com ~all
```

So `SMTP_HOST` must be `mail.privateemail.com`. A Google App Password will **not** work for this mailbox, and `smtp.gmail.com` will fail with `535-5.7.8 Username and Password not accepted`.

## Setup Instructions

### 1. Environment Variables

Add these to `.env` in the root directory:

```env
# Email Configuration
SMTP_HOST=mail.privateemail.com
SMTP_PORT=465
SMTP_USER=info@syde.co
SMTP_PASS=<the mailbox password from the Namecheap account>
```

Port `465` uses implicit TLS (`secure: true` in `src/lib/mailer.ts`). Port `587` also works and uses STARTTLS.

### 2. Where the credentials come from

Ask whoever administers the Namecheap account that owns `syde.co`:

1. The password for the `info@syde.co` mailbox
2. Confirmation that SMTP access is enabled for that mailbox
3. Who currently reads the `info@syde.co` inbox

Point 3 matters: the contact form sends **to** `info@syde.co` (hardcoded in `src/app/api/contact/route.ts`). If nobody reads that inbox, submissions arrive but are never answered.

### 3. Other providers (if the mailbox ever moves)

#### For Gmail:
1. Enable 2-Factor Authentication on the Google account
2. Generate an App Password: Google Account → Security → 2-Step Verification → App passwords
3. Use the 16-character value (no spaces) as `SMTP_PASS`

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```

Note: Gmail rejects a `From:` address that differs from the authenticated account, so `SMTP_USER` must be the Gmail address itself.

#### For Outlook/Hotmail:
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

#### For Yahoo:
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

#### For Custom SMTP:
```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_USER=your-email@yourdomain.com
SMTP_PASS=your-password
```

### 3. Testing the Contact Form

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to the contact form on your website

3. Fill out the form and submit

4. Check the email inbox for info@syde.co

To test the credentials without the browser, call the API directly:

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"SMTP check","email":"you@example.com","subject":"SMTP check","message":"Credential test."}'
```

A `200` means the mailbox accepted the login. A `500` with `535-5.7.8` in the server log means the password or host is wrong.

### 4. Payment receipt and refund emails

The same SMTP settings drive `src/lib/mailer.ts`, which sends payment receipts and refund notices. Those are queued in the `EmailLog` table and retried by `GET /api/cron/retry-emails` (see `vercel.json` for the schedule). If SMTP is misconfigured, rows stay `PENDING` with the error recorded — they are not lost, but they stop after 5 attempts.

To flush the queue manually:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/retry-emails
```

## Features

- ✅ Multi-language support (English, Indonesian, French)
- ✅ Form validation
- ✅ Loading states
- ✅ Success/error feedback
- ✅ Responsive design
- ✅ Email formatting with HTML and plain text
- ✅ Timestamp and source tracking

## Troubleshooting

### Common Issues:

1. **"Failed to send email" error:**
   - Check your SMTP credentials
   - Verify the email service allows SMTP connections
   - `535-5.7.8 Username and Password not accepted` means the password is wrong for that mailbox — for `info@syde.co` this is the Namecheap mailbox password, not a Google App Password
   - `535` can also mean the host is wrong: `smtp.gmail.com` will never authenticate a `@syde.co` mailbox

2. **"Network error" message:**
   - Check your internet connection
   - Verify the API route is accessible
   - Check server logs for detailed error messages

3. **Emails not received:**
   - Check spam/junk folder
   - Verify the recipient email address (info@syde.co)
   - Check SMTP server logs
   - Confirm someone actually reads the `info@syde.co` inbox

### Debug Mode:

To enable detailed logging, add this to your `.env`:
```env
NODE_ENV=development
```

## Security Notes

- Never commit `.env` to version control
- Use app passwords instead of regular passwords when possible
- Consider using environment-specific SMTP settings for production
- Implement rate limiting for production use

## Production Deployment

For production deployment:

1. Set up environment variables in your hosting platform
2. Use a dedicated email service (SendGrid, Mailgun, etc.) for better deliverability
3. Implement proper error logging and monitoring
4. Consider adding CAPTCHA to prevent spam

## Support

If you encounter issues with the contact form setup, please check:
1. Server logs for detailed error messages
2. Email service provider documentation
3. Network connectivity and firewall settings
