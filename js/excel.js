/**
 * excel.js - Excel export using SheetJS (xlsx.js)
 */

/**
 * Export invoices to Excel file
 * @param {Array} invoices - Array of invoice objects
 */
export function exportInvoicesToExcel(invoices) {
  if (!invoices || !invoices.length) {
    console.error("No invoices provided for Excel export");
    return;
  }

  // Convert invoice data to worksheet format
  const worksheet = XLSX.utils.json_to_sheet(
    invoices.map((invoice) => {
      // Format dates
      const issuedDate = new Date(invoice.issuedAt);
      const dueDate = new Date(invoice.dueAt);

      return {
        "Invoice ID": invoice.id,
        "Client Name": invoice.client.name,
        "Client Email": invoice.client.email,
        "Client Address": invoice.client.address,
        Currency: invoice.currency,
        "Issue Date": issuedDate,
        "Due Date": dueDate,
        Subtotal: invoice.subtotal,
        "Tax Rate": invoice.taxRate,
        "Tax Amount": invoice.taxAmount,
        "Total Amount": invoice.total,
        Status: invoice.status,
        "Items Count": invoice.items.length,
      };
    })
  );

  // Set column widths
  const columnWidths = [
    { wch: 18 }, // Invoice ID
    { wch: 25 }, // Client Name
    { wch: 30 }, // Client Email
    { wch: 35 }, // Client Address
    { wch: 10 }, // Currency
    { wch: 12 }, // Issue Date
    { wch: 12 }, // Due Date
    { wch: 12 }, // Subtotal
    { wch: 10 }, // Tax Rate
    { wch: 12 }, // Tax Amount
    { wch: 14 }, // Total Amount
    { wch: 12 }, // Status
    { wch: 12 }, // Items Count
  ];

  worksheet["!cols"] = columnWidths;

  // Format date cells
  const issueDateRange = XLSX.utils.decode_range(worksheet["!ref"]);
  const dueDateRange = XLSX.utils.decode_range(worksheet["!ref"]);

  // Format dates and numbers
  for (let row = issueDateRange.s.r + 1; row <= issueDateRange.e.r; row++) {
    // Issue Date (column 5)
    const issueDateCell = XLSX.utils.encode_cell({ r: row, c: 5 });
    if (worksheet[issueDateCell] && worksheet[issueDateCell].v) {
      worksheet[issueDateCell].z = "yyyy-mm-dd";
    }

    // Due Date (column 6)
    const dueDateCell = XLSX.utils.encode_cell({ r: row, c: 6 });
    if (worksheet[dueDateCell] && worksheet[dueDateCell].v) {
      worksheet[dueDateCell].z = "yyyy-mm-dd";
    }

    // Format currency columns (7, 9, 10)
    [7, 9, 10].forEach((col) => {
      const cell = XLSX.utils.encode_cell({ r: row, c: col });
      if (worksheet[cell] && worksheet[cell].v) {
        worksheet[cell].z = "#,##0.00";
      }
    });

    // Format tax rate as percentage (column 8)
    const taxRateCell = XLSX.utils.encode_cell({ r: row, c: 8 });
    if (worksheet[taxRateCell] && worksheet[taxRateCell].v) {
      worksheet[taxRateCell].z = "0.00%";
      worksheet[taxRateCell].v = worksheet[taxRateCell].v * 100;
    }
  }

  // Create workbook and add worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");

  // Create detailed items worksheet
  const detailedItems = [];
  invoices.forEach((invoice) => {
    invoice.items.forEach((item) => {
      detailedItems.push({
        "Invoice ID": invoice.id,
        "Client Name": invoice.client.name,
        Description: item.description,
        Quantity: item.qty,
        "Unit Price": item.unitPrice,
        "Line Total": item.qty * item.unitPrice,
        Currency: invoice.currency,
      });
    });
  });

  if (detailedItems.length > 0) {
    const itemsWorksheet = XLSX.utils.json_to_sheet(detailedItems);

    // Set column widths for items worksheet
    const itemsColumnWidths = [
      { wch: 18 }, // Invoice ID
      { wch: 25 }, // Client Name
      { wch: 40 }, // Description
      { wch: 10 }, // Quantity
      { wch: 14 }, // Unit Price
      { wch: 14 }, // Line Total
      { wch: 10 }, // Currency
    ];

    itemsWorksheet["!cols"] = itemsColumnWidths;

    // Format currency columns
    const itemsRange = XLSX.utils.decode_range(itemsWorksheet["!ref"]);

    for (let row = itemsRange.s.r + 1; row <= itemsRange.e.r; row++) {
      // Format currency columns (4, 5)
      [4, 5].forEach((col) => {
        const cell = XLSX.utils.encode_cell({ r: row, c: col });
        if (itemsWorksheet[cell] && itemsWorksheet[cell].v) {
          itemsWorksheet[cell].z = "#,##0.00";
        }
      });
    }

    XLSX.utils.book_append_sheet(workbook, itemsWorksheet, "Invoice Items");
  }

  // Generate Excel file
  const fileName = `invoices-${new Date().toISOString().split("T")[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Export single invoice to Excel file
 * @param {Object} invoice - Invoice object
 */
export function exportSingleInvoiceToExcel(invoice) {
  if (!invoice) {
    console.error("No invoice provided for Excel export");
    return;
  }

  exportInvoicesToExcel([invoice]);
}
