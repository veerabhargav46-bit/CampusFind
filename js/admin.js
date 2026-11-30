
const API_URL = "http://localhost:5000/api";

// Get login token
const token = localStorage.getItem("token");

// Check login
if (!token) {
    alert("Please login first!");
    window.location.href = "login.html";
}

// Common API request
async function apiRequest(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

// Load dashboard statistics
async function loadStats() {
    try {
        const data = await apiRequest("/admin/stats");
        const stats = data.stats;

        document.getElementById("totalUsers").textContent = stats.totalUsers;
        document.getElementById("totalItems").textContent = stats.totalItems;
        document.getElementById("lostItems").textContent = stats.lostItems;
        document.getElementById("foundItems").textContent = stats.foundItems;
        document.getElementById("totalClaims").textContent = stats.totalClaims;
        document.getElementById("pendingClaims").textContent = stats.pendingClaims;

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Load all items
async function loadItems() {
    try {
        const data = await apiRequest("/admin/items");
        const container = document.getElementById("itemsContainer");

        container.innerHTML = "";

        data.items.forEach(item => {
            const div = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = item.title;

            const details = document.createElement("p");
            details.textContent =
                `${item.type} | ${item.category} | ${item.location}`;

            const status = document.createElement("p");
            status.textContent = `Status: ${item.status}`;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Item";
            deleteButton.addEventListener("click", () => deleteItem(item._id));

            div.append(title, details, status, deleteButton);
            container.appendChild(div);
        });

        if (data.items.length === 0) {
            container.textContent = "No items found.";
        }

    } catch (error) {
        console.error(error);
    }
}

// Delete an item
async function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/admin/items/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert(data.message);
        loadItems();
        loadStats();

    } catch (error) {
        alert(error.message);
    }
}

// Load all claims
async function loadClaims() {
    try {
        const data = await apiRequest("/admin/claims");
        const container = document.getElementById("claimsContainer");

        container.innerHTML = "";

        data.claims.forEach(claim => {
            const div = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = claim.item
                ? claim.item.title
                : "Item unavailable";

            const message = document.createElement("p");
            message.textContent = `Message: ${claim.message || "No message"}`;

            const status = document.createElement("p");
            status.textContent = `Status: ${claim.status}`;

            div.append(title, message, status);
            container.appendChild(div);
        });

        if (data.claims.length === 0) {
            container.textContent = "No claims found.";
        }

    } catch (error) {
        console.error(error);
    }
}

// Load registered users
async function loadUsers() {
    try {
        const data = await apiRequest("/admin/users");
        const container = document.getElementById("usersContainer");

        container.innerHTML = "";

        data.users.forEach(user => {
            const div = document.createElement("div");

            const name = document.createElement("h4");
            name.textContent = user.name;

            const email = document.createElement("p");
            email.textContent = user.email;

            const role = document.createElement("p");
            role.textContent = `Role: ${user.role}`;

            div.append(name, email, role);
            container.appendChild(div);
        });

        if (data.users.length === 0) {
            container.textContent = "No users found.";
        }

    } catch (error) {
        console.error(error);
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Load dashboard
if (token) {
    loadStats();
    loadItems();
    loadClaims();
    loadUsers();
}
