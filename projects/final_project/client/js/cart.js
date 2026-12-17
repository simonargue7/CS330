// Final Project
// 12/14/2026
// cart.js


// If we are on Render, use the Render URL. Otherwise, use localhost.
const isProduction = window.location.hostname.includes("onrender.com");
const API_BASE_URL = isProduction
    ? "https://cs330-final-project-2026fa.onrender.com"  //need to change to our render url!
    : "http://127.0.0.1:5000";

document.addEventListener("DOMContentLoaded", loadCart);

async function loadCart() {
    const container = document.getElementById("cart-container");

    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            credentials: 'include',
            redirect: 'manual'
        });

        /*
        if (response.url.includes("/auth/login")) {
            container.innerHTML = "<p>Please log in to view your cart.</p>";
            return;
        }
        */
        if ((response.type === 'opaqueredirect') || (response.status === 302) || (response.status === 401)) {
            container.innerHTML = `
            <div class="has-text-centered">
                <h2 class="title is-3">Please log in to view your cart</h2>
                <a href="${API_BASE_URL}/auth/login" class="button is-primary is-large">Log In with Google</a>
            </div>
            `;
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
                    <div class="column is-3">
                        <h2 class="title is-5">${item.name}</h2>
                        <p>$${item.price} each</p>
                    </div>
                    <div class="column is-4">
                        <div class="buttons has-addons">
                            <button class="button" data-action="decrease">-</button>
                            <button class="button is-static">${item.count}</button>
                            <button class="button" data-action="increase">+</button>
                        </div>
                    </div>
                    <div class="column is-2 has-text-right">
                        <p class="title is-5 has-text-success">$${item.total.toFixed(2)}</p>
                    </div>
                    <div class="column is-1 has-text-right">
                        <button class="button is-danger is-small" data-action="remove">Remove</button>
                    </div>
                </div>
            `;

            // Wire up the buttons for this item
            const decreaseBtn = card.querySelector('[data-action="decrease"]');
            const increaseBtn = card.querySelector('[data-action="increase"]');
            const removeBtn = card.querySelector('[data-action="remove"]');

            decreaseBtn.addEventListener("click", async () => {
                await updateQuantity(item.order_id, item.count - 1);
                await loadCart();
            });

            increaseBtn.addEventListener("click", async () => {
                await updateQuantity(item.order_id, item.count + 1);
                await loadCart();
            });

            removeBtn.addEventListener("click", async () => {
                await removeItem(item.order_id);
                await loadCart();
            });

            container.appendChild(card);
        }

        // Total + Checkout button
        const totalDiv = document.createElement("div");
        totalDiv.classList.add("box", "has-text-right");
        totalDiv.innerHTML = `
            <h2 class="title is-3">Total: $${totalPrice.toFixed(2)}</h2>
            <button class="button is-success is-large" id="checkoutBtn">Checkout</button>
        `;
        container.appendChild(totalDiv);

        document.getElementById("checkoutBtn").addEventListener("click", async () => {
            await doCheckout();
            await loadCart();
        });

    } catch (err) {
        console.error("Error loading cart:", err);
        container.innerHTML = "<p>There was an error loading your cart.</p>";
    }
}


async function updateQuantity(orderId, newCount) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart/${orderId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ count: newCount })
        });
        if (!response.ok) {
            console.error("Failed to update quantity:", response.status);
        }
    } catch (err) {
        console.error("Error updating quantity:", err);
    }
}


async function removeItem(orderId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart/${orderId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        if (!response.ok) {
            console.error("Failed to remove item:", response.status);
        }
    } catch (err) {
        console.error("Error removing item:", err);
    }
}


async function doCheckout() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/checkout`, {
            method: 'POST',
            credentials: 'include'
        });
        const result = await response.json();
        if (result.success) {
            alert(result.message);
        } else {
            alert(result.error || "Checkout failed.");
        }
    } catch (err) {
        console.error("Error during checkout:", err);
        alert("Network error during checkout.");
    }
}


