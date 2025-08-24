/**
 * storage.js - CRUD operations for invoices in localStorage
 * Handles persistence and data management for the invoice app
 */

/**
 * Get all invoices from localStorage
 * @returns {Array} Array of invoice objects
 */
export function getInvoices() {
  try {
    const invoicesJson = localStorage.getItem("invoices");
    if (!invoicesJson) {
      // Initialize with sample data on first run
      const sampleInvoices = getSampleInvoices();
      saveInvoices(sampleInvoices);
      return sampleInvoices;
    }
    return JSON.parse(invoicesJson);
  } catch (error) {
    console.error("Error getting invoices from localStorage:", error);
    return [];
  }
}

/**
 * Save all invoices to localStorage
 * @param {Array} invoices - Array of invoice objects
 * @returns {boolean} Success status
 */
export function saveInvoices(invoices) {
  try {
    localStorage.setItem("invoices", JSON.stringify(invoices));
    return true;
  } catch (error) {
    console.error("Error saving invoices to localStorage:", error);
    // Handle localStorage quota errors
    if (error.name === "QuotaExceededError") {
      throw new Error(
        "Storage quota exceeded. Try clearing some old invoices."
      );
    }
    return false;
  }
}

/**
 * Add a new invoice to localStorage
 * @param {Object} invoice - Invoice object
 * @returns {boolean} Success status
 */
export function addInvoice(invoice) {
  try {
    const invoices = getInvoices();
    invoices.push(invoice);
    return saveInvoices(invoices);
  } catch (error) {
    console.error("Error adding invoice to localStorage:", error);
    return false;
  }
}

/**
 * Update an existing invoice in localStorage
 * @param {Object} updatedInvoice - Updated invoice object
 * @returns {boolean} Success status
 */
export function updateInvoice(updatedInvoice) {
  try {
    const invoices = getInvoices();
    const index = invoices.findIndex((inv) => inv.id === updatedInvoice.id);

    if (index === -1) {
      console.error("Invoice not found for update:", updatedInvoice.id);
      return false;
    }

    invoices[index] = updatedInvoice;
    return saveInvoices(invoices);
  } catch (error) {
    console.error("Error updating invoice:", error);
    return false;
  }
}

/**
 * Delete an invoice from localStorage
 * @param {string} id - Invoice ID to delete
 * @returns {boolean} Success status
 */
export function deleteInvoice(id) {
  try {
    const invoices = getInvoices();
    const filteredInvoices = invoices.filter((inv) => inv.id !== id);

    if (filteredInvoices.length === invoices.length) {
      console.error("Invoice not found for deletion:", id);
      return false;
    }

    return saveInvoices(filteredInvoices);
  } catch (error) {
    console.error("Error deleting invoice:", error);
    return false;
  }
}

/**
 * Get a single invoice by ID
 * @param {string} id - Invoice ID
 * @returns {Object|null} Invoice object or null if not found
 */
export function getInvoiceById(id) {
  try {
    const invoices = getInvoices();
    return invoices.find((inv) => inv.id === id) || null;
  } catch (error) {
    console.error("Error getting invoice by ID:", error);
    return null;
  }
}

/**
 * Generate sample invoices for first-time users
 * @returns {Array} Array of sample invoice objects
 */
function getSampleInvoices() {
  const today = new Date();
  const oneWeekLater = new Date(today);
  oneWeekLater.setDate(today.getDate() + 7);

  const formatDate = (date) => {
    return date.toISOString().split("T")[0]; // YYYY-MM-DD format
  };

  return [
    {
      id: "INV-20250815-0001",
      client: {
        name: "Jane Doe",
        email: "jane@example.com",
        address: "123 River St, Manila, Philippines",
      },
      items: [
        { description: "Website Design", qty: 1, unitPrice: 15000 },
        { description: "Hosting (Annual)", qty: 1, unitPrice: 5000 },
      ],
      currency: "PHP",
      taxRate: 0.12,
      subtotal: 20000,
      taxAmount: 2400,
      total: 22400,
      issuedAt: "2025-08-15",
      dueAt: "2025-08-22",
      status: "Paid",
    },
    {
      id: "INV-20250820-0002",
      client: {
        name: "John Smith",
        email: "john@example.com",
        address: "456 Ocean Ave, Cebu City, Philippines",
      },
      items: [
        { description: "Logo Design", qty: 1, unitPrice: 8000 },
        { description: "Business Cards", qty: 500, unitPrice: 10 },
        { description: "Brochure Design", qty: 1, unitPrice: 5000 },
      ],
      currency: "PHP",
      taxRate: 0.12,
      subtotal: 18000,
      taxAmount: 2160,
      total: 20160,
      issuedAt: "2025-08-20",
      dueAt: "2025-08-27",
      status: "Pending",
    },
    {
      id: "INV-20250801-0003",
      client: {
        name: "Tech Solutions Inc.",
        email: "accounts@techsolutions.example",
        address: "789 Mountain Blvd, Davao City, Philippines",
      },
      items: [
        { description: "IT Consulting", qty: 20, unitPrice: 1500 },
        { description: "Server Maintenance", qty: 1, unitPrice: 8000 },
      ],
      currency: "PHP",
      taxRate: 0.12,
      subtotal: 38000,
      taxAmount: 4560,
      total: 42560,
      issuedAt: "2025-08-01",
      dueAt: "2025-08-15",
      status: "Overdue",
    },
  ];
}
