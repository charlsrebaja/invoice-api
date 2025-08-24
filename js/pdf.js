/**
 * pdf.js - PDF export using html2pdf.js
 */

/**
 * Generate and download an invoice as PDF
 * @param {Object} invoice - Invoice object to export
 */
export function downloadInvoicePDF(invoice) {
  if (!invoice) {
    console.error("No invoice provided for PDF download");
    return;
  }

  // Create a container for the PDF content
  const container = document.createElement("div");
  container.id = "pdf-container";
  container.style.width = "210mm"; // A4 width
  container.style.padding = "15mm";
  container.style.position = "absolute";
  container.style.left = "-9999px";
  container.style.top = "-9999px";
  document.body.appendChild(container);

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

  // Status badge style
  const getStatusStyle = (status) => {
    const styles = {
      Paid: "color: #047857; background-color: #D1FAE5;",
      Pending: "color: #92400E; background-color: #FEF3C7;",
      Overdue: "color: #B91C1C; background-color: #FEE2E2;",
    };
    return styles[status] || styles["Pending"];
  };

  // Create the PDF content HTML
  container.innerHTML = `
    <div style="font-family: Arial, sans-serif; color: #333;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
        <div>
          <img src="./assets/logo.svg" alt="Company Logo" style="height: 40px; margin-bottom: 10px;">
          <h1 style="font-size: 24px; margin: 0;">INVOICE</h1>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 18px; font-weight: bold;">${invoice.id}</div>
          <div style="font-size: 12px; margin-top: 4px;">
            <div>Date: ${formatDate(invoice.issuedAt)}</div>
            <div>Due: ${formatDate(invoice.dueAt)}</div>
          </div>
          <div style="margin-top: 8px; padding: 4px 8px; border-radius: 12px; display: inline-block; font-size: 12px; font-weight: bold; ${getStatusStyle(
            invoice.status
          )}">
            ${invoice.status}
          </div>
        </div>
      </div>
      
      <!-- Client & Company Info -->
      <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
        <div>
          <div style="font-size: 12px; color: #6B7280; margin-bottom: 4px;">Bill To:</div>
          <div style="font-weight: bold;">${invoice.client.name}</div>
          <div>${invoice.client.email}</div>
          <div style="max-width: 200px;">${invoice.client.address}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 12px; color: #6B7280; margin-bottom: 4px;">From:</div>
          <div style="font-weight: bold;">Your Company Name</div>
          <div>company@example.com</div>
          <div>123 Business Street, City</div>
        </div>
      </div>
      
      <!-- Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="background-color: #F3F4F6;">
            <th style="text-align: left; padding: 8px; border-bottom: 1px solid #E5E7EB;">Description</th>
            <th style="text-align: right; padding: 8px; border-bottom: 1px solid #E5E7EB;">Qty</th>
            <th style="text-align: right; padding: 8px; border-bottom: 1px solid #E5E7EB;">Unit Price</th>
            <th style="text-align: right; padding: 8px; border-bottom: 1px solid #E5E7EB;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${invoice.items
            .map(
              (item) => `
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #E5E7EB;">${
                item.description
              }</td>
              <td style="text-align: right; padding: 8px; border-bottom: 1px solid #E5E7EB;">${
                item.qty
              }</td>
              <td style="text-align: right; padding: 8px; border-bottom: 1px solid #E5E7EB;">${formatCurrency(
                item.unitPrice
              )}</td>
              <td style="text-align: right; padding: 8px; border-bottom: 1px solid #E5E7EB;">${formatCurrency(
                item.qty * item.unitPrice
              )}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
      
      <!-- Summary -->
      <div style="width: 300px; margin-left: auto;">
        <div style="display: flex; justify-content: space-between; padding: 4px 0;">
          <div>Subtotal:</div>
          <div style="font-weight: 500;">${formatCurrency(
            invoice.subtotal
          )}</div>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #E5E7EB;">
          <div>Tax (${invoice.taxRate * 100}%):</div>
          <div style="font-weight: 500;">${formatCurrency(
            invoice.taxAmount
          )}</div>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; font-weight: bold; font-size: 16px;">
          <div>Total:</div>
          <div>${formatCurrency(invoice.total)}</div>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-size: 12px;">
        <div>Thank you for your business!</div>
        <div style="margin-top: 4px;">For questions, contact finance@yourcompany.com</div>
      </div>
    </div>
  `;

  // Configure html2pdf options
  const options = {
    margin: 0,
    filename: `invoice-${invoice.id}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  };

  // Generate PDF
  html2pdf()
    .from(container)
    .set(options)
    .save()
    .then(() => {
      // Remove the temporary container
      setTimeout(() => {
        document.body.removeChild(container);
      }, 100);
    })
    .catch((err) => {
      console.error("Error generating PDF:", err);
      document.body.removeChild(container);
    });
}

