
const API_URL = "/api";

// Common API request
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
        throw new Error(
            `API error ${response.status}: ${endpoint} did not return JSON.`
        );
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// Register user
export async function registerUser(userData) {
    return apiRequest("/users/register", {
        method: "POST",
        body: JSON.stringify(userData)
    });
}

// Login user
export async function loginUser(userData) {
    const data = await apiRequest("/users/login", {
        method: "POST",
        body: JSON.stringify(userData)
    });

    if (!data.token || !data.user) {
        throw new Error("Invalid login response.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    return data;
}

// Current user
export function getCurrentUser() {
    return JSON.parse(localStorage.getItem("user") || "null");
}

// Check login
export function isLoggedIn() {
    return Boolean(localStorage.getItem("token"));
}

// Logout
export function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
}
