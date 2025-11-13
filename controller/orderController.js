import { customers, items, orders, saveItems } from "../db/db.js";
import Order from "../model/order.js";

let cart = [];

export function loadDropdowns() {
  const customerSelect = $("#order-customer");
  customerSelect.empty().append(`<option value="">Select Customer</option>`);
  customers.forEach((c) => {
    customerSelect.append(`<option value="${c.id}">${c.name}</option>`);
  });

  const itemSelect = $("#order-item");
  itemSelect.empty().append(`<option value="">Select Item</option>`);
  items.forEach((i) => {
    itemSelect.append(`<option value="${i.code}">${i.name}</option>`);
  });
}

$("#order-item").on("change", function () {
  const code = $(this).val();
  const item = items.find((i) => i.code === code);
  if (item) {
    $("#order-item-price").val(item.price);
    $("#order-item-qtyOnHand").val(item.qty);
  } else {
    $("#order-item-price").val("");
    $("#order-item-qtyOnHand").val("");
  }
});

$("#btn-add-item").on("click", function () {
  const code = $("#order-item").val();
  const name = $("#order-item option:selected").text();
  const price = parseFloat($("#order-item-price").val());
  const qty = parseInt($("#order-item-qty").val());
  const qtyOnHand = parseInt($("#order-item-qtyOnHand").val());

  if (!code || isNaN(qty) || qty <= 0 || qty > qtyOnHand) {
    alert("Invalid item or quantity!");
    return;
  }

  const existing = cart.find((i) => i.code === code);
  if (existing) {
    if (existing.qty + qty > qtyOnHand) {
      alert("Cannot add more than available stock!");
      return;
    }
    existing.qty += qty;
    existing.total = existing.qty * price;
  } else {
    cart.push({ code, name, qty, price, total: qty * price });
  }

  renderCart();
  updateTotal();
  clearItemInputs();
});

function renderCart() {
  const tbody = $("#cart-table-body");
  tbody.empty();
  cart.forEach((c, index) => {
    tbody.append(`
      <tr>
        <td>${c.code}</td>
        <td>${c.name}</td>
        <td>${c.qty}</td>
        <td>${c.price.toFixed(2)}</td>
        <td>${c.total.toFixed(2)}</td>
        <td><button class="btn btn-danger btn-sm btn-remove" data-index="${index}">Remove</button></td>
      </tr>
    `);
  });
}

$(document).on("click", ".btn-remove", function () {
  const index = $(this).data("index");
  cart.splice(index, 1);
  renderCart();
  updateTotal();
});

function updateTotal() {
  const total = cart.reduce((sum, item) => sum + item.total, 0);
  $("#order-total").text(total.toFixed(2));
}

function clearItemInputs() {
  $("#order-item").val("");
  $("#order-item-price").val("");
  $("#order-item-qty").val("");
  $("#order-item-qtyOnHand").val("");
}

function generateOrderId() {
  let nextId = "O001";
  if (orders.length > 0) {
    const lastId = orders[orders.length - 1]._orderId;
    const num = parseInt(lastId.substring(1)) + 1;
    nextId = "O" + num.toString().padStart(3, "0");
  }
  $("#order-id").val(nextId);
}

function setCurrentDate() {
  const today = new Date().toISOString().split("T")[0];
  $("#order-date").val(today);
}
 
//place order
$("#btn-place-order").on("click", function () {
  if (cart.length === 0) {
    alert("Add items to cart first!");
    return;
  }

  const orderId = $("#order-id").val();
  const orderDate = $("#order-date").val();
  const customerId = $("#order-customer").val();

  if (!customerId) {
    alert("Select a customer!");
    return;
  }

  for (let c of cart) {
    const item = items.find((i) => i.code === c.code);
    if (!item || c.qty > item.qty) {
      alert(` Not enough stock for ${c.name}!`);
      return;
    }
  }

  cart.forEach((c) => {
    const item = items.find((i) => i.code === c.code);
    item.qty -= c.qty;
  });
  saveItems();

  const newOrder = new Order(orderId, orderDate, customerId, [...cart]);
  orders.push(newOrder);
  localStorage.setItem("orders", JSON.stringify(orders));

  alert(" Order placed successfully!");

  loadOrdersTable();

  resetOrderForm();

  updateDashboardCounts();
});

function resetOrderForm() {
  setCurrentDate();
  $("#order-customer").val("");
  $("#order-total").text("0.00");
  cart = [];
  renderCart();
  clearItemInputs();
  loadDropdowns();
  generateOrderId();
}

export function loadOrdersTable() {
  const tbody = $("#orders-table-body");
  tbody.empty();
  orders.forEach((o) => {
    let total = o._orderDetails.reduce((sum, d) => sum + d.total, 0);
    const customerName =
      customers.find((c) => c.id === o._customerId)?.name || o._customerId;
    tbody.append(`
      <tr>
        <td>${o._orderId}</td>
        <td>${o._orderDate}</td>
        <td>${customerName}</td>
        <td>${total.toFixed(2)}</td>
      </tr>
    `);
  });
}

export function updateDashboardCounts() {
  $("#total-customers").text(customers.length);
  $("#total-items").text(items.length);
  $("#total-orders").text(orders.length);
}

$(document).ready(() => {
  loadDropdowns();
  generateOrderId();
  setCurrentDate();
  loadOrdersTable();
  updateDashboardCounts();
});
