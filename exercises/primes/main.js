"use strict";

/**
 * Greet user by name
 *
 * @param {string} name visitor's name
 * @param {string} selector element to use for display
 */
function greet(name, selector) {
  let greeting = document.querySelector(selector);
  greeting.textContent = `Hello, ${name}`;

}

/**
 * Check if a number is prime
 *
 * @param {number} number number to check
 * @return {boolean} result of the check
 */
function isPrime(number) {
  if (number <= 1) return false;
  if (number === 2) return true;
  if (number % 2 === 0) return false;
  const boundary = Math.sqrt(number);
  for (let i = 3; i <= boundary; i += 2) {
    if (number % i === 0) return false;
  }

  return true;
}

/**
 * Print whether a number is prime
 *
 * @param {number} number number to check
 * @param {string} selector element to use for display
 */
function printNumberInfo(number, selector) {
  if (isPrime(number)) {
    document.querySelector(selector).textContent = `${number} is a prime number`;
  } else {
    document.querySelector(selector).textContent = `${number} is not a prime number`;
  }
}

/**
 * Generate an array of prime numbers
 *
 * @param {number} number number of primes to generate
 * @return {number[]} an array of `number` prime numbers
 */
function getNPrimes(number) {
  const count = Math.max(0, Math.floor(number));
  const primes = [];
  let candidate = 2;

  while (primes.length < count) {
    if (isPrime(candidate)) {
      primes.push(candidate);
    }
    candidate++;
  }

  return primes;
}

/**
 * Print a table of prime numbers
 *
 * @param {number} number number of primes to display
 * @param {string} selector element to use for display
 */
function printNPrimes(number, selector) {
  let nPrimes = getNPrimes(number);
  let table = document.querySelector(selector);
  let thead = table.querySelector("thead");
  let tbody = table.querySelector("tbody");

  let headerRow = thead.insertRow();

  for (let i = 1; i <= 10; i++) {
    let cell = document.createElement("th");
    cell.textContent = i;
    headerRow.appendChild(cell);
  }

  for (let i = 0; i < nPrimes.length; i++) {
    if (i % 10 === 0) {
      var row = tbody.insertRow();
    }

    let cell = row.insertCell();
    cell.textContent = nPrimes[i];
  }
}


/**
 * Display warning about missing URL query parameters
 *
 * @param {Object} urlParams URL parameters
 * @param {string} selector element to use for display
 */
function displayWarnings(urlParams, selector) {
  let name = urlParams.get("name");
  let number = urlParams.get("number");
  let warnings = document.querySelector(selector);

  if (name === null) {
    warnings.innerHTML = "You did not provide any name, using student";
    name = "student";
    warnings.hidden = false;
  }

  if (number === null) {
    warnings.innerHTML += "<br>You did not provide any number, using 330";
    number = 330;
    warnings.hidden = false;
  }

  return { name, number };
}

window.onload = function () {
  const urlParams = new URLSearchParams(window.location.search);
  let name = urlParams.get("name");
  let number = urlParams.get("number");

  const updatedValues = displayWarnings(urlParams, "#warnings");

  if (name === null) name = updatedValues.name;
  if (number === null) number = updatedValues.number;

  greet(name, "#greeting");
  printNumberInfo(Number(number), "#numberInfo");
  printNPrimes(Number(number), "table#nPrimes");
};

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM fully loaded and parsed");
  (document.querySelectorAll(".notification .delete") || []).forEach(
    ($delete) => {
      const $notification = $delete.parentNode;

      $delete.addEventListener("click", () => {
        $notification.parentNode.removeChild($notification);
      });
    }
  );
});

module.exports.isPrime = isPrime;
module.exports.getNPrimes = getNPrimes;
