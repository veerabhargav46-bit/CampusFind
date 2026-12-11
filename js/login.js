
import { loginUser, isLoggedIn } from "./api.js";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

if (isLoggedIn()) {
    window.location.href = "dashboard.html";
}

function showMessage(message, isError = false) {
    loginMessage.textContent = message;
    loginMessage.style.color = isError ? "red" : "green";
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Enter your email and password.", true);
        return;
    }

    const button = loginForm.querySelector('button[type="submit"]');

    try {
        button.disabled = true;
        button.textContent = "Logging in...";

        const result = await loginUser({ email, password });

        showMessage(result.message || "Login successful!");

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1000);

    } catch (error) {
        console.error(error);
        showMessage(error.message || "Login failed.", true);

    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});
