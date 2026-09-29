"use strict;";

var team = ["Aardvark", "Beaver", "Cheetah", "Dolphin", "Elephant", "Flamingo", "Giraffe", "Hippo"];
var priority = ["Low", "Normal", "Important", "Critical"];

/**
 * Add a new task to the list
 * 
 * Validate form, collect input values, and call `addRow` to add a new row to the table
 */
function addTask() {
    // TODO: Implement this function
    let vals = [];
    let failed = false;
    if (document.getElementById("title").value === "") {
        document.querySelector("#taskTitleText > p").classList.add("help", "is-danger");
        failed = true;
    }
    else {
        document.querySelector("#taskTitleText > p").classList.remove("is-danger");
    }
    if (document.getElementById("dueDate").value === "") {
        document.querySelector("#taskDueDate > p").classList.add("help", "is-danger");
        failed = true;
    }
    else {
        document.querySelector("#taskDueDate > p").classList.remove("is-danger");
    }
    if (failed) {
        return;
    }

    vals.push(document.getElementById("title").value);
    vals.push(document.getElementById("assignedTo").value);
    vals.push(document.getElementById("priority").value);
    vals.push(document.getElementById("dueDate").value);
    console.log(vals);

    addRow(vals, document.querySelector("#taskList > tbody"));
}

/**
 * Add a new row to the table
 * 
 * Add each value as a separate cell
 * The first cell must be a checkbox to mark a task complete
 * 
 * @param {string[]} valueList list of task attributes
 * @param {Object} parent DOM node to append to
 */
function addRow(valueList, parent) {
    // TODO: Implement this function
    let row = document.createElement("tr");
    let checkboxCell = document.createElement("td");
    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkboxCell.appendChild(checkbox);
    checkbox.addEventListener("change", function () {
        if (checkbox.checked) {
            setTimeout(function () {
                row.remove();
            }, 2000);
        }
    });
    row.appendChild(checkboxCell);
    for (let i = 0; i < valueList.length; i++) {
        let cell = document.createElement("td");
        cell.textContent = valueList[i];

        row.appendChild(cell);
    }

    if (valueList[2] === "Critical") {
        row.classList.add("critical");
    }
    else if (valueList[2] === "Important") {
        row.classList.add("important");
    }
    else if (valueList[2] === "Normal") {
        row.classList.add("normal");
    }
    else if (valueList[2] === "Low") {
        row.classList.add("low");
    }

    parent.appendChild(row);
}

/**
 * Remove a table row corresponding to the selected checkbox after a 2 second timeout
 * 
 */
function removeRow() {
    // TODO: Implement this function

    let rows = document.querySelectorAll("#taskList tbody tr");

    rows.forEach(row => {
        let checkbox = row.querySelector("input[type='checkbox']");

        if (checkbox.checked) {
            row.remove();
        }
    });
}

/**
 * Remove all table rows
 * 
 */
function selectAll() {
    console.log("Select all tasks");
    let rows = document.querySelectorAll("#taskList tbody tr");

    rows.forEach(row => {
        let checkbox = row.querySelector("input[type='checkbox']");

        checkbox.checked = true;
    });
    setTimeout(removeRow, 2000);
}

/**
 * Add options to the specified element
 * 
 * @param {string} selectId `select` element to populate
 * @param {string[]} sList array of options
 */
function populateSelect(selectId, sList) { //DONE
    // TODO: Implement this function
    let select = document.getElementById(selectId);
    for (let i = 0; i < sList.length; i++) {
        let option = document.createElement("option");
        option.value = sList[i];
        option.textContent = sList[i];
        select.appendChild(option);
    }
}

window.onload = function () {
    // Populate select elements automatically on page load
    populateSelect("assignedTo", team);
    populateSelect("priority", priority);
};
