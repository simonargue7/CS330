// Final Project
// 12/13/2026
// main.js


// If we are on Render, use the Render URL. Otherwise, use localhost.

const isProduction = window.location.hostname.includes("onrender.com");
const API_BASE_URL = isProduction
    ? "https://your-render-backend-url.onrender.com"  //need to change to our render url!
    : "http://127.0.0.1:5000";
let wishlistItems = [];
let currentProducts = [];

document.addEventListener("DOMContentLoaded", () => {
    const loginButton = document.getElementById("loginButton");
    const profileBtn = document.getElementById("profileButton");
    const alertCloseBtn = document.getElementById("alertCloseButton");


    if (loginButton) {
        loginButton.addEventListener("click", () => {
            window.location.href = `${API_BASE_URL}/auth/login`;
        });
        profileBtn.addEventListener("click", () => {
            window.location.href = `${API_BASE_URL}/auth/login`;
        });
    }
    if (alertCloseBtn) {
        alertCloseBtn.addEventListener("click", () => {
            removeAlerts();
        });
    }

    // Check if the user is logged in
    fetch(`${API_BASE_URL}/api/me`, {
        credentials: 'include' //This suposidly sends the session cookie across different ports/domains! (so user stays loggged in!)
    }).then(response => response.json()).then(data => {
        if (data.authenticated) {
            removeAlerts();

            // Update the Profile button

            if (profileBtn) {
                //profileBtn.textContent = data.username;
                profileBtn.innerHTML = `<img src="${data.picture}" alt="Profile" class="profile-pic">`;

            }
            profileBtn.addEventListener("click", () => { window.location.href = `${API_BASE_URL}`; }); //allow to got to profile page
        }
    }).catch(err => console.error("Error checking auth status:", err));
});


function removeAlerts() {
    const alerts = document.getElementById("alerts");
    if (alerts) {
        alerts.style.display = "none";
    }
}

async function getProducts(categoryId = null) {
    let url = `${API_BASE_URL}/api/products`;

    if (categoryId !== null) {
        url += `?category_id=${categoryId}`;
    }

    const response = await fetch(url);
    const products = await response.json()
    currentProducts = products
    displayProducts(products, categoryId);
}

function displayProducts(products, category = null) {
    //console.log("Displaying Products");

    let productBanner = document.getElementById("productCategory");
    productBanner.textContent = category ?? "All Products"; // Need to fix this to show Category rather than number. Maybe also include the total number of items in the category

    let container = document.getElementById("productList");
    container.innerHTML = "";

    for (const product of products) {
        let card = document.createElement("div");
        card.classList.add("column", "is-3", "product-card");

        card.addEventListener("click", () => {
            window.location.href = `${API_BASE_URL}/product/${product.Itemid}`; // basically viewItem()
        });

        let box = document.createElement("div");
        box.classList.add("box");

        let wishlist = document.createElement("input");
        wishlist.type = "checkbox";
        wishlist.classList.add("wishListToggle", "is-small");
        wishlist.checked = wishlistItems.some(item => item.Itemid === product.Itemid);

        wishlist.addEventListener("click", (event) => {
            event.stopPropagation();
        });

        wishlist.addEventListener("change", async () => {
            if (wishlist.checked) {
                const result = await addToWishlist(product.Itemid);

                if (result.success) {
                    wishlistItems.push(product);
                }
            } else {
                const result = await removeFromWishlist(product.Itemid);

                if (result.success) {
                    wishlistItems = wishlistItems.filter(
                        item => item.Itemid !== product.Itemid
                    );
                }
            }
        });

        let image = document.createElement("img");
        image.src = product.itemPicture;
        image.alt = product.name;

        let name = document.createElement("h2");
        name.classList.add("subtitle");
        name.textContent = product.name;

        let price = document.createElement("p");
        price.classList.add("subtitle");
        price.textContent = "$" + product.price;

        let id = document.createElement("p");
        id.classList.add("subtitle");
        id.textContent = product.Itemid;

        let cartButton = document.createElement("button");
        cartButton.classList.add("button", "is-primary");
        cartButton.textContent = "Add To Cart";

        cartButton.addEventListener("click", (event) => {
            event.stopPropagation();
            addToCart(product.Itemid);
        });

        box.append(wishlist, image, name, price, id, cartButton);
        card.appendChild(box);
        container.appendChild(card);
    }
}

