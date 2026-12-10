// Final Project
// 12/10/2026
// main.js


// If we are on Render, use the Render URL. Otherwise, use localhost.
const isProduction = window.location.hostname.includes("onrender.com");

const API_BASE_URL = isProduction
    ? "https://your-render-backend-url.onrender.com"  //need to change to our render url!
    : "http://127.0.0.1:5000";


document.addEventListener("DOMContentLoaded", () => {
    const loginButton = document.getElementById("loginButton");

    if (loginButton) {
        loginButton.addEventListener("click", () => {
            const profileBtn = document.getElementById("profileButton");

            window.location.href = `${API_BASE_URL}/auth/login`;
            /*
            if (profileBtn.textContent != Login) {
                window.location.href = `${ API_BASE_URL }/login`;
        }
            else {
                // Send the user to the backend login route
                window.location.href = `${API_BASE_URL}/auth/login`;
            }
            */


        });
    }

    // Check if the user is logged in
    fetch(`${API_BASE_URL}/api/me`, {
        credentials: 'include' //This suposidly sends the session cookie across different ports/domains! (so user stays loggged in!)
    }).then(response => response.json()).then(data => {
        if (data.authenticated) {
            const alerts = document.getElementById("alerts");
            if (alerts) alerts.style.display = "none";

            // Update the Profile button
            const profileBtn = document.getElementById("profileButton");
            if (profileBtn) {
                profileBtn.textContent = data.username;
            }
        }
    }).catch(err => console.error("Error checking auth status:", err));
});