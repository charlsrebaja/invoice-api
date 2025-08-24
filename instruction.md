# One-Time Build Prompt — Invoice App (HTML + Tailwind + JS, Frontend-Only)

You are an expert frontend engineer and UX/UI designer. Build a **complete, ready-to-run frontend-only Invoice Management app** using **HTML5 + TailwindCSS (CDN) + Vanilla JavaScript (ES modules)** with **no backend**. Persist data in **localStorage**. Include **PDF export (html2pdf.js)**, **Excel export (SheetJS / xlsx.js)**, and **email sending via EmailJS**.

---

## ✅ Goal

Create a small app where an admin can:

1. Create an invoice (with multiple line items) and save it.
2. Automatically send the invoice to the client’s Gmail (via EmailJS).
3. View invoices on a dashboard (search/filter/sort).
4. Export a single invoice to **PDF** and the invoice list to **Excel**.

The output must be a **full project** with files and clean code, not just snippets.

---

## 🔧 Tech & Libraries

* **HTML5**, **TailwindCSS via CDN**: `<script src="https://cdn.tailwindcss.com"></script>`
* **Vanilla JS** (ES Modules) for app logic.
* **LocalStorage** for data persistence.
* **html2pdf.js** (PDF): `https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js`
* **SheetJS (xlsx.js)** (Excel): `https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js`
* **EmailJS SDK** (client-only email): `https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js`
* (Optional) **Day.js** for date formatting: `https://cdnjs.cloudflare.com/ajax/libs/dayjs/1.11.10/dayjs.min.js`

> Use CDN script tags inside the HTML files. Do **not** require a build step.

---

## 📁 Project Structure

```
invoice-app/
├─ index.html            # Invoice Creator (form)
├─ dashboard.html        # Invoice Dashboard (list + actions)
├─ /js/
│  ├─ storage.js         # CRUD to localStorage (get/set/list/delete)
│  ├─ id.js              # Invoice ID generator (INV-YYYYMMDD-####)
│  ├─ validation.js      # Form validators (required fields, email, numbers)
│  ├─ app.js             # Logic for index.html (create invoice, send email)
│  ├─ dashboard.js       # Logic for dashboard.html (render table, actions)
│  ├─ pdf.js             # html2pdf helpers (single invoice to PDF)
│  ├─ excel.js           # SheetJS helpers (table to Excel)
│  └─ ui.js              # Small UI helpers (toasts/modals)
└─ /assets/
   └─ logo.svg           # Placeholder brand logo
```

---

## 🧱 Data Model (localStorage)

Store all invoices under key `invoices` as an array of objects:

```json
{
  "id": "INV-20250825-0001",
  "client": {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "address": "123 River St, City"
  },
  "items": [
    { "description": "Design Work", "qty": 10, "unitPrice": 50 },
    { "description": "Hosting", "qty": 1, "unitPrice": 100 }
  ],
  "currency": "PHP",
  "taxRate": 0.12,
  "subtotal": 600,
  "taxAmount": 72,
  "total": 672,
  "issuedAt": "2025-08-25",
  "dueAt": "2025-09-01",
  "status": "Pending"   // Pending | Paid | Overdue
}
```

Implement helpers:

* `getInvoices()`, `saveInvoices(list)`, `addInvoice(invoice)`, `updateInvoice(invoice)`, `deleteInvoice(id)`

---

## 🧑‍💻 Pages & UX

### 1) `index.html` — Invoice Creator

* Header with logo + title.
* Form sections (Tailwind):

  * **Client Info**: name, email, address.
  * **Invoice Meta**: currency (default PHP), issue date (default today), due date (default +7 days), tax rate (default 12%).
  * **Line Items Table**: add/remove rows dynamically. Each row = description, qty, unit price, line total (auto-calc). Button: **+ Add Item**.
  * **Summary**: subtotal, tax amount, grand total (auto-calc on input).
* Buttons:

  * **Save Invoice** (validates, persists to localStorage)
  * **Save & Send to Email** (saves then calls EmailJS send)
  * **Reset Form**
* On successful save: toast/alert with link/button to **Go to Dashboard**.

### 2) `dashboard.html` — Invoice Dashboard

