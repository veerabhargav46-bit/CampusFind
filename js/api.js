/*
========================================
 CAMPUSFIND - API CONNECTION
========================================
 Connects frontend JavaScript to
 Node.js + Express backend.
*/

// Backend API URL
const API_URL = "http://localhost:5000/api";


// ======================================
// COMMON API REQUEST FUNCTION
// ======================================

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_URL}${endpoint}`, {
        credentials: "include",
        ...options,
        headers: {
            ...(options.headers || {})
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new Error(
            data.message || "Something went wrong. Please try again."
        );
    }

    return data;
}


// ======================================
// AUTHENTICATION FUNCTIONS
// ======================================

// REGISTER USER
export async function registerUser(userData) {

    const result = await apiRequest("/auth/register", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            name: userData.name,
            email: userData.email,
            studentId: userData.studentId,
            phone: userData.phone,
            password: userData.password
        })
    });

    return result;
}


// LOGIN USER
export async function loginUser(email, password) {

    const result = await apiRequest("/auth/login", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            email,
            password
        })
    });

    // Support JWT token authentication if backend returns a token.
    if (result.token) {
        localStorage.setItem("campusfind_token", result.token);
    }

    // Store user information
    if (result.user) {
        localStorage.setItem(
            "campusfind_user",
            JSON.stringify(result.user)
        );
    }

    return result;
}


// LOGOUT USER
export async function logoutUser() {

    try {
        await apiRequest("/auth/logout", {
            method: "POST",
            headers: getAuthHeaders()
        });
    } finally {
        localStorage.removeItem("campusfind_token");
        localStorage.removeItem("campusfind_user");
    }
}


// ======================================
// USER AUTHENTICATION HELPERS
// ======================================

// Get authentication token
export function getToken() {

    return localStorage.getItem("campusfind_token");

}


// Get current logged-in user
export function getCurrentUser() {

    const user = localStorage.getItem("campusfind_user");

    if (!user) {
        return null;
    }

    try {
        return JSON.parse(user);
    } catch {
        return null;
    }

}


// Check whether user is logged in
export function isLoggedIn() {

    return Boolean(getToken());

}


// Get authorization headers
export function getAuthHeaders() {

    const token = getToken();

    return token
        ? { Authorization: `Bearer ${token}` }
        : {};

}


// ======================================
// ITEM FUNCTIONS
// ======================================

// GET ALL ITEMS
export async function getItems(filters = {}) {

    const queryParams = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {

        if (value !== undefined && value !== null && value !== "") {
            queryParams.append(key, value);
        }

    });

    const query = queryParams.toString();

    return await apiRequest(
        `/items${query ? `?${query}` : ""}`
    );

}


// GET SINGLE ITEM
export async function getItemById(id) {

    return await apiRequest(`/items/${encodeURIComponent(id)}`);

}


// CREATE LOST OR FOUND ITEM
export async function createItem(itemData, token = getToken()) {

    return await apiRequest("/items", {
        method: "POST",

        headers: {
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {})
        },

        // FormData automatically handles image uploads.
        // Do not manually set Content-Type here.
        body: itemData
    });

}


// UPDATE ITEM
export async function updateItem(id, itemData) {

    return await apiRequest(`/items/${encodeURIComponent(id)}`, {
        method: "PUT",

        headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
        },

        body: JSON.stringify(itemData)
    });

}


// DELETE ITEM
export async function deleteItem(id) {

    return await apiRequest(`/items/${encodeURIComponent(id)}`, {
        method: "DELETE",

        headers: getAuthHeaders()
    });

}


// ======================================
// CLAIM FUNCTIONS
// ======================================

// SUBMIT CLAIM
export async function submitClaim(claimData, token = getToken()) {

    return await apiRequest("/claims", {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {})
        },

        body: JSON.stringify(claimData)
    });

}


// GET CLAIMS
export async function getClaims() {

    return await apiRequest("/claims", {
        headers: getAuthHeaders()
    });

}


// ======================================
// DASHBOARD FUNCTIONS
// ======================================

// GET USER DASHBOARD
export async function getUserDashboard() {

    return await apiRequest("/users/dashboard", {
        headers: getAuthHeaders()
    });

}


// GET ADMIN DASHBOARD
export async function getAdminDashboard() {

    return await apiRequest("/admin/dashboard", {
        headers: getAuthHeaders()
    });

}


// ======================================
// EXPORT COMPLETE
// ======================================

console.log("CampusFind API module loaded successfully.");