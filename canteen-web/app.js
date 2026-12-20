const API_BASE = "http://127.0.0.1:8000";

const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");
const refreshBtn = document.getElementById("refresh-btn");

const orderForm = document.getElementById("order-form");
const orderStatus = document.getElementById("order-status");
const itemSelect = document.getElementById("item-id");
const qtyInput = document.getElementById("quantity");
const estTotalEl = document.getElementById("est-total");

const menuBody = document.getElementById("menu-body");
const ordersBody = document.getElementById("orders-body");

let menuItems = [];

const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

function showStatus(el, message, isError = false) {
  el.textContent = message;
  el.classList.toggle("error", isError);
  if (message) {
    setTimeout(() => {
      if (el.textContent === message) el.textContent = "";
    }, 5000);
  }
}

// Tab switching
tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabBtns.forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });
    tabPanels.forEach((p) => {
      p.classList.toggle("active", p.dataset.panel === target);
    });
  });
});

// Update estimated total dynamically
function updateEstimate() {
  const selectedId = Number(itemSelect.value);
  const qty = Number(qtyInput.value) || 0;
  const item = menuItems.find((i) => i.item_id === selectedId);
  estTotalEl.textContent = item ? formatINR(item.price * qty) : "₹0.00";
}

itemSelect.addEventListener("change", updateEstimate);
qtyInput.addEventListener("input", updateEstimate);

// Load GET /menu
async function loadMenu() {
  try {
    const res = await fetch(`${API_BASE}/menu`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    menuItems = await res.json();

    if (!menuItems.length) {
      itemSelect.innerHTML = `<option value="">No items available</option>`;
      menuBody.innerHTML = `<tr><td colspan="4" class="empty-state">No menu items found.</td></tr>`;
      return;
    }

    // Populate dropdown
    itemSelect.innerHTML = menuItems
      .map(
        (i) =>
          `<option value="${i.item_id}">${i.item_name} — ${formatINR(i.price)} (${i.stock} left)</option>`
      )
      .join("");

    // Populate menu table
    menuBody.innerHTML = menuItems
      .map(
        (i) => `
        <tr>
          <td>#${i.item_id}</td>
          <td>${i.item_name}</td>
          <td class="num">${formatINR(i.price)}</td>
          <td class="num ${i.stock <= 5 ? "low-stock" : ""}">${i.stock}</td>
        </tr>
      `
      )
      .join("");

    updateEstimate();
  } catch (err) {
    itemSelect.innerHTML = `<option value="">Server offline</option>`;
    menuBody.innerHTML = `<tr><td colspan="4" class="empty-state">Unable to load menu. Is your Canteen API running?</td></tr>`;
    console.error("Menu error:", err);
  }
}

// Load GET /orders
async function loadOrders() {
  try {
    const res = await fetch(`${API_BASE}/orders`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const orders = await res.json();

    if (!orders.length) {
      ordersBody.innerHTML = `<tr><td colspan="5" class="empty-state">No orders placed yet.</td></tr>`;
      return;
    }

    ordersBody.innerHTML = orders
      .map(
        (o) => `
        <tr>
          <td>#${o.order_id}</td>
          <td>${o.student_id}</td>
          <td>${o.item_name}</td>
          <td class="num">${o.quantity}</td>
          <td class="num">${formatINR(o.total_price)}</td>
        </tr>
      `
      )
      .join("");
  } catch (err) {
    ordersBody.innerHTML = `<tr><td colspan="5" class="empty-state">Unable to load orders.</td></tr>`;
    console.error("Orders error:", err);
  }
}

// POST /orders
orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const student_id = document.getElementById("student-id").value.trim();
  const item_id = Number(itemSelect.value);
  const quantity = Number(qtyInput.value);

  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student_id, item_id, quantity }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Could not place order.");

    showStatus(orderStatus, data.Message || "Order placed successfully!");
    orderForm.reset();
    qtyInput.value = 1;
    await Promise.all([loadMenu(), loadOrders()]);
  } catch (err) {
    showStatus(orderStatus, err.message || "Error placing order.", true);
  }
});

refreshBtn.addEventListener("click", () => {
  loadMenu();
  loadOrders();
});

// Initial load
loadMenu();
loadOrders();