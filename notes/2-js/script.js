//node script.js
"use strict"; //Forces the use of strict syntax, semicolons and such ;

console.log("Hello, CS330!");
console.log('Hello Again');

let a = 35.5; //Scoped variable, will become global without 'let'
const c = "100"; //Constant variable, cannot be reassigned
console.log(a);
console.log(c);
console.log("The sum of a and c is " + a + c) // You can concatenate things in JavaScript, it won't crash. 35.5100
console.log(`The value of a is ${a}`); // Must be inclosed in text `` rather than quotes

if (a > c) {
    console.log("a is greater");
} else if (a < c) {
    console.log("b is greater");
} else {
    console.log("They are equal");
}
// If statements work like Java- Curly brackets and parenthesis around conditions.

while (a < 36) {
    console.log(a);
    a++;
}

for (let i = 0; i < 10; i++) { // Loops work like Java as well

}

for (let i = 0; ; i++) {
    if (i = 9) {
        console.log("and we are done");
        break; //Break to exist loops
    }
}

const groceries = ['milk', 'eggs', 'cheese', 4, a, null, , false]
console.log(groceries)
groceries[7] = true; // Constant lists can be updated, but not reassigned to a new thing. It does not prevent mutation.
groceries.pop(); //Removes and returns the last element of the array
groceries.push("yipee");
console.log(groceries)

for (let item in groceries) { // Returns the index of the array, not the value
    console.log(item);
}

for (let item of groceries) { // Returns the value of the array, not the index
    console.log(item);
}

groceries.sort(); //Sorts by unicode value, so numbers will come before letters. Null is treated as a string for sorting
console.log(groceries);

const numbers = [100, 2, 11, 3, 12345];
numbers.sort();
console.log(numbers) // Sorts by unicode value, so 100 comes before 2.
numbers.sort((n1, n2) => n1 - n2); // Called an 'Arrow Function'
console.log(numbers);

const dict = { "eggs": 4.99, "milk": 2.39, "cheese": "depends" };
for (let item in dict) { // Need to use 'in'. 'of' does not work with dictionaries
    console.log(item);
}


function myF(a, b) {
    console.log(a + b);
}

myF(2, 3); // 5
myF("two", "three"); // twothree
myF(true); // NaN


window.onload = function () {
    let greeting = document.querySelector("#greeting").textContent = "go home"
}