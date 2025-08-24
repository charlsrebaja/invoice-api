/**
 * dashboard.js - Logic for the invoice dashboard page
 */

import { getInvoices, updateInvoice, deleteInvoice } from "./storage.js";
import { showToast, confirmDialog, showInvoiceModal } from "./ui.js";
import { downloadInvoicePDF, generateInvoiceHTML } from "./pdf.js";
import { exportInvoicesToExcel, exportSingleInvoiceToExcel } from "./excel.js";
import { generateInvoiceEmailTemplate } from "./email-template.js";

// EmailJS configuration
// Replace these with your actual EmailJS credentials
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID"; // e.g., 'gmail'
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID"; // e.g., 'invoice_template'
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY"; // e.g., 'user_abc123'

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

// Store filtered invoices for export
let filteredInvoices = [];

/**
 * Initialize the dashboard
 */
function initDashboard() {
  // Load and render invoices
  refreshInvoiceTable();

  // Add event listeners
  document
    .getElementById("searchInput")
    .addEventListener("input", handleFilterChange);
  document
    .getElementById("statusFilter")
    .addEventListener("change", handleFilterChange);
  document
    .getElementById("startDateFilter")
    .addEventListener("change", handleFilterChange);
  document
    .getElementById("endDateFilter")
    .addEventListener("change", handleFilterChange);
  document
    .getElementById("sortBy")
    .addEventListener("change", handleFilterChange);

  document.getElementById("exportAllButton").addEventListener("click", () => {
    exportInvoicesToExcel(filteredInvoices);
  });

  // Initialize date filters with reasonable defaults
  const today = new Date();
  const oneMonthAgo = new Date(today);
  oneMonthAgo.setMonth(today.getMonth() - 1);

  document.getElementById("startDateFilter").value =
    formatDateForInput(oneMonthAgo);
  document.getElementById("endDateFilter").value = formatDateForInput(today);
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
 * Handle filter/sort changes
 */
function handleFilterChange() {
  refreshInvoiceTable();
}

/**
 * Filter and sort invoices based on current filter settings
 * @param {Array} invoices - Array of all invoices
 * @returns {Array} Filtered and sorted invoices
 */
function filterAndSortInvoices(invoices) {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase();
  const statusFilter = document.getElementById("statusFilter").value;
  const startDate = document.getElementById("startDateFilter").value;
  const endDate = document.getElementById("endDateFilter").value;
  const sortBy = document.getElementById("sortBy").value;

  // Filter invoices
  let filtered = invoices.filter((invoice) => {
    // Search term filter
    const matchesSearch =
      !searchTerm ||
      invoice.id.toLowerCase().includes(searchTerm) ||
      invoice.client.name.toLowerCase().includes(searchTerm) ||
      invoice.client.email.toLowerCase().includes(searchTerm);

    // Status filter
    const matchesStatus = !statusFilter || invoice.status === statusFilter;

    // Date range filter
    let matchesDateRange = true;
    if (startDate) {
      matchesDateRange = matchesDateRange && invoice.issuedAt >= startDate;
    }
    if (endDate) {
      matchesDateRange = matchesDateRange && invoice.issuedAt <= endDate;
    }

    return matchesSearch && matchesStatus && matchesDateRange;
  });

  // Sort invoices
  switch (sortBy) {
    case "date-asc":
      filtered.sort((a, b) => a.issuedAt.localeCompare(b.issuedAt));
      break;
    case "date-desc":
      filtered.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
      break;
    case "total-asc":
      filtered.sort((a, b) => a.total - b.total);
      break;
    case "total-desc":
      filtered.sort((a, b) => b.total - a.total);
      break;
    case "client":
      filtered.sort((a, b) => a.client.name.localeCompare(b.client.name));
      break;
    case "status":
      filtered.sort((a, b) => a.status.localeCompare(b.status));
      break;
    default:
      filtered.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)); // Default: newest first
  }

  return filtered;
}

/**
 * Refresh and render the invoice table
 */
function refreshInvoiceTable() {
  const invoices = getInvoices();
  filteredInvoices = filterAndSortInvoices(invoices);
  renderInvoiceTable(filteredInvoices);
  updateInvoiceCount(filteredInvoices.length, invoices.length);
}

/**
 * Update the invoice count display
 * @param {number} filteredCount - Number of filtered invoices
 * @param {number} totalCount - Total number of invoices
 */
function updateInvoiceCount(filteredCount, totalCount) {
  const countElement = document.getElementById("invoiceCount");
  countElement.textContent = `${filteredCount} of ${totalCount} invoices`;
}

/**
 * Format currency value
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount, currency = "PHP") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
}

/**
 * Format date for display
 * @param {string} dateString - Date string (YYYY-MM-DD)
 * @returns {string} Formatted date string
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Render the invoice table
 * @param {Array} invoices - Array of invoices to render
 */
