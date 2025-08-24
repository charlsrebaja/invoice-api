/**
 * email-template.js - HTML email template for invoice emails
 */

/**
 * Generate HTML for invoice email
 * @param {Object} invoice - Invoice object
 * @returns {string} HTML for email
 */
export function generateInvoiceEmailTemplate(invoice) {
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: invoice.currency || "PHP",
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      Paid: "#047857",
      Pending: "#D97706",
      Overdue: "#DC2626",
    };
    return colors[status] || colors["Pending"];
  };

  // Generate HTML for email
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Invoice ${invoice.id}</title>
      <style type="text/css">
        body, html {
          margin: 0;
          padding: 0;
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
          line-height: 1.5;
          color: #333;
        }
        .email-container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
        }
        .email-header {
          background-color: #4F46E5;
          color: white;
          padding: 30px 20px;
          text-align: center;
        }
        .email-body {
          padding: 20px;
        }
        .invoice-summary {
          background-color: #F9FAFB;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .invoice-status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
          color: white;
          background-color: ${getStatusColor(invoice.status)};
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        table th {
          background-color: #F3F4F6;
          text-align: left;
          padding: 10px;
          font-size: 14px;
        }
        table td {
          padding: 10px;
          border-bottom: 1px solid #E5E7EB;
          font-size: 14px;
        }
        .text-right {
          text-align: right;
        }
        .subtotal-row {
          background-color: #F9FAFB;
        }
        .total-row {
          font-weight: bold;
          font-size: 16px;
        }
        .cta-button {
          display: inline-block;
          background-color: #4F46E5;
          color: white;
          padding: 12px 24px;
          text-decoration: none;
          border-radius: 6px;
          font-weight: bold;
          margin-top: 20px;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #E5E7EB;
          font-size: 12px;
          color: #6B7280;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <div class="email-header">
          <h1 style="margin: 0;">INVOICE</h1>
          <p style="margin: 10px 0 0;">${invoice.id}</p>
        </div>
        
        <div class="email-body">
          <p>Dear ${invoice.client.name},</p>
          
          <p>We hope this email finds you well. Please find your invoice details below.</p>
          
          <div class="invoice-summary">
            <table style="border: none; margin: 0;">
              <tr>
                <td style="border: none; padding: 5px 0; width: 50%;"><strong>Invoice Date:</strong></td>
                <td style="border: none; padding: 5px 0;">${formatDate(
                  invoice.issuedAt
                )}</td>
              </tr>
              <tr>
                <td style="border: none; padding: 5px 0;"><strong>Due Date:</strong></td>
                <td style="border: none; padding: 5px 0;">${formatDate(
                  invoice.dueAt
                )}</td>
              </tr>
              <tr>
                <td style="border: none; padding: 5px 0;"><strong>Status:</strong></td>
                <td style="border: none; padding: 5px 0;">
                  <span class="invoice-status">${invoice.status}</span>
                </td>
              </tr>
            </table>
          </div>
          
          <h3>Invoice Items</h3>
          
          <table>
            <thead>
              <tr>
                <th style="width: 50%;">Description</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items
                .map(
                  (item) => `
                <tr>
                  <td>${item.description}</td>
                  <td class="text-right">${item.qty}</td>
                  <td class="text-right">${formatCurrency(item.unitPrice)}</td>
                  <td class="text-right">${formatCurrency(
                    item.qty * item.unitPrice
                  )}</td>
                </tr>
              `
                )
                .join("")}
              
              <tr class="subtotal-row">
                <td colspan="2"></td>
                <td class="text-right"><strong>Subtotal:</strong></td>
                <td class="text-right">${formatCurrency(invoice.subtotal)}</td>
              </tr>
              <tr class="subtotal-row">
                <td colspan="2"></td>
                <td class="text-right"><strong>Tax (${
                  invoice.taxRate * 100
                }%):</strong></td>
                <td class="text-right">${formatCurrency(invoice.taxAmount)}</td>
              </tr>
              <tr class="total-row">
                <td colspan="2"></td>
                <td class="text-right"><strong>Total:</strong></td>
                <td class="text-right">${formatCurrency(invoice.total)}</td>
              </tr>
            </tbody>
          </table>
          
          <div style="margin-top: 30px;">
            <h3>Payment Details</h3>
            <p>Please make payment by the due date: <strong>${formatDate(
              invoice.dueAt
            )}</strong></p>
            
            <p>Payment Methods:</p>
            <ul>
              <li>Bank Transfer: Your Bank Account Details</li>
              <li>Credit Card: Payment Link (Coming Soon)</li>
              <li>Other payment options available upon request</li>
            </ul>
            
            <a href="#" class="cta-button">View Invoice Online</a>
          </div>
          
          <div class="footer">
            <p>If you have any questions about this invoice, please contact us at finance@yourcompany.com</p>
            <p>Your Company Name | Address | Phone Number</p>
            <p>&copy; ${new Date().getFullYear()} Your Company. All rights reserved.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
