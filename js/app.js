/**
 * app.js - Main application logic for the invoice creator
 */

import { addInvoice, getInvoices } from "./storage.js";
import { generateInvoiceId } from "./id.js";
import { validateInvoice } from "./validation.js";
import { showToast, confirmDialog } from "./ui.js";
import { generateInvoiceHTML } from "./pdf.js";
import { generateInvoiceEmailTemplate } from "./email-template.js";

// EmailJS configuration
// Replace these with your actual EmailJS credentials
const EMAILJS_SERVICE_ID = "service_526me9r"; // e.g., 'gmail'
const EMAILJS_TEMPLATE_ID = "template_tqfqd3h"; // e.g., 'invoice_template'
const EMAILJS_PUBLIC_KEY = "TbfG24LoQ3oNJCdWO"; // e.g., 'user_abc123'

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

/**
 * Initialize the invoice form
 */
function initInvoiceForm() {
  // Set default date values
  const today = new Date();
  const dueDate = new Date(today);
  dueDate.setDate(today.getDate() + 7);

  document.getElementById("issueDate").value = formatDateForInput(today);
  document.getElementById("dueDate").value = formatDateForInput(dueDate);

  // Set default tax rate
  document.getElementById("taxRate").value = "12";

  // Add event listeners
  document
    .getElementById("addItemButton")
    .addEventListener("click", addNewItem);
  document
    .getElementById("invoiceForm")
    .addEventListener("submit", handleFormSubmit);
  document
    .getElementById("saveButton")
    .addEventListener("click", () => handleSaveInvoice(false));
  document
    .getElementById("saveAndSendButton")
    .addEventListener("click", () => handleSaveInvoice(true));
  document.getElementById("resetButton").addEventListener("click", resetForm);

  // Add listeners for calculation
  document
    .getElementById("itemsContainer")
    .addEventListener("input", recalculateTotals);
  document
    .getElementById("taxRate")
    .addEventListener("input", recalculateTotals);

  // Add initial item row
  addNewItem();
}

/**
 * Format date for input fields (YYYY-MM-DD)
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
function formatDateForInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Add a new line item row
 */
function addNewItem() {
  const itemsContainer = document.getElementById("itemsContainer");
  const newIndex = itemsContainer.children.length;

  const itemRow = document.createElement("div");
  itemRow.className = "item-row grid grid-cols-12 gap-2 mb-2";
  itemRow.dataset.index = newIndex;

  itemRow.innerHTML = `
    <div class="col-span-5">
      <input type="text" name="items[${newIndex}][description]" class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" placeholder="Description" required>
    </div>
    <div class="col-span-2">
      <input type="number" name="items[${newIndex}][qty]" class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" placeholder="Qty" value="1" min="1" step="1" required>
    </div>
    <div class="col-span-2">
      <input type="number" name="items[${newIndex}][unitPrice]" class="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" placeholder="Unit Price" min="0" step="0.01" required>
    </div>
    <div class="col-span-2">
      <div class="line-total w-full py-2 text-right font-medium">0.00</div>
    </div>
    <div class="col-span-1 flex items-center justify-center">
      <button type="button" class="remove-item-button text-red-500 hover:text-red-700">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  `;

  // Add remove event listener
  const removeButton = itemRow.querySelector(".remove-item-button");
  removeButton.addEventListener("click", function () {
    itemRow.remove();
    recalculateTotals();
  });

  // Add calculation event listeners
  const qtyInput = itemRow.querySelector('input[name^="items"][name$="[qty]"]');
  const priceInput = itemRow.querySelector(
    'input[name^="items"][name$="[unitPrice]"]'
  );

  qtyInput.addEventListener("input", recalculateLineTotal.bind(null, itemRow));
  priceInput.addEventListener(
    "input",
    recalculateLineTotal.bind(null, itemRow)
  );

  itemsContainer.appendChild(itemRow);
}

/**
 * Calculate the total for a single line item
 * @param {HTMLElement} itemRow - The row element
 */
function recalculateLineTotal(itemRow) {
  const qtyInput = itemRow.querySelector('input[name^="items"][name$="[qty]"]');
  const priceInput = itemRow.querySelector(
    'input[name^="items"][name$="[unitPrice]"]'
  );
  const lineTotalElement = itemRow.querySelector(".line-total");

  const qty = parseFloat(qtyInput.value) || 0;
  const price = parseFloat(priceInput.value) || 0;

  const total = qty * price;
  lineTotalElement.textContent = formatCurrency(total);
}

/**
 * Format currency value
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
  const currencySelect = document.getElementById("currency");
  const currency = currencySelect ? currencySelect.value : "PHP";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
}

/**
 * Recalculate all invoice totals
 */
function recalculateTotals() {
  const itemRows = document.querySelectorAll(".item-row");
  let subtotal = 0;

  // Calculate each line total and sum for subtotal
  itemRows.forEach((row) => {
    recalculateLineTotal(row);

    const qtyInput = row.querySelector('input[name^="items"][name$="[qty]"]');
    const priceInput = row.querySelector(
      'input[name^="items"][name$="[unitPrice]"]'
    );

    const qty = parseFloat(qtyInput.value) || 0;
    const price = parseFloat(priceInput.value) || 0;

    subtotal += qty * price;
  });

  // Calculate tax and total
  const taxRateInput = document.getElementById("taxRate");
  const taxRate = parseFloat(taxRateInput.value) / 100 || 0;

  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;

  // Update display
  document.getElementById("subtotalDisplay").textContent =
    formatCurrency(subtotal);
  document.getElementById("taxDisplay").textContent = formatCurrency(taxAmount);
  document.getElementById("totalDisplay").textContent = formatCurrency(total);
}

