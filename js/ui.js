/**
 * ui.js - UI helpers for the invoice app
 * Provides toast notifications and modal dialogs
 */

/**
 * Show a toast notification
 * @param {string} message - Message to display
 * @param {string} type - Toast type ('success', 'error', 'info', 'warning')
 * @param {number} duration - Duration in milliseconds
 */
export function showToast(message, type = "info", duration = 3000) {
  // Remove existing toast if any
  const existingToast = document.querySelector(".toast");
  if (existingToast) {
    existingToast.remove();
  }

  // Create toast element
  const toast = document.createElement("div");
  toast.className = `toast toast-${type} fixed bottom-4 right-4 px-6 py-4 rounded-lg text-white shadow-lg z-50 transform transition-all duration-300 ease-in-out`;

  // Set background color based on type
  const bgColors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
    warning: "bg-yellow-500",
  };
  toast.classList.add(bgColors[type] || bgColors.info);

  // Create message element
  const messageEl = document.createElement("p");
  messageEl.className = "font-medium";
  messageEl.textContent = message;
  toast.appendChild(messageEl);

  // Add to document
  document.body.appendChild(toast);

  // Show with animation
  setTimeout(() => {
    toast.classList.add("translate-y-0", "opacity-100");
    toast.classList.remove("translate-y-10", "opacity-0");
  }, 10);

  // Remove after duration
  setTimeout(() => {
    toast.classList.add("translate-y-10", "opacity-0");
    toast.classList.remove("translate-y-0", "opacity-100");

    // Remove from DOM after animation completes
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
}

/**
 * Create and show a modal dialog
 * @param {Object} options - Modal options
 * @param {string} options.title - Modal title
 * @param {string|HTMLElement} options.content - Modal content (string or HTML element)
 * @param {Array} options.buttons - Array of button configs {text, type, onClick}
 * @param {string} options.size - Modal size ('sm', 'md', 'lg', 'xl')
 * @returns {Object} Modal object with close method
 */
export function showModal({ title, content, buttons = [], size = "md" }) {
  // Create modal backdrop
  const backdrop = document.createElement("div");
  backdrop.className =
    "modal-backdrop fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center";

  // Create modal container
  const modal = document.createElement("div");
  modal.className = `modal bg-white rounded-lg shadow-xl overflow-hidden z-50 transform transition-all duration-300 ease-in-out opacity-0 scale-95`;

  // Set modal size
  const sizes = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  };
  modal.classList.add(sizes[size] || sizes.md);

  // Create modal header
  const header = document.createElement("div");
  header.className = "p-4 border-b bg-gray-50";

  const titleEl = document.createElement("h2");
  titleEl.className = "text-lg font-medium text-gray-900";
  titleEl.textContent = title;
  header.appendChild(titleEl);

  // Create modal body
  const body = document.createElement("div");
  body.className = "p-4 max-h-[70vh] overflow-y-auto";

  if (typeof content === "string") {
    body.innerHTML = content;
  } else {
    body.appendChild(content);
  }

  // Create modal footer
  const footer = document.createElement("div");
  footer.className = "p-4 border-t bg-gray-50 flex justify-end space-x-2";

  // Add buttons
  buttons.forEach((button) => {
    const btn = document.createElement("button");
    btn.textContent = button.text;

    // Button type/style
    const types = {
      primary: "bg-blue-600 hover:bg-blue-700 text-white",
      secondary: "bg-gray-200 hover:bg-gray-300 text-gray-800",
      danger: "bg-red-600 hover:bg-red-700 text-white",
      success: "bg-green-600 hover:bg-green-700 text-white",
    };

    btn.className = `px-4 py-2 rounded font-medium transition ${
      types[button.type] || types.secondary
    }`;

    // Add click handler
    btn.addEventListener("click", () => {
      if (button.onClick) {
        button.onClick(modalObj);
      } else {
        modalObj.close();
      }
    });

    footer.appendChild(btn);
  });

  // Add close button if no buttons specified
  if (buttons.length === 0) {
    const closeBtn = document.createElement("button");
    closeBtn.textContent = "Close";
    closeBtn.className =
      "px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded font-medium transition";
    closeBtn.addEventListener("click", () => modalObj.close());
    footer.appendChild(closeBtn);
  }

  // Assemble modal
  modal.appendChild(header);
  modal.appendChild(body);
  modal.appendChild(footer);
  backdrop.appendChild(modal);

  // Modal object with close method
  const modalObj = {
    element: modal,
    backdrop: backdrop,
    close: () => {
      // Hide with animation
      modal.classList.add("opacity-0", "scale-95");
      modal.classList.remove("opacity-100", "scale-100");

      // Remove from DOM after animation
      setTimeout(() => {
        backdrop.remove();
      }, 300);
    },
  };

  // Close on backdrop click
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      modalObj.close();
    }
  });

  // Add to document
  document.body.appendChild(backdrop);

  // Show with animation
  setTimeout(() => {
    modal.classList.add("opacity-100", "scale-100");
    modal.classList.remove("opacity-0", "scale-95");
  }, 10);

  return modalObj;
}