* Header with title + CTA to **Create New Invoice**.
* Controls: search (by client name/email/id), filters (status, date range), sort (date, total).
* Table columns: ID, Client, Total, Issued, Due, Status, Actions.
* Row actions: **View** (modal or new tab), **PDF**, **Excel (all rows)**, **Send Email**, **Delete**.
* Sticky footer or top-right buttons: **Export All to Excel**, **Mark as Paid** (bulk, optional).

---

## 🧮 Calculations & Validation

* Line total = `qty * unitPrice`.
* Subtotal = sum of line totals.
* Tax amount = `subtotal * taxRate`.
* Total = `subtotal + taxAmount`.
* Validate required fields: client name, valid email, at least 1 item with qty>0 & price≥0.
* Prevent negative values; coerce to numbers; show inline error messages.

---

## ✉️ Email Sending (EmailJS)

* In both HTML files, load EmailJS SDK via CDN and call `emailjs.init('PUBLIC_KEY')`.
* Put placeholders in `app.js`:

  * `EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID'`
  * `EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID'`
  * `EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY'`
* On **Save & Send** and Dashboard **Send Email** action:

  * Build a nice **HTML email body** with the invoice details (table of items + totals), company header, and due date.
  * Send to `client.email` using `emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)`.
  * Template params to include: invoice id, client name, totals, HTML content string.
* (Optional) If feasible with EmailJS config, attach PDF by generating a base64 string from `html2pdf` result; otherwise, just send the formatted HTML invoice in the email body.

---

## 🧾 PDF Export (html2pdf.js)

* `pdf.js` exports a function `downloadInvoicePDF(invoice)` that renders a **print-friendly invoice layout** (A4, margins, logo, totals) and triggers download as `invoice-<ID>.pdf`.
* Use a dedicated hidden container (or a separate view) for clean PDF layout (no buttons/controls).

---

## 📊 Excel Export (SheetJS)

* `excel.js` exports a function `exportInvoicesToExcel(invoices)` that converts the **dashboard table** (or JSON) to an Excel workbook named `invoices.xlsx`.
* Include headers and formats (ID, Client, Email, Subtotal, Tax, Total, Issued, Due, Status).

---

## 🧩 Reusability & Code Quality

* Use small, focused modules (`storage.js`, `validation.js`, `id.js`, etc.).
* No global variables leakage; wrap in IIFEs or modules.
* Add JSDoc comments for public functions.
* Tailwind utility classes for layout; maintain consistent spacing, rounded corners, and hover states.
* Mobile-first responsive design.

---

## 🔐 Edge Cases

* Duplicate invoice ID prevention.
* Large numbers and many line items (scrolling, totals accuracy).
* Empty states (no invoices yet) with a friendly call-to-action.
* LocalStorage quota errors (show a helpful message).
* Email send failure (show non-blocking error toast + retry option).

---

## 🧭 Acceptance Criteria (must pass)

1. Creating an invoice **updates localStorage** and shows success UI.
2. **Line item add/remove** works; totals auto-update.
3. **Save & Send** triggers EmailJS (user can plug in their keys and template).
4. **Dashboard** loads invoices from localStorage and supports search + filter + sort.
5. **PDF** download for a single invoice works and the PDF is cleanly formatted.
6. **Excel** export for the whole list works.
7. **Status** can be toggled (Pending/Paid/Overdue) and persists.
8. No console errors; code is organized and commented.

---

## ▶️ How to Run

* No build step. Just open `index.html` or `dashboard.html` in the browser.
* To test EmailJS, replace the placeholders with real `SERVICE_ID`, `TEMPLATE_ID`, `PUBLIC_KEY` in `app.js` and configure the template variables on EmailJS.

---

## ✍️ What to Output Now

Produce the **entire project** with:

1. `index.html` and `dashboard.html` (with Tailwind + CDN library script tags).
2. All JS files in `/js/` implementing the described behavior.
3. Minimal `assets/logo.svg` placeholder.
4. Clear comments where the developer should paste their EmailJS keys.
5. Sample seed data: include 2–3 example invoices on first run if localStorage is empty.
6. A short README section at the top of each HTML file (as an HTML comment) explaining setup.

**Do not skip any file. Do not use placeholders like “...” in code. Provide complete, copy-pasteable files.**
