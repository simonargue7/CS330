/* jshint esversion: 8 */
/* jshint browser: true */
'use strict';

var outputScreen;
var clearOnEntry;
let expression = "";
let output = document.querySelector("#result");


/**
 * Display a digit on the `outputScreen`
 * 
 * @param {number} digit digit to add or display on the `outputScreen`
 */
function enterDigit(digit) {
    expression += digit;
    output.innerHTML = expression;
    console.log(expression);
}


/**
 * Clear `outputScreen` and set value to 0
 */
function clear_screen() {
    expression = "";
    output.innerHTML = 0;
    console.log(expression);
}


/**
 * Evaluate the expression and display its result or *ERROR*
 */
function eval_expr() {
    if (expression.length == 0) {
        output.innerHTML = 0;
        return;
    }
    let parts = expression.split(" ");
    expression = "";

    for (let i = 0; i < parts.length; i++) {
        if (parts[i] == "*" || parts[i] == "/" || parts[i] == "+" || parts[i] == "-") {
            if (parts[i + 1] == "") {
                output.innerHTML = "ERROR";
                return;
            }
        }
    }

    for (let i = 0; i < parts.length; i++) {
        if (parts[i] === "*" || parts[i] === "/") {
            let num1 = parseFloat(parts[i - 1]);

            let num2 = parseFloat(parts[i + 1]);
            let result;

            if (parts[i] === "*") {
                result = num1 * num2;
            } else {
                if (num2 == 0) {
                    output.innerHTML = "Infinity";
                    return;
                }
                result = num1 / num2;
            }

            parts.splice(i - 1, 3, result.toString());

            i -= 2;
        }
    }

    console.log(parts);

    let result = parseFloat(parts[0]);

    for (let i = 1; i < parts.length; i += 2) {
        let operator = parts[i];
        let num2 = parseFloat(parts[i + 1]);

        if (operator === "+") {
            result += num2;
        } else if (operator === "-") {
            result -= num2;
        }
    }

    if (result.toString().length > 5) {
        console.log(result.length)
        result = result.toExponential(2);
    }
    output.innerHTML = result;
    console.log("Result: " + result);
}


/**
 * Display an operation on the `outputScreen`
 * 
 * @param {string} operation to add to the expression
 */
function enterOp(operation) {
    expression += operation;
    output.innerHTML = expression;
    console.log(expression);
}


window.onload = function () {
    outputScreen = document.querySelector("#result");
    clearOnEntry = true;
};
