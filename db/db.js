import Customer from "../model/customer.js";
import Item from "../model/item.js";
import Order from "../model/order.js";

export let customers =
  JSON.parse(localStorage.getItem("customers"))?.map(
    (c) => new Customer(c._id, c._name, c._address, c._phoneNumber)
  ) || [];

export function saveCustomers() {
  localStorage.setItem("customers", JSON.stringify(customers));
}

//=================================================================

export let items =
  JSON.parse(localStorage.getItem("items"))?.map(
    (i) => new Item(i._code, i._name, i._price, i._qty)
  ) || [];

export function saveItems() {
  localStorage.setItem("items", JSON.stringify(items));
}

//=================================================================

export let orders =
  JSON.parse(localStorage.getItem("orders"))?.map(
    (o) => new Order(o._orderId, o._orderDate, o._customerId, o._orderDetails)
  ) || [];

export function saveOrders() {
  localStorage.setItem("orders", JSON.stringify(orders));
}
