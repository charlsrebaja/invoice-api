/**
 * validation.js - Form validators for the invoice app
 * Handles validation for required fields, email format, and number values
 */

/**
 * Validate if a field has a value
 * @param {string} value - Value to check
 * @returns {boolean} Whether the field has a value
 */
export function isRequired(value) {
  return (
    value !== null && value !== undefined && value.toString().trim() !== ""
  );
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Whether the email is valid
 */
export function isValidEmail(email) {
  if (!isRequired(email)) return false;

  // Simple regex for email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate if value is a positive number
 * @param {any} value - Value to check
 * @returns {boolean} Whether the value is a positive number
 */
export function isPositiveNumber(value) {
  if (!isRequired(value)) return false;

  const num = Number(value);
  return !isNaN(num) && num >= 0;
}

/**
 * Validate if value is a positive number greater than zero
 * @param {any} value - Value to check
 * @returns {boolean} Whether the value is a positive number greater than zero
 */
export function isPositiveNonZeroNumber(value) {
  if (!isRequired(value)) return false;

  const num = Number(value);
  return !isNaN(num) && num > 0;
}

/**
 * Validate a date string format (YYYY-MM-DD)
 * @param {string} dateStr - Date string
 * @returns {boolean} Whether the date format is valid
 */
export function isValidDate(dateStr) {
  if (!isRequired(dateStr)) return false;

  // Check format (YYYY-MM-DD)
  const pattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!pattern.test(dateStr)) return false;

  // Check if it's a valid date
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

/**
 * Validate invoice form data
 * @param {Object} invoice - Invoice data to validate
 * @returns {Object} Object with isValid flag and errors object
 */
export function validateInvoice(invoice) {
  const errors = {};

  // Client validation
  if (!isRequired(invoice.client?.name)) {
    errors.clientName = "Client name is required";
  }

  if (!isValidEmail(invoice.client?.email)) {
    errors.clientEmail = "Valid client email is required";
  }

  if (!isRequired(invoice.client?.address)) {
    errors.clientAddress = "Client address is required";
  }

  // Invoice meta validation
  if (!isRequired(invoice.currency)) {
    errors.currency = "Currency is required";
  }

  if (!isValidDate(invoice.issuedAt)) {
    errors.issuedAt = "Valid issue date is required";
  }

  if (!isValidDate(invoice.dueAt)) {
    errors.dueAt = "Valid due date is required";
  }

  if (!isPositiveNumber(invoice.taxRate)) {
    errors.taxRate = "Tax rate must be a positive number";
  }

  // Line items validation
  if (!invoice.items || invoice.items.length === 0) {
    errors.items = "At least one item is required";
  } else {
    let hasValidItem = false;

    invoice.items.forEach((item, index) => {
      const itemErrors = {};

      if (!isRequired(item.description)) {
        itemErrors.description = "Description is required";
      }

      if (!isPositiveNonZeroNumber(item.qty)) {
        itemErrors.qty = "Quantity must be greater than zero";
      }

      if (!isPositiveNumber(item.unitPrice)) {
        itemErrors.unitPrice = "Unit price must be a positive number";
      }

      // If item has no errors, it's valid
      if (Object.keys(itemErrors).length === 0) {
        hasValidItem = true;
      } else {
        if (!errors.itemErrors) errors.itemErrors = [];
        errors.itemErrors[index] = itemErrors;
      }
    });

    if (!hasValidItem) {
      errors.items = "At least one valid item is required";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