async function getCategories() {
    return (await fetch(`${API_BASE_URL}/api/categories`)).json();
}

function displayCategories(categories) {
    let container = document.getElementById("categorySelect")
    for (const category of categories) {
        //console.log(category)
        let column = document.createElement("div");
        column.classList.add("column", "is-4", "category");
        let card = document.createElement("div");
        card.classList.add("box");
        let button = document.createElement("button");
        button.textContent = category["name"];
        button.classList.add("is-link");
        button.addEventListener("click", () => {
            getProducts(category["Categoryid"]);
        });
        card.appendChild(button);
        column.appendChild(card);
        container.appendChild(column);
    }

}


async function addToCart(item_id) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include', // Sends the session cookie
            body: JSON.stringify({ item_id: item_id })
        });

        if (response.ok) {
            alert("Item successfully added to cart!");
        } else if (response.status === 401) {
            // 401 means  aren't logged in
            alert("You must be logged in to add items to the cart.");
            window.location.href = `${API_BASE_URL}/auth/login`;
        } else {
            alert("Error adding to cart.");
            console.error("Response status:", response.status);
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        alert("Network error. Is the Flask server running?");
    }
}

// Functionality to implement

async function addToWishlist(item_id) {
    const url = `${API_BASE_URL}/api/wishlist/add/${item_id}`;
    const response = await fetch(url, {
        method: "POST",
        credentials: "include"
    });
    return await response.json();
}

async function removeFromWishlist(item_id) {
    const url = `${API_BASE_URL}/api/wishlist/remove/${item_id}`;
    const response = await fetch(url, {
        method: "DELETE",
        credentials: "include"
    });
    return await response.json();
}

async function getWishlist() {
    const response = await fetch(`${API_BASE_URL}/api/wishlist`, {
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error("Failed to retrieve wishlist");
    }

    return await response.json();
}

async function editCart(item_id, num) { } //Change the number of items in the cart, removes at 0

function sortItems(method, order = "asc") {
    switch (method) {
        case "id":
            currentProducts.sort((a, b) => a.Itemid - b.Itemid);
            break;

        case "alpha":
            currentProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;

        case "rating":
            currentProducts.sort((a, b) => a.rating - b.rating);
            break;

        case "price":
            currentProducts.sort((a, b) => a.price - b.price);
            break;
    }

    if (order === "desc") {
        currentProducts.reverse();
    }

    displayProducts(currentProducts);
}

async function checkOut() { } // Seperate page

async function aboutUs() { } // Funny about the company page when clicking on the logo


async function init() {
    wishlistItems = await getWishlist();
    getProducts();
    const categories = await getCategories();
    displayCategories(categories);
    const clearCategoryBtn = document.getElementById("clearCategoryBtn");
    clearCategoryBtn.addEventListener("click", () => {
        getProducts();
    });
    const wishlistBtn = document.getElementById("wishlistBtn");
    wishlistBtn.addEventListener("click", () => {
        displayProducts(wishlistItems, "Wishlist");
    });

    const sortMethods = document.getElementById("sortMethods");
    const sortOrder = document.getElementById("sortOrder");
    sortMethods.addEventListener("change", () => {
        sortItems(sortMethods.value, sortOrder.value);
    });
    sortOrder.addEventListener("change", () => {
        sortItems(sortMethods.value, sortOrder.value);
    });

    // Open the new cart page
    const cartButton = document.getElementById("cartButton");
    if (cartButton) {
        cartButton.addEventListener("click", () => {
            window.location.href = "cart.html";
        });
    }

}

init();