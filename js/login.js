import { loginUser, isLoggedIn } from "./api.js";

// Get HTML elements
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

// If user is already logged in, open dashboard
if (isLoggedIn()) {
    window.location.href = "dashboard.html";
}

// Display messages
function showMessage(message, isError = false) {
    loginMessage.textContent = message;
    loginMessage.style.color = isError ? "red" : "green";
}

// Handle login form submission
loginForm.addEventListener("submit", async function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Get user input
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Basic validation
    if (!email || !password) {
        showMessage("Please enter your email and password.", true);
        return;
    }

    // Get login button
    const loginButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    try {

        // Disable button during login
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        showMessage("Checking your details...");

        // Call login API
        const result = await loginUser(email, password);

        // Show success message
        showMessage(
            result.message || "Login successful!"
        );

        // Redirect to dashboard
        setTimeout(function () {
            window.location.href = "dashboard.html";
        }, 1000);

    } catch (error) {

        console.error("Login error:", error);

        showMessage(
            error.message || "Invalid email or password.",
            true
        );

    } finally {

        // Enable button again
        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});