function renderInvoiceTable(invoices) {
  const tableBody = document.getElementById("invoiceTableBody");
  tableBody.innerHTML = "";

  if (invoices.length === 0) {
    // Show empty state
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 text-center text-gray-500">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 mx-auto text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p class="font-medium">No invoices found</p>
          <p class="mt-1">Try adjusting your search or filter criteria</p>
          <a href="index.html" class="mt-3 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">Create New Invoice</a>
        </td>
      </tr>
    `;
    return;
  }

  // Render each invoice
  invoices.forEach((invoice) => {
    const row = document.createElement("tr");
    row.className = "hover:bg-gray-50";

    // Status badge style
    const getStatusBadge = (status) => {
      const styles = {
        Paid: "bg-green-100 text-green-800",
        Pending: "bg-yellow-100 text-yellow-800",
        Overdue: "bg-red-100 text-red-800",
      };
      return `<span class="px-2 py-1 rounded-full text-xs font-medium ${
        styles[status] || styles["Pending"]
      }">${status}</span>`;
    };

    // Populate row
    row.innerHTML = `
      <td class="px-4 py-3 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${invoice.id}</div>
      </td>
      <td class="px-4 py-3">
        <div class="text-sm font-medium text-gray-900">${
          invoice.client.name
        }</div>
        <div class="text-xs text-gray-500">${invoice.client.email}</div>
      </td>
      <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
        ${formatCurrency(invoice.total, invoice.currency)}
      </td>
      <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
        ${formatDate(invoice.issuedAt)}
      </td>
      <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
        ${formatDate(invoice.dueAt)}
      </td>
      <td class="px-4 py-3 whitespace-nowrap">
        ${getStatusBadge(invoice.status)}
      </td>
      <td class="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
        <div class="flex items-center justify-end space-x-2">
          <button data-action="view" class="text-blue-600 hover:text-blue-900" title="View Invoice">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
          <button data-action="pdf" class="text-red-600 hover:text-red-900" title="Download PDF">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9h4" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 13h4" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 17h4" />
            </svg>
          </button>
          <button data-action="excel" class="text-green-600 hover:text-green-900" title="Download Excel">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
          <button data-action="email" class="text-indigo-600 hover:text-indigo-900" title="Send Email">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </button>
          <button data-action="status" class="text-amber-600 hover:text-amber-900" title="Change Status">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button data-action="delete" class="text-red-600 hover:text-red-900" title="Delete Invoice">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    `;

    // Add event listeners for action buttons
    const buttons = row.querySelectorAll("button[data-action]");
    buttons.forEach((button) => {
      button.addEventListener("click", () =>
        handleInvoiceAction(button.dataset.action, invoice)
      );
    });

    tableBody.appendChild(row);
  });
}

/**
 * Handle invoice actions (view, pdf, excel, email, delete)
 * @param {string} action - Action to perform
 * @param {Object} invoice - Invoice object
 */
function handleInvoiceAction(action, invoice) {
  switch (action) {
    case "view":
      showInvoiceModal(invoice);
      break;

    case "pdf":
      downloadInvoicePDF(invoice);
      break;

    case "excel":
      exportSingleInvoiceToExcel(invoice);
      break;

    case "email":
      sendInvoiceEmail(invoice);
      break;

    case "status":
      showStatusChangeDialog(invoice);
      break;

    case "delete":
      confirmDialog(
        `Are you sure you want to delete invoice ${invoice.id}?`,
        "Delete Invoice"
      ).then((confirmed) => {
        if (confirmed) {
          deleteInvoice(invoice.id);
          refreshInvoiceTable();
          showToast(`Invoice ${invoice.id} has been deleted`, "info");
        }
      });
      break;
  }
}

/**
 * Show dialog to change invoice status
 * @param {Object} invoice - Invoice object
 */
function showStatusChangeDialog(invoice) {
  const content = document.createElement("div");
  content.className = "space-y-3";
  content.innerHTML = `
    <p class="text-gray-700">Change status for invoice ${invoice.id}</p>
    <div class="space-y-2">
      <div class="flex items-center">
        <input type="radio" id="status-pending" name="status" value="Pending" class="h-4 w-4 text-blue-600 focus:ring-blue-500" ${
          invoice.status === "Pending" ? "checked" : ""
        }>
        <label for="status-pending" class="ml-2 block text-sm text-gray-900">Pending</label>
      </div>
      <div class="flex items-center">
        <input type="radio" id="status-paid" name="status" value="Paid" class="h-4 w-4 text-blue-600 focus:ring-blue-500" ${
          invoice.status === "Paid" ? "checked" : ""
        }>
        <label for="status-paid" class="ml-2 block text-sm text-gray-900">Paid</label>
      </div>
      <div class="flex items-center">
        <input type="radio" id="status-overdue" name="status" value="Overdue" class="h-4 w-4 text-blue-600 focus:ring-blue-500" ${
          invoice.status === "Overdue" ? "checked" : ""
        }>
        <label for="status-overdue" class="ml-2 block text-sm text-gray-900">Overdue</label>
      </div>
    </div>
  `;

  showModal({
    title: "Change Invoice Status",
    content,
    buttons: [
      {
        text: "Cancel",
        type: "secondary",
      },
      {
        text: "Save",
        type: "primary",
        onClick: (modal) => {
          const statusValue = modal.element.querySelector(
            'input[name="status"]:checked'
          )?.value;
          if (statusValue) {
            // Update invoice status
            const updatedInvoice = { ...invoice, status: statusValue };
            updateInvoice(updatedInvoice);
            refreshInvoiceTable();
            modal.close();
            showToast(
              `Invoice ${invoice.id} status changed to ${statusValue}`,
              "success"
            );
          }
        },
      },
    ],
  });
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
    invoice_amount: formatCurrency(invoice.total, invoice.currency),
    due_date: new Date(invoice.dueAt).toLocaleDateString(),
    invoice_html: emailContent,
  };

  // Show sending indicator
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

// Initialize dashboard when DOM is loaded
document.addEventListener("DOMContentLoaded", initDashboard);
