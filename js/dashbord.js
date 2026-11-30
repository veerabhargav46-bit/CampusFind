import {
    getCurrentUser,
    getUserDashboard,
    getClaims,
    logoutUser,
    isLoggedIn
} from "./api.js";

// ======================================
// CHECK LOGIN
// ======================================

if (!isLoggedIn()) {
    window.location.href = "login.html";
}


// ======================================
// GET HTML ELEMENTS
// ======================================

const userName = document.getElementById("userName");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileStudentId = document.getElementById("profileStudentId");
const userInitial = document.getElementById("userInitial");

const totalReports = document.getElementById("totalReports");
const lostReports = document.getElementById("lostReports");
const foundReports = document.getElementById("foundReports");
const totalClaims = document.getElementById("totalClaims");

const myReports = document.getElementById("myReports");
const myClaims = document.getElementById("myClaims");

const reportsMessage = document.getElementById("reportsMessage");
const claimsMessage = document.getElementById("claimsMessage");

const logoutButton = document.getElementById("logoutButton");


// ======================================
// DISPLAY USER PROFILE
// ======================================

function displayProfile(user) {

    if (!user) return;

    const name = user.name || "Student";

    userName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = user.email || "Not available";

    profileStudentId.textContent =
        user.studentId || "Not available";

    userInitial.textContent = name.charAt(0).toUpperCase();

}


// ======================================
// FORMAT DATE
// ======================================

function formatDate(dateValue) {

    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// ======================================
// DISPLAY REPORT CARDS
// ======================================

function displayReports(reports) {

    myReports.replaceChildren();

    if (!reports || reports.length === 0) {

        myReports.textContent =
            "You have not reported any items yet.";

        return;
    }

    reports.forEach(item => {

        const card = document.createElement("article");
        card.className = "item-card";

        const content = document.createElement("div");
        content.className = "item-card-content";

        const badge = document.createElement("span");

        badge.textContent =
            item.type === "lost" ? "LOST ITEM" : "FOUND ITEM";

        badge.className =
            item.type === "lost" ? "badge-lost" : "badge-found";

        const title = document.createElement("h3");
        title.textContent = item.itemName || "Unnamed Item";

        const category = document.createElement("p");
        category.textContent =
            `Category: ${item.category || "Other"}`;

        const location = document.createElement("p");
        location.textContent =
            `Location: ${item.location || "Not specified"}`;

        const date = document.createElement("p");
        date.textContent = `Date: ${formatDate(item.date)}`;

        const status = document.createElement("p");
        status.textContent =
            `Status: ${item.status || "Open"}`;

        content.append(
            badge,
            title,
            category,
            location,
            date,
            status
        );

        card.appendChild(content);
        myReports.appendChild(card);

    });

}


// ======================================
// DISPLAY CLAIMS
// ======================================

function displayClaims(claims) {

    myClaims.replaceChildren();

    if (!claims || claims.length === 0) {

        myClaims.textContent =
            "You have not submitted any claims yet.";

        return;
    }

    claims.forEach(claim => {

        const card = document.createElement("div");
        card.className = "claim-card";

        const title = document.createElement("h3");

        title.textContent =
            claim.item?.itemName ||
            claim.itemName ||
            "Item Claim";

        const description = document.createElement("p");

        description.textContent =
            claim.message || claim.description ||
            "No additional details.";

        const status = document.createElement("p");

        status.textContent =
            `Claim Status: ${claim.status || "Pending"}`;

        card.append(title, description, status);

        myClaims.appendChild(card);

    });

}


// ======================================
// LOAD DASHBOARD DATA
// ======================================

async function loadDashboard() {

    try {

        const user = getCurrentUser();

        displayProfile(user);

        // Get dashboard information
        const dashboardData = await getUserDashboard();

        const reports = dashboardData.reports || [];
        const claims = dashboardData.claims || [];

        // Display reports
        displayReports(reports);

        // Display claims
        displayClaims(claims);

        // Calculate statistics
        const lostCount = reports.filter(
            item => item.type === "lost"
        ).length;

        const foundCount = reports.filter(
            item => item.type === "found"
        ).length;

        totalReports.textContent = reports.length;
        lostReports.textContent = lostCount;
        foundReports.textContent = foundCount;

        totalClaims.textContent = claims.length;

    } catch (error) {

        console.error("Dashboard error:", error);

        reportsMessage.textContent =
            error.message || "Unable to load dashboard information.";

        claimsMessage.textContent =
            "Please refresh the page and try again.";

    }

}


// ======================================
// LOGOUT
// ======================================

logoutButton.addEventListener("click", async function () {

    const confirmed = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    try {

        await logoutUser();

    } catch (error) {

        console.error("Logout error:", error);

    } finally {

        window.location.href = "login.html";

    }

});


// ======================================
// INITIALIZE DASHBOARD
// ======================================

loadDashboard();