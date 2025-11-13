import { customers, saveCustomers } from "../db/db.js";
import Customer from "../model/customer.js";
import { loadDropdowns } from "./orderController.js";

const generateCustomerId = () => {
  let nextId = "C001";
  if (customers.length > 0) {
    const lastId = customers[customers.length - 1].id;
    const num = parseInt(lastId.substring(1)) + 1;
    nextId = "C" + num.toString().padStart(3, "0");
  }
  return nextId;
};

const cleanForm = () => {
  $("#customer-id").val(generateCustomerId());
  $("#customer-name").val("");
  $("#customer-address").val("");
  $("#customer-phone").val("");
  $("#edit-index").val("");
  $("#btn-customer-save").text("Save");
};

const loadTable = () => {
  const tbody = $("#customer-table-body");
  tbody.empty();

  if (customers.length === 0) {
    tbody.append(`<tr><td colspan="5" class="text-center text-danger">No customers found</td></tr>`);
    return;
  }

  customers.forEach((customer, index) => {
    tbody.append(`
      <tr>
        <td>${customer.id}</td>
        <td>${customer.name}</td>
        <td>${customer.address}</td>
        <td>${customer.phoneNumber}</td>
        <td>
          <button class="btn btn-warning btn-edit" data-index="${index}">Edit</button>
          <button class="btn btn-danger btn-delete" data-index="${index}">Delete</button>
        </td>
      </tr>
    `);
  });
};

$(document).on("click", ".btn-delete", function () {
  const index = $(this).data("index");
  if (confirm("Are you sure you want to delete this customer?")) {
    customers.splice(index, 1);
    saveCustomers(); 
    loadTable();
    loadDropdowns();
  }
});

$(document).on("click", ".btn-edit", function () {
  const index = $(this).data("index");
  const customer = customers[index];

  $("#customer-modal-title").text("Edit Customer");
  $("#customer-id").val(customer.id);
  $("#customer-name").val(customer.name);
  $("#customer-address").val(customer.address);
  $("#customer-phone").val(customer.phoneNumber);
  $("#edit-index").val(index);
  $("#btn-customer-save").text("Update");

  const modalEl = document.getElementById("customer-form-modal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
});

$("#btn-customer-modal-open").click(() => {
  $("#customer-modal-title").text("Add Customer");
  cleanForm();
  const modalEl = document.getElementById("customer-form-modal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
});

$("#btn-customer-save").click((e) => {
  e.preventDefault();

  const id = $("#customer-id").val().trim();
  const name = $("#customer-name").val().trim();
  const address = $("#customer-address").val().trim();
  const phoneNumber = $("#customer-phone").val().trim();
  const editIndex = $("#edit-index").val();

  if (!id || !name || !address || !phoneNumber) {
    alert("All fields are required!");
    return;
  }

  const customer = new Customer(id, name, address, phoneNumber);

  if (editIndex === "") {
    customers.push(customer);
    alert(" Customer added successfully!");
  } else {
    customers[editIndex] = customer;
    alert(" Customer updated successfully!");
  }

  saveCustomers(); 
  loadTable();
  loadDropdowns();

  const modalEl = document.getElementById("customer-form-modal");
  const modal = bootstrap.Modal.getInstance(modalEl);
  modal.hide();
  cleanForm();
});

cleanForm();
loadTable();
