/**
 * id.js - Invoice ID generator
 * Format: INV-YYYYMMDD-####
 */

/**
 * Generate a new invoice ID in format INV-YYYYMMDD-####
 * @param {Array} existingInvoices - List of existing invoices to check for duplicates
 * @returns {string} New unique invoice ID
 */
export function generateInvoiceId(existingInvoices = []) {
  // Get current date in YYYYMMDD format
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const dateStr = `${year}${month}${day}`;

  // Find the highest sequence number for today
  let maxSequence = 0;
  const todayPrefix = `INV-${dateStr}-`;

  existingInvoices.forEach((invoice) => {
    if (invoice.id && invoice.id.startsWith(todayPrefix)) {
      const sequenceStr = invoice.id.substring(todayPrefix.length);
      const sequence = parseInt(sequenceStr, 10);
      if (!isNaN(sequence) && sequence > maxSequence) {
        maxSequence = sequence;
      }
    }
  });

  // Create new ID with incremented sequence number
  const nextSequence = maxSequence + 1;
  const sequenceStr = String(nextSequence).padStart(4, "0");
  return `INV-${dateStr}-${sequenceStr}`;
}

/**
 * Check if an invoice ID is valid
 * @param {string} id - Invoice ID to validate
 * @returns {boolean} Whether the ID is valid
 */
export function isValidInvoiceId(id) {
  // Regex pattern for INV-YYYYMMDD-#### format
  const pattern = /^INV-\d{8}-\d{4}$/;
  return pattern.test(id);
}

/**
 * Extract date from invoice ID
 * @param {string} id - Invoice ID
 * @returns {string|null} Date in YYYY-MM-DD format or null if invalid
 */
export function getDateFromInvoiceId(id) {
  if (!isValidInvoiceId(id)) {
    return null;
  }

  // Extract YYYYMMDD from the ID
  const dateStr = id.split("-")[1];
  if (!dateStr || dateStr.length !== 8) {
    return null;
  }

  // Format as YYYY-MM-DD
  const year = dateStr.substring(0, 4);
  const month = dateStr.substring(4, 6);
  const day = dateStr.substring(6, 8);

  return `${year}-${month}-${day}`;
}
