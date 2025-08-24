# EmailJS Template Setup Guide

This guide will help you set up your EmailJS template to work with the invoice app.

## 1. Create an EmailJS Account

If you haven't already, sign up for an account at [EmailJS.com](https://www.emailjs.com/).

## 2. Set Up an Email Service

1. Go to the EmailJS dashboard
2. Click on "Email Services" in the left sidebar
3. Click "Add New Service"
4. Choose your email provider (Gmail, Outlook, etc.)
5. Follow the authentication steps
6. Note the **Service ID** for later

## 3. Create an Email Template

1. In the EmailJS dashboard, go to "Email Templates"
2. Click "Create New Template"
3. Give your template a name like "Invoice Template"
4. For the template content, use this basic structure:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Invoice {{invoice_id}}</title>
  </head>
  <body>
    {{{invoice_html}}}
  </body>
</html>
```

5. Note the **Template ID** for later

## 4. Template Variables

The app sends the following variables to your EmailJS template:

| Variable Name  | Description                          |
| -------------- | ------------------------------------ |
| to_name        | Client's name                        |
| to_email       | Client's email address               |
| invoice_id     | Invoice ID (e.g., INV-20250825-0001) |
| invoice_amount | Formatted total invoice amount       |
| due_date       | Formatted due date                   |
| invoice_html   | Complete HTML email content          |

## 5. Update Your App Configuration

In both `app.js` and `dashboard.js`, update these values with your EmailJS credentials:

```javascript
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID"; // e.g., 'service_abc123'
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID"; // e.g., 'template_xyz789'
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY"; // e.g., 'user_abc123def456'
```

## 6. Test Your Email Template

1. Create a test invoice
2. Click "Save & Send to Email"
3. Check the recipient's inbox

## 7. Troubleshooting

- If emails aren't sending, check the browser console for errors
- Verify your EmailJS credentials are correct
- Confirm your email service is properly configured in EmailJS
- Make sure you haven't exceeded your EmailJS plan limits