/**
 * Generate invoice HTML for email
 * @param {Object} invoice - Invoice object
 * @returns {string} HTML for email
 */
export function generateInvoiceHTML(invoice) {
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

  // Generate HTML for email
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; padding: 20px 0; background-color: #f9fafb; margin-bottom: 20px;">
        <h1 style="margin: 0; color: #1f2937;">INVOICE ${invoice.id}</h1>
        <p style="color: #6b7280; margin: 8px 0 0;">Due: ${formatDate(
          invoice.dueAt
        )}</p>
      </div>
      
      <div style="margin-bottom: 20px;">
        <p>Dear ${invoice.client.name},</p>
        <p>Please find attached your invoice with details below. Thank you for your business!</p>
      </div>
      
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; margin-bottom: 20px;">
        <div style="padding: 15px; background-color: #f9fafb; border-bottom: 1px solid #e5e7eb;">
          <strong>Bill To:</strong><br>
          ${invoice.client.name}<br>
          ${invoice.client.email}<br>
          ${invoice.client.address}
        </div>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <thead>
            <tr style="background-color: #f3f4f6;">
              <th style="text-align: left; padding: 10px; border-bottom: 1px solid #e5e7eb;">Description</th>
              <th style="text-align: right; padding: 10px; border-bottom: 1px solid #e5e7eb;">Qty</th>
              <th style="text-align: right; padding: 10px; border-bottom: 1px solid #e5e7eb;">Unit Price</th>
              <th style="text-align: right; padding: 10px; border-bottom: 1px solid #e5e7eb;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items
              .map(
                (item) => `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">${
                  item.description
                }</td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #e5e7eb;">${
                  item.qty
                }</td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #e5e7eb;">${formatCurrency(
                  item.unitPrice
                )}</td>
                <td style="text-align: right; padding: 10px; border-bottom: 1px solid #e5e7eb;">${formatCurrency(
                  item.qty * item.unitPrice
                )}</td>
              </tr>
            `
              )
              .join("")}
            
            <tr>
              <td colspan="2" style="padding: 10px;"></td>
              <td style="text-align: right; padding: 10px; font-weight: bold;">Subtotal:</td>
              <td style="text-align: right; padding: 10px;">${formatCurrency(
                invoice.subtotal
              )}</td>
            </tr>
            <tr>
              <td colspan="2" style="padding: 10px;"></td>
              <td style="text-align: right; padding: 10px; font-weight: bold;">Tax (${
                invoice.taxRate * 100
              }%):</td>
              <td style="text-align: right; padding: 10px;">${formatCurrency(
                invoice.taxAmount
              )}</td>
            </tr>
            <tr style="background-color: #f9fafb;">
              <td colspan="2" style="padding: 10px;"></td>
              <td style="text-align: right; padding: 10px; font-weight: bold;">Total:</td>
              <td style="text-align: right; padding: 10px; font-weight: bold;">${formatCurrency(
                invoice.total
              )}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div style="margin-top: 20px; font-size: 14px; color: #6b7280;">
        <p><strong>Payment Terms:</strong> Due by ${formatDate(
          invoice.dueAt
        )}</p>
        <p>If you have any questions about this invoice, please contact us at finance@yourcompany.com</p>
      </div>
      
      <div style="margin-top: 30px; text-align: center; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af;">
        <p>This is an automatically generated invoice.</p>
      </div>
    </div>
  `;
}