/**
 * Collect form data into invoice object
 * @returns {Object} Invoice data object
 */
function collectFormData() {
  // Client info
  const clientName = document.getElementById("clientName").value.trim();
  const clientEmail = document.getElementById("clientEmail").value.trim();
  const clientAddress = document.getElementById("clientAddress").value.trim();

  // Invoice meta
  const currency = document.getElementById("currency").value;
  const issuedAt = document.getElementById("issueDate").value;
  const dueAt = document.getElementById("dueDate").value;
  const taxRate =
    parseFloat(document.getElementById("taxRate").value) / 100 || 0;

  // Collect line items
  const items = [];
  const itemRows = document.querySelectorAll(".item-row");

  itemRows.forEach((row) => {
    const description = row
      .querySelector('input[name$="[description]"]')
      .value.trim();
    const qty =
      parseFloat(row.querySelector('input[name$="[qty]"]').value) || 0;
    const unitPrice =
      parseFloat(row.querySelector('input[name$="[unitPrice]"]').value) || 0;

    items.push({
      description,
      qty,
      unitPrice,
    });
  });

  // Calculate totals
  let subtotal = 0;
  items.forEach((item) => {
    subtotal += item.qty * item.unitPrice;
  });

  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;

  // Create invoice object
  return {
    id: "", // Will be set later
    client: {
      name: clientName,
      email: clientEmail,
      address: clientAddress,
    },
    items,
    currency,
    taxRate,
    subtotal,
    taxAmount,
    total,
    issuedAt,
    dueAt,
    status: "Pending",
  };
}

/**
 * Handle form submission
 * @param {Event} event - Form submit event
 */
function handleFormSubmit(event) {
  event.preventDefault();
  handleSaveInvoice(false);
}

/**
 * Save invoice to localStorage
 * @param {boolean} sendEmail - Whether to send email after saving
 */
function handleSaveInvoice(sendEmail = false) {
  try {
    // Collect form data
    const invoiceData = collectFormData();

    // Validate invoice data
    const validation = validateInvoice(invoiceData);
    if (!validation.isValid) {
      // Show error message
      const errorMessages = Object.values(validation.errors).join("<br>");
      showToast(errorMessages, "error", 5000);
      return;
    }

    // Generate invoice ID
    const existingInvoices = getInvoices();
    invoiceData.id = generateInvoiceId(existingInvoices);

    // Save invoice
    const saveResult = addInvoice(invoiceData);

    if (saveResult) {
      showToast(`Invoice ${invoiceData.id} saved successfully!`, "success");

      // Send email if requested
      if (sendEmail) {
        sendInvoiceEmail(invoiceData);
      }

      // Show success with dashboard link
      setTimeout(() => {
        showToast(
          `Invoice ${invoiceData.id} saved! <a href="dashboard.html" class="underline font-medium">Go to Dashboard</a>`,
          "success",
          8000
        );
      }, 500);
    } else {
      showToast("Error saving invoice. Please try again.", "error");
    }
  } catch (error) {
    console.error("Error saving invoice:", error);
    showToast(`Error: ${error.message}`, "error");
  }
}

/**
 * Send invoice via EmailJS
 * @param {Object} invoice - Invoice object
 */
function sendInvoiceEmail(invoice) {
  const emailContent = generateInvoiceEmailTemplate(invoice);

  // Prepare template parameters
  const templateParams = {
    to_name: invoice.client.name,
    to_email: invoice.client.email,
    invoice_id: invoice.id,
    invoice_amount: formatCurrency(invoice.total),
    due_date: new Date(invoice.dueAt).toLocaleDateString(),
    invoice_html: emailContent,
  }; // Show sending indicator
  showToast("Sending invoice email...", "info");

  // Send the email
  emailjs
    .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
    .then((response) => {
      console.log("Email sent:", response);
      showToast("Invoice sent to client email!", "success");
    })
    .catch((error) => {
      console.error("Email error:", error);
      showToast(
        `Failed to send email. <button id="retrySendEmail" class="underline font-medium ml-1">Retry</button>`,
        "error",
        10000
      );

      // Add retry button event listener
      setTimeout(() => {
        const retryButton = document.getElementById("retrySendEmail");
        if (retryButton) {
          retryButton.addEventListener("click", () =>
            sendInvoiceEmail(invoice)
          );
        }
      }, 100);
    });
}

/**
 * Reset form fields
 */
function resetForm() {
  confirmDialog(
    "Are you sure you want to reset the form? All unsaved data will be lost."
  ).then((confirmed) => {
    if (confirmed) {
      document.getElementById("invoiceForm").reset();

      // Clear items
      const itemsContainer = document.getElementById("itemsContainer");
      itemsContainer.innerHTML = "";

      // Re-initialize with defaults
      const today = new Date();
      const dueDate = new Date(today);
      dueDate.setDate(today.getDate() + 7);

      document.getElementById("issueDate").value = formatDateForInput(today);
      document.getElementById("dueDate").value = formatDateForInput(dueDate);
      document.getElementById("taxRate").value = "12";

      // Add one empty item
      addNewItem();

      // Recalculate totals
      recalculateTotals();

      showToast("Form has been reset", "info");
    }
  });
}

// Initialize form when DOM is loaded
document.addEventListener("DOMContentLoaded", initInvoiceForm);
