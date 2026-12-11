
import {
    getCurrentUser,
    isLoggedIn,
    logoutUser
} from "./api.js";

const API_URL = "/api";
const token = localStorage.getItem("token");
const user = getCurrentUser();

// Update HTML text
function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// Load student profile
function loadProfile() {
    const name = user.name || "Student";

    setText("userName", name);
    setText("profileName", name);
    setText("profileEmail", user.email || "Not available");
    setText("profileStudentId", user.studentId || "Not available");
    setText("userInitial", name.charAt(0).toUpperCase());
}

// Fetch backend data
async function fetchData(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
        throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// Create dashboard card
function createCard(title, details, status) {
    const card = document.createElement("div");
    card.className = "dashboard-item-card";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = details;

    const statusText = document.createElement("p");
    statusText.textContent = status;

    card.append(heading, description, statusText);

    return card;
}

// Load reported items
async function loadMyReports() {
    const container = document.getElementById("myReports");

    try {
        const data = await fetchData("/items");

        const userId = user.id || user._id;

        const reports = (data.items || []).filter(item => {
            const reporter = item.reportedBy;
            const reporterId = reporter?._id || reporter;

            return reporterId &&
                String(reporterId) === String(userId);
        });

        // Update statistics
        setText("totalReports", reports.length);

        setText("lostReports",
            reports.filter(item => item.type === "Lost").length
        );

        setText("foundReports",
            reports.filter(item => item.type === "Found").length
        );

        container.innerHTML = "";

        if (reports.length === 0) {
            container.textContent =
                "You have not reported any items yet.";
            return;
        }

        reports.forEach(item => {
            const card = createCard(
                item.title,
                `${item.type} | ${item.category} | ${item.location}`,
                `Status: ${item.status}`
            );

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
        console.error("Reports error:", error);
    }
}

// Load student claims
async function loadMyClaims() {
    const container = document.getElementById("myClaims");

    try {
        const data = await fetchData("/claims/my-claims");
        const claims = data.claims || [];

        setText("totalClaims", claims.length);

        container.innerHTML = "";

        if (claims.length === 0) {
            container.textContent =
                "You have not submitted any claims yet.";
            return;
        }

        claims.forEach(claim => {
            const card = createCard(
                claim.item?.title || "Item unavailable",
                claim.message || "No message",
                `Claim Status: ${claim.status}`
            );

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
        console.error("Claims error:", error);
    }
}

// Logout button
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", logoutUser);
}

// Initialize dashboard
if (!isLoggedIn() || !user) {
    logoutUser();
} else {
    loadProfile();
    loadMyReports();
    loadMyClaims();
}
