# Email System Setup Guide (Nodemailer + Gmail)

## Overview
Complete email system for sending order confirmations and quote requests using **Nodemailer** with Gmail.

## ✅ What Was Implemented

### 1. **Email Templates**
- `lib/email-templates.ts` - HTML email templates
- Order confirmation email
- Quote request email
- Both templates support English and French
- Responsive HTML design
- Professional styling

### 2. **API Routes**
- `/api/send-order` - Handles order submissions
- `/api/send-quote-request` - Handles quote requests
- Both send emails to: **egjini17@gmail.com**
- Optionally sends confirmation to customer

### 3. **Features**
- Unique order/request numbers
- Configuration summary in email
- Customer information (if provided)
- Bilingual support (EN/FR)
- Error handling
- Loading states
- **FREE** - No paid service required!

## 🚀 Setup Instructions

### Step 1: Enable Gmail App Passwords

1. Go to your Google Account: [https://myaccount.google.com](https://myaccount.google.com)
2. Click on **Security** in the left sidebar
3. Enable **2-Step Verification** (if not already enabled)
4. After enabling 2FA, go back to Security
5. Click on **App passwords** (or search for "App passwords")
6. Select **Mail** and **Other (Custom name)**
7. Enter "Parquet App" as the name
8. Click **Generate**
9. **Copy the 16-character password** (you won't see it again!)

### Step 2: Add Credentials to Environment

1. Create a `.env.local` file in your project root:

```bash
# Gmail Configuration
EMAIL_USER=egjini17@gmail.com
EMAIL_PASSWORD=your-16-char-app-password-here
```

2. **IMPORTANT**: 
   - Use the **App Password**, NOT your regular Gmail password
   - Never commit this file to git!
   - Add `.env.local` to `.gitignore`

### Step 3: Test the System

1. Start your development server:
```bash
npm run dev
```

2. Open the configurator
3. Complete all steps
4. Click "Submit Request" or "Order Now"
5. Check your email at **egjini17@gmail.com**

## 📧 Email Details

### Order Confirmation Email
- **From**: egjini17@gmail.com
- **To**: egjini17@gmail.com
- **Subject**: 🎉 New Custom Parquet Order - ORD-XXXXX
- **Contains**:
  - Order number
  - Full configuration
  - Customer info (if provided)
  - Next steps
  - Professional HTML design

### Quote Request Email
- **From**: egjini17@gmail.com
- **To**: egjini17@gmail.com
- **Subject**: 📋 New Quote Request - REQ-XXXXX
- **Contains**:
  - Request number
  - Full configuration
  - Customer contact info
  - Next steps
  - Professional HTML design

## 🎨 Email Template Features

### Design
- Responsive HTML
- Professional styling
- Clean layout
- Clear typography
- Mobile-friendly
- Inline CSS (works in all email clients)

### Content
- Personalized greeting
- Order/Request number in highlighted box
- Configuration table with labels
- Contact information section
- Next steps
- Professional footer

### Languages
- English version
- French version
- Automatic based on user's language selection

## 🔧 Customization

### Change Recipient Email

Edit the API routes:

**app/api/send-order/route.ts**
```typescript
to: "your-email@example.com",
```

**app/api/send-quote-request/route.ts**
```typescript
to: "your-email@example.com",
```

### Change Sender Email

Update `.env.local`:
```bash
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Customize Email Templates

Edit `lib/email-templates.ts`:
- Change colors
- Modify layout
- Update content
- Edit translations
- Add more fields

### Use Different Email Provider

Nodemailer supports many providers:

```typescript
// For Outlook/Hotmail
const transporter = nodemailer.createTransport({
  service: "hotmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})

// For Yahoo
const transporter = nodemailer.createTransport({
  service: "yahoo",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})

// For custom SMTP
const transporter = nodemailer.createTransport({
  host: "smtp.example.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})
```

## 🔒 Security

### Environment Variables
- Never commit `.env.local` to git
- Add to `.gitignore`:
```
.env.local
.env*.local
```

### Gmail App Password
- Use App Password, NOT regular password
- Keep it secret
- Rotate periodically
- Each app should have its own password

### Gmail Limits
- **Free Gmail**: 500 emails/day
- **Google Workspace**: 2,000 emails/day
- More than enough for most businesses!

## 🐛 Troubleshooting

### Email Not Sending

1. **Check App Password**
   - Verify it's correct in `.env.local`
   - No spaces in the password
   - Restart dev server after adding

2. **Check 2FA**
   - 2-Step Verification must be enabled
   - App Passwords only work with 2FA

3. **Check Console**
   - Look for error messages
   - Check Network tab in browser

4. **Test Credentials**
```bash
# Test in Node.js
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'egjini17@gmail.com',
    pass: 'your-app-password'
  }
});
transporter.verify((error, success) => {
  if (error) console.log('Error:', error);
  else console.log('Success! Server is ready');
});
"
```

### Email in Spam

1. **Check Spam Folder**
   - Gmail might filter your own emails
   - Mark as "Not Spam"

2. **Improve Content**
   - Avoid spam trigger words
   - Use professional language
   - Include contact information

3. **Send to Different Email**
   - Test with another email address
   - Check if it arrives in inbox

### "Less Secure App" Error

- This error means you need to use **App Password**
- Regular Gmail password won't work
- Follow Step 1 to generate App Password

### Rate Limiting

If you hit Gmail's limits:
- Free Gmail: 500 emails/day
- Wait 24 hours for reset
- Or upgrade to Google Workspace

## 💰 Cost

**100% FREE!**
- No paid service required
- No API keys to buy
- No monthly fees
- Just use your Gmail account

## 📊 Email Examples

### Order Email (English)
```
Subject: 🎉 New Custom Parquet Order - ORD-1699999999-ABC123

Hello Customer,

Thank you for your custom parquet order. We have received your 
configuration and will process it shortly.

Order Number: ORD-1699999999-ABC123

Your Configuration:
Parquet Type: solid
Pattern: herringbone
Size: medium
Knots: some
Finish: oiled
Bevel: 4v
Brushing: brushed

Our team will review your order and contact you within 24-48 hours...
```

### Quote Request Email (French)
```
Subject: 📋 New Quote Request - REQ-1699999999-XYZ789

Bonjour Customer,

Merci de votre intérêt pour notre parquet personnalisé...

Numéro de demande: REQ-1699999999-XYZ789

Configuration Demandée:
Type de Parquet: solid
Pose: herringbone
...
```

## ✅ Checklist

Before going live:

- [ ] Gmail 2FA enabled
- [ ] App Password generated
- [ ] Credentials added to `.env.local`
- [ ] `.env.local` in `.gitignore`
- [ ] Dev server restarted
- [ ] Test email sent successfully
- [ ] Email received at egjini17@gmail.com
- [ ] Both languages tested
- [ ] Error handling tested
- [ ] Mobile email view checked

## 🎯 Testing

### Quick Test

1. Open configurator
2. Select any options
3. Click "Order Now"
4. Check egjini17@gmail.com inbox
5. Verify email looks good

### Full Test

```bash
# Test order endpoint
curl -X POST http://localhost:3000/api/send-order \
  -H "Content-Type: application/json" \
  -d '{
    "configuration": {
      "type": "solid",
      "pattern": "herringbone",
      "size": "medium",
      "knotCategory": "some",
      "finish": "oiled",
      "bevel": "4v",
      "brushing": "brushed"
    },
    "language": "en",
    "customerName": "John Doe"
  }'

# Test quote endpoint
curl -X POST http://localhost:3000/api/send-quote-request \
  -H "Content-Type: application/json" \
  -d '{
    "configuration": {
      "type": "solid",
      "pattern": "herringbone",
      "size": "medium",
      "knotCategory": "some",
      "finish": "oiled",
      "bevel": "4v",
      "brushing": "brushed"
    },
    "language": "fr",
    "customerName": "Jean Dupont",
    "customerEmail": "jean@example.com",
    "customerPhone": "+33 1 23 45 67 89"
  }'
```

## 🎉 You're Done!

Your email system is now fully functional and will send beautiful, 
professional emails to **egjini17@gmail.com** whenever someone:
- Places an order
- Requests a quote

The emails include:
- ✅ Unique order/request numbers
- ✅ Complete configuration details
- ✅ Professional HTML design
- ✅ Bilingual support (EN/FR)
- ✅ Mobile-friendly layout
- ✅ **100% FREE** - No paid services!

---

**Need Help?**
- Nodemailer Docs: https://nodemailer.com/about/
- Gmail App Passwords: https://support.google.com/accounts/answer/185833
- Gmail Limits: https://support.google.com/mail/answer/22839
