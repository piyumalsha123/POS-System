import { items, saveItems } from "../db/db.js";
import Item from "../model/item.js";
import { loadDropdowns } from "./orderController.js";

const generateItemCode = () => {
    let nextCode = "I001";
    if (items.length > 0) {
        const lastCode = items[items.length - 1].code;
        const num = parseInt(lastCode.substring(1)) + 1;
        nextCode = "I" + num.toString().padStart(3, "0");
    }
    return nextCode;
};

const cleanItemForm = () => {
    $("#item-code").val(generateItemCode());
    $("#item-name").val("");
    $("#item-price").val("");
    $("#item-qty").val("");
    $("#edit-item-index").val("");
    $("#btn-item-save").text("Save");
};

export const loadItemTable = () => {
    const tbody = $("#item-table-body");
    tbody.empty();

    if (items.length === 0) {
        tbody.append(`<tr><td colspan="5" class="text-center text-danger">No items found</td></tr>`);
        loadDropdowns();
        return;
    }

    items.forEach((item, index) => {
        tbody.append(`
            <tr>
                <td>${item.code}</td>
                <td>${item.name}</td>
                <td>${item.price.toFixed(2)}</td>
                <td>${item.qty}</td>
                <td>
                    <button class="btn btn-warning btn-item-edit" data-index="${index}">Edit</button>
                    <button class="btn btn-danger btn-item-delete" data-index="${index}">Delete</button>
                </td>
            </tr>
        `);
    });

    loadDropdowns();
};

$(document).on("click", ".btn-item-delete", function () {
    const index = $(this).data("index");
    if (confirm("Are you sure you want to delete this item?")) {
        items.splice(index, 1);
        saveItems(); 
        loadItemTable();
    }
});

$(document).on("click", ".btn-item-edit", function () {
    const index = $(this).data("index");
    const item = items[index];

    $("#item-modal-title").text("Edit Item");
    $("#item-code").val(item.code);
    $("#item-name").val(item.name);
    $("#item-price").val(item.price);
    $("#item-qty").val(item.qty);
    $("#edit-item-index").val(index);
    $("#btn-item-save").text("Update");

    const modalEl = document.getElementById("item-form-modal");
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
});

$("#btn-item-modal-open").click(() => {
    $("#item-modal-title").text("Add Item");
    cleanItemForm();

    const modalEl = document.getElementById("item-form-modal");
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
});

$("#btn-item-save").click((e) => {
    e.preventDefault();

    const code = $("#item-code").val().trim();
    const name = $("#item-name").val().trim();
    const price = parseFloat($("#item-price").val());
    const qty = parseInt($("#item-qty").val());
    const editIndex = $("#edit-item-index").val();

    if (!code || !name || isNaN(price) || isNaN(qty)) {
        alert("All fields are required and must be valid!");
        return;
    }

    const item = new Item(code, name, price, qty);

    if (editIndex === "") {
        items.push(item);
        alert(" Item added successfully!");
    } else {
        items[editIndex] = item;
        alert(" Item updated successfully!");
    }

    saveItems(); 
    loadItemTable();

    const modalEl = document.getElementById("item-form-modal");
    bootstrap.Modal.getInstance(modalEl).hide();
    cleanItemForm();
});

cleanItemForm();
loadItemTable();
