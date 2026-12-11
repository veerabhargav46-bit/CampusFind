
import { registerUser } from "./api.js";

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

function showMessage(message, isError = false) {
    registerMessage.textContent = message;
    registerMessage.style.color = isError ? "red" : "green";
}

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const studentId = document.getElementById("studentId").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const terms = document.getElementById("terms").checked;

    if (!name || !email || !studentId) {
        showMessage("Fill in all required fields.", true);
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showMessage("Enter a valid email address.", true);
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Enter a valid 10-digit phone number.", true);
        return;
    }

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.", true);
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", true);
        return;
    }

    if (!terms) {
        showMessage("Accept the terms and conditions.", true);
        return;
    }

    const button = registerForm.querySelector('button[type="submit"]');

    try {
        button.disabled = true;
        button.textContent = "Creating Account...";

        const result = await registerUser({
            name,
            email,
            studentId,
            phone,
            password
        });

        showMessage(result.message || "Registration successful!");

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        console.error(error);
        showMessage(error.message || "Registration failed.", true);

    } finally {
        button.disabled = false;
        button.textContent = "Create Account";
    }
});
