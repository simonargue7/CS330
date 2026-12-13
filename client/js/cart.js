// Final Project
// 12/13/2026
// cart.js


// If we are on Render, use the Render URL. Otherwise, use localhost.
const isProduction = window.location.hostname.includes("onrender.com");
const API_BASE_URL = isProduction
    ? "https://your-render-backend-url.onrender.com"  //need to change to our render url!
    : "http://127.0.0.1:5000";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("cart-container");

    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include' // Sends the session cookie
        });

        // If Flask redirects to login (because @login_required), fetch follows the redirect. 
        // We can check if the final URL is the login page to know they aren't logged in.
        if (response.url.includes("/auth/login")) {
            container.innerHTML = "<p>Please log in to view your cart.</p>";
            return;
        }

        const cart = await response.json();
        container.innerHTML = ""; // Clear loading text

        if (cart.length === 0) {
            container.innerHTML = `<h2 class="title is-3">Your cart is empty!</h2>`;
            return;
        }

        let totalPrice = 0;

        for (const item of cart) {
            totalPrice += item.total;

            const card = document.createElement("div");
            card.classList.add("box");
            card.innerHTML = `
                <div class="columns is-vcentered">
                    <div class="column is-2">
                        <img src="${item.image}" alt="${item.name}" style="max-height: 100px;">
                    </div>
                    <div class="column is-4">
                        <h2 class="title is-5">${item.name}</h2>
                    </div>
                    <div class="column is-2">
                        <p>Qty: ${item.count}</p>
                    </div>
                    <div class="column is-2">
                        <p>$${item.price} each</p>
                    </div>
                    <div class="column is-2">
                        <p class="title is-5 has-text-success">$${item.total.toFixed(2)}</p>
                    </div>
                </div>
            `;
            container.appendChild(card);
        }

        // Add total box at the bottom
        const totalDiv = document.createElement("div");
        totalDiv.classList.add("box", "has-text-right");
        totalDiv.innerHTML = `<h2 class="title is-3">Total: $${totalPrice.toFixed(2)}</h2>`;
        container.appendChild(totalDiv);


    } catch (err) {
        console.error("Error loading cart:", err);
        container.innerHTML = "<p>There was an error loading your cart.</p>";
    }
});