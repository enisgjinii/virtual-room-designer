# Contact Form in Parquet Configurator

## What's New

A new **Contact Information** step has been added to the parquet configurator wizard, appearing as **Step 8 of 9** (before the final summary).

## Features

### Contact Form Fields

1. **Name** (Optional)
   - Icon: User icon
   - Placeholder: "John Smith" (EN) / "Marie Dubois" (FR)
   - Not required

2. **Email** (Required*)
   - Icon: Mail icon
   - Placeholder: "john@example.com" (EN) / "marie@exemple.fr" (FR)
   - Marked with red asterisk

3. **Phone Number** (Required*)
   - Icon: Phone icon
   - Placeholder: "+1 234 567 8900" (EN) / "+33 1 23 45 67 89" (FR)
   - Marked with red asterisk

**Note:** At least one of Email or Phone is required to proceed.

## User Flow

### Step 8: Contact Information
```
┌─────────────────────────────────────────┐
│  Contact Information                     │
│                                          │
│  Please provide your contact details    │
│  so we can reach you about your order.  │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │ 👤 Your Name (optional)            │ │
│  │ [                              ]   │ │
│  │                                    │ │
│  │ ✉️  Your Email *                   │ │
│  │ [                              ]   │ │
│  │                                    │ │
│  │ 📞 Your Phone Number *             │ │
│  │ [                              ]   │ │
│  │                                    │ │
│  │ * At least email or phone number   │ │
│  │   is required                      │ │
│  └────────────────────────────────────┘ │
│                                          │
│  [Previous]              [Next]          │
└─────────────────────────────────────────┘
```

### Step 9: Summary (Updated)
The summary now shows TWO sections:

1. **Your Configuration** - All parquet specifications
2. **Contact Information** - Name, email, and phone (if provided)

## Email Integration

When users submit an order or quote request, the contact information is automatically included in the email sent to your business:

### Order Email
- Shows customer email as a clickable mailto link
- Includes customer name in the greeting (if provided)

### Quote Request Email
- Displays a dedicated "Customer Contact Information" section
- Shows name, email (clickable), and phone number
- Makes it easy to respond to customer inquiries

## Validation

- Users cannot proceed to the summary without providing at least email OR phone
- Both fields can be filled for better contact options
- Name is completely optional

## Languages Supported

- **English**: Full translations for all labels and placeholders
- **French**: Complete French translations

## Technical Details

### New Files
- `components/ui/label.tsx` - Label component for form fields

### Modified Files
- `components/parquet-configurator.tsx` - Added contact step and form
- `lib/parquet-config.ts` - Added "contact" to CONFIGURATOR_STEPS
- `lib/translations.ts` - Added contact form translations (EN/FR)
- `lib/email-templates.ts` - Updated to display contact info
- `app/api/send-order/route.ts` - Passes contact info to email
- `app/api/send-quote-request/route.ts` - Passes contact info to email

### Dependencies Added
- `@radix-ui/react-label` - For accessible form labels

## Testing

To test the contact form:
1. Start the configurator
2. Complete steps 1-7 (type, pattern, size, knots, finish, bevel, brushing)
3. On step 8, enter contact information
4. View the summary on step 9
5. Submit order or quote request
6. Check email for contact information display
