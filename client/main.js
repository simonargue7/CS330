// Final Project
// 12/12/2026
// main.js


// If we are on Render, use the Render URL. Otherwise, use localhost.
const isProduction = window.location.hostname.includes("onrender.com");

const API_BASE_URL = isProduction
    ? "https://your-render-backend-url.onrender.com"  //need to change to our render url!
    : "http://127.0.0.1:5000";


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

