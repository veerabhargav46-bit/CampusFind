
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

// Check login
if (!token) {
    alert("Please login first!");
    window.location.href = "login.html";
}

// Fetch API data
async function fetchData(endpoint) {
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

// Load items reported by the logged-in user
async function loadMyItems() {
    const container = document.getElementById("myItems");

    try {
        const data = await fetchData("/items");

        const myItems = data.items.filter(item => {
            const reportedBy = item.reportedBy;

            return reportedBy &&
                (reportedBy._id === getUserId() ||
                 reportedBy === getUserId());
        });

        container.innerHTML = "";

        if (myItems.length === 0) {
            container.textContent = "You have not reported any items yet.";
            return;
        }

        myItems.forEach(item => {
            const card = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = item.title;

            const details = document.createElement("p");
            details.textContent =
                `${item.type} | ${item.category} | ${item.location}`;

            const status = document.createElement("p");
            status.textContent = `Status: ${item.status}`;

            card.append(title, details, status);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
        console.error(error);
    }
}

// Get logged-in user's ID
function getUserId() {
    try {
        const user = JSON.parse(localStorage.getItem("user"));
        return user?._id || user?.id || user?.userId || null;
    } catch (error) {
        return null;
    }
}

// Load claims submitted by the logged-in user
async function loadMyClaims() {
    const container = document.getElementById("myClaims");

    try {
        const data = await fetchData("/claims/my-claims");

        container.innerHTML = "";

        if (data.claims.length === 0) {
            container.textContent = "You have not submitted any claims yet.";
            return;
        }

        data.claims.forEach(claim => {
            const card = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = claim.item
                ? claim.item.title
                : "Item unavailable";

            const message = document.createElement("p");
            message.textContent = `Message: ${claim.message || "No message"}`;

            const status = document.createElement("p");
            status.textContent = `Claim Status: ${claim.status}`;

            card.append(title, message, status);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
        console.error(error);
    }
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

// Load dashboard data
if (token) {
    loadMyItems();
    loadMyClaims();
}
