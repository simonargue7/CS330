// Final Project
// 12/14/2026
// main.js


// If we are on Render, use the Render URL. Otherwise, use localhost.
const isProduction = window.location.hostname.includes("onrender.com");
const API_BASE_URL = isProduction
    ? "https://cs330-final-project-2026fa.onrender.com"  //need to change to our render url!
    : "http://127.0.0.1:5000";

let wishlistItems = [];
let currentProducts = [];
let currentUser = null;
let currentProductHeading = "All Products";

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

    const searchForm = document.getElementById("searchForm");
    if (searchForm) {
        searchForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const input = document.getElementById("searchInput");
            const errorMsg = document.getElementById("searchError");
            const query = input.value.trim();

            if (query.length < 2) {
                errorMsg.textContent = "Please enter at least 2 characters.";
                errorMsg.style.display = "block";
                input.focus();
                return;
            }
            errorMsg.style.display = "none";

            try {
                const response = await fetch(`${API_BASE_URL}/api/products?search=${encodeURIComponent(query)}`);
                if (!response.ok) {
                    const err = await response.json();
                    errorMsg.textContent = err.error || "Error searching products.";
                    errorMsg.style.display = "block";
                    return;
                }
                const products = await response.json();
                currentProducts = products;
                displayProducts(products, `Search: "${query}"`);
            } catch (err) {
                console.error("Search error:", err);
                errorMsg.textContent = "Error searching products. Please try again.";
                errorMsg.style.display = "block";
            }
        });
    }

    const clearSearchBtn = document.getElementById("clearSearchBtn");
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener("click", () => {
            document.getElementById("searchInput").value = "";
            document.getElementById("searchError").style.display = "none";
            getProducts();
        });
    }
    // === END NEW ===

    // Check if the user is logged in
    fetch(`${API_BASE_URL}/api/me`, {
        credentials: 'include' //This suposidly sends the session cookie across different ports/domains! (so user stays loggged in!)
    }).then(response => response.json()).then(data => {
        if (data.authenticated) {
            currentUser = data;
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

async function getProducts(categoryId = null, categoryName = "All Products") {
    let url = `${API_BASE_URL}/api/products`;

    if (categoryId !== null) {
        url += `?category_id=${categoryId}`;
    }

    const response = await fetch(url);
    const products = await response.json()
    currentProducts = products
    currentProductHeading = categoryName;
    sortItems(
        document.getElementById("sortMethods").value,
        document.getElementById("sortOrder").value
    );
}

function displayProducts(products, heading = currentProductHeading) {
    //console.log("Displaying Products");

    let productBanner = document.getElementById("productCategory");
    currentProductHeading = heading;
    productBanner.textContent = heading;
    document.getElementById("clearCategoryBtn").hidden = heading === "All Products";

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

        let wishlistControl = document.createElement("label");
        wishlistControl.classList.add("wishlist-control");
        wishlistControl.addEventListener("click", (event) => {
            event.stopPropagation();
        });

        let wishlist = document.createElement("input");
        wishlist.type = "checkbox";
        wishlist.classList.add("wishListToggle", "is-small");
        wishlist.setAttribute("aria-label", "Toggle wishlist");
        wishlist.checked = wishlistItems.some(item => item.Itemid === product.Itemid);

        wishlist.addEventListener("click", (event) => {
            event.stopPropagation();
        });

        wishlist.addEventListener("change", async () => {
            if (!currentUser) {
                alert("You must be logged in to use the wishlist.");
                window.location.href = `${API_BASE_URL}/auth/login`;
                return;
            }
            if (wishlist.checked) {
                const result = await addToWishlist(product.Itemid);
                if (result.success) {
                    wishlistItems.push(product);
                }
            } else {
                const result = await removeFromWishlist(product.Itemid);
                if (result.success) {
                    wishlistItems = wishlistItems.filter(item => item.Itemid !== product.Itemid);
                }
            }
        });

        let emptyHeart = document.createElement("i");
        emptyHeart.classList.add("fa-regular", "fa-heart");
        emptyHeart.setAttribute("aria-hidden", "true");

        let filledHeart = document.createElement("i");
        filledHeart.classList.add("fa-solid", "fa-heart");
        filledHeart.setAttribute("aria-hidden", "true");

        wishlistControl.append(wishlist, emptyHeart, filledHeart);

        let image = document.createElement("img");
        image.src = product.itemPicture;
        image.alt = product.name;

        let imageContainer = document.createElement("div");
        imageContainer.classList.add("product-image");
        imageContainer.append(wishlistControl, image);

        let name = document.createElement("h2");
        name.classList.add("subtitle");
        name.textContent = product.name;

        let price = document.createElement("p");
        price.classList.add("subtitle");
        price.textContent = "$" + product.price;

        let rating = document.createElement("p");
        rating.classList.add("subtitle");
        rating.textContent = product.rating + "/5.0"

        let id = document.createElement("p");
        id.classList.add("subtitle");
        id.textContent = "#" + product.Itemid;

        let details = document.createElement("div");
        details.classList.add("product-details");
        details.append(price, rating, id);

        let cartButton = document.createElement("button");
        cartButton.classList.add("button", "is-primary");
        cartButton.textContent = "Add To Cart";

        cartButton.addEventListener("click", (event) => {
            event.stopPropagation();
            addToCart(product.Itemid);
        });

        box.append(imageContainer, name, details, cartButton);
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
        column.classList.add("column", "is-2", "category");
        let button = document.createElement("button");
        button.textContent = category["name"];
        button.classList.add("button");
        button.addEventListener("click", () => {
            getProducts(category["Categoryid"], category["name"]);
        });
        column.appendChild(button);
        container.appendChild(column);
    }

}


async function addToCart(item_id) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/cart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // Sends the session cookie
            redirect: 'manual',
            body: JSON.stringify({ item_id: item_id })
        });

        if ((response.type === 'opaqueredirect') || (response.status === 302) || (response.status === 401)) { // 401 means  aren't logged in
            alert("You must be logged in to add items to the cart.");
            window.location.href = `${API_BASE_URL}/auth/login`;
        } else if (response.ok) {
            alert("Item successfully added to cart!");
        } else {
            alert("Error adding to cart.");
            console.error("Response status:", response.status);
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        alert("Network error. Is the Flask server running?");
    }
}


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

    let sortMethods = document.getElementById("sortMethods");
    let sortOrder = document.getElementById("sortOrder");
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