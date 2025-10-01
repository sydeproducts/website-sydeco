# Contact Form Email Setup

This document explains how to set up the contact form to send emails to info@syde.co.

## Prerequisites

- Node.js and npm installed
- Email service provider (Gmail, Outlook, Yahoo, or custom SMTP)

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 2. Email Service Configuration

#### For Gmail:
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
   - Use this password as `SMTP_PASS`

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
   - Check if 2FA is enabled and app password is used

2. **"Network error" message:**
   - Check your internet connection
   - Verify the API route is accessible
   - Check server logs for detailed error messages

3. **Emails not received:**
   - Check spam/junk folder
   - Verify the recipient email address (info@syde.co)
   - Check SMTP server logs

### Debug Mode:

To enable detailed logging, add this to your `.env.local`:
```env
NODE_ENV=development
```

## Security Notes

- Never commit `.env.local` to version control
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
