import { createItem, getToken, isLoggedIn } from "./api.js";

// Get the form and message elements
const reportForm = document.getElementById("reportForm");
const formMessage = document.getElementById("formMessage");

// Get today's date
const dateInput = document.getElementById("date");

if (dateInput) {
    dateInput.max = new Date().toISOString().split("T")[0];
}

// Read report type from URL, for example:
// report.html?type=lost
const urlParams = new URLSearchParams(window.location.search);
const selectedType = urlParams.get("type");

const typeInput = document.getElementById("type");

if (
    selectedType &&
    ["lost", "found"].includes(selectedType)
) {
    typeInput.value = selectedType;
}

// Show a message to the user
function showMessage(message, isError = false) {
    formMessage.textContent = message;
    formMessage.style.color = isError ? "red" : "green";
}

// Handle form submission
reportForm.addEventListener("submit", async function (event) {

    // Stop the page from refreshing
    event.preventDefault();

    // Check login
    if (!isLoggedIn() || !getToken()) {
        showMessage(
            "Please login before reporting an item.",
            true
        );

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

        return;
    }

    // Get form values
    const type = typeInput.value;
    const itemName = document.getElementById("itemName").value.trim();
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();
    const location = document.getElementById("location").value.trim();
    const date = dateInput.value;
    const imageInput = document.getElementById("image");

    // Check required fields
    if (
        !type ||
        !itemName ||
        !category ||
        !description ||
        !location ||
        !date
    ) {
        showMessage("Please fill in all required fields.", true);
        return;
    }

    // Validate image size and type
    const image = imageInput.files[0];

    if (image) {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(image.type)) {
            showMessage(
                "Please upload a JPG, PNG or WEBP image.",
                true
            );
            return;
        }

        if (image.size > 3 * 1024 * 1024) {
            showMessage(
                "Image size must be less than 3 MB.",
                true
            );
            return;
        }
    }

    // Create FormData for sending text and image
    const formData = new FormData();

    formData.append("type", type);
    formData.append("itemName", itemName);
    formData.append("category", category);
    formData.append("description", description);
    formData.append("location", location);
    formData.append("date", date);

    if (image) {
        formData.append("image", image);
    }

    try {

        // Disable button while submitting
        const submitButton = reportForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        showMessage("Submitting your report...");

        // Send data to backend
        const result = await createItem(formData, getToken());

        showMessage(
            result.message || "Your report was submitted successfully!"
        );

        // Clear the form
        reportForm.reset();

        // Return to home page after successful submission
        setTimeout(() => {
            window.location.href = "index.html";
        }, 2000);

    } catch (error) {

        console.error("Report submission error:", error);

        showMessage(
            error.message || "Something went wrong. Please try again.",
            true
        );

    } finally {

        const submitButton = reportForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = false;
        submitButton.textContent = "Submit Report";
    }

});