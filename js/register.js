import { registerUser } from "./api.js";

// Get form elements
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

// Display messages
function showMessage(message, isError = false) {
    registerMessage.textContent = message;
    registerMessage.style.color = isError ? "red" : "green";
}

// Handle registration
registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Get input values
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const studentId = document.getElementById("studentId").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const terms = document.getElementById("terms").checked;

    // Validate name
    if (name.length < 2) {
        showMessage("Please enter a valid name.", true);
        return;
    }

    // Validate student ID
    if (!studentId) {
        showMessage("Please enter your Student ID or PRN.", true);
        return;
    }

    // Validate phone
    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Enter a valid 10-digit phone number.", true);
        return;
    }

    // Validate password
    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.", true);
        return;
    }

    // Confirm password
    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", true);
        return;
    }

    // Check terms
    if (!terms) {
        showMessage("Please accept the terms and conditions.", true);
        return;
    }

    const submitButton = registerForm.querySelector(
        'button[type="submit"]'
    );

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";

        showMessage("Registering your account...");

        // Send registration data to backend
        const result = await registerUser({
            name,
            email,
            studentId,
            phone,
            password
        });

        showMessage(
            result.message || "Account created successfully!"
        );

        // Clear form
        registerForm.reset();

        // Redirect to login
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {

        console.error("Registration error:", error);

        showMessage(
            error.message || "Registration failed. Please try again.",
            true
        );

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Create Account";

    }

});