/**
 * Show a confirmation dialog
 * @param {string} message - Confirmation message
 * @param {string} title - Dialog title
 * @returns {Promise<boolean>} Promise resolving to user's choice
 */
export function confirmDialog(message, title = "Confirm") {
  return new Promise((resolve) => {
    showModal({
      title,
      content: `<p class="text-gray-700">${message}</p>`,
      buttons: [
        {
          text: "Cancel",
          type: "secondary",
          onClick: () => resolve(false),
        },
        {
          text: "Confirm",
          type: "primary",
          onClick: () => resolve(true),
        },
      ],
    });
  });
}

/**
 * Show a view-only invoice modal
 * @param {Object} invoice - Invoice object
 */
export function showInvoiceModal(invoice) {
  if (!invoice) return;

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

  // Create content HTML
  const content = `
    <div class="space-y-4">
      <!-- Header -->
      <div class="flex justify-between items-start">
        <div>
          <h2 class="text-xl font-bold text-gray-800">${invoice.id}</h2>
          <p class="text-gray-500">Issued: ${formatDate(invoice.issuedAt)}</p>
          <p class="text-gray-500">Due: ${formatDate(invoice.dueAt)}</p>
          <div class="mt-1">${getStatusBadge(invoice.status)}</div>
        </div>
      </div>
      
      <!-- Client Info -->
      <div class="border p-3 rounded-md bg-gray-50">
        <h3 class="font-medium mb-2">Bill To:</h3>
        <p class="font-semibold">${invoice.client.name}</p>
        <p>${invoice.client.email}</p>
        <p>${invoice.client.address}</p>
      </div>
      
      <!-- Items Table -->
      <div class="overflow-x-auto">
        <table class="min-w-full border border-gray-200 rounded-md">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
              <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price</th>
              <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            ${invoice.items
              .map(
                (item) => `
              <tr>
                <td class="px-4 py-2 whitespace-normal">${item.description}</td>
                <td class="px-4 py-2 text-right">${item.qty}</td>
                <td class="px-4 py-2 text-right">${formatCurrency(
                  item.unitPrice
                )}</td>
                <td class="px-4 py-2 text-right">${formatCurrency(
                  item.qty * item.unitPrice
                )}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      
      <!-- Summary -->
      <div class="border-t border-gray-200 pt-2 space-y-1">
        <div class="flex justify-between">
          <span class="font-medium">Subtotal:</span>
          <span>${formatCurrency(invoice.subtotal)}</span>
        </div>
        <div class="flex justify-between">
          <span class="font-medium">Tax (${invoice.taxRate * 100}%):</span>
          <span>${formatCurrency(invoice.taxAmount)}</span>
        </div>
        <div class="flex justify-between text-lg font-bold">
          <span>Total:</span>
          <span>${formatCurrency(invoice.total)}</span>
        </div>
      </div>
    </div>
  `;

  showModal({
    title: `Invoice ${invoice.id}`,
    content,
    size: "lg",
    buttons: [
      {
        text: "Close",
        type: "secondary",
      },
    ],
  });
}
