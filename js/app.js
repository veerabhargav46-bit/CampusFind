/* =========================================
   CAMPUSFIND
   Homepage JavaScript
========================================= */

// 1. SAMPLE ITEMS
// Temporary data until we connect MongoDB.

const sampleItems = [
    {
        id: 1,
        name: "Black Wallet",
        category: "Accessories",
        type: "lost",
        location: "University Library",
        date: "2026-11-18",
        description: "Black leather wallet with student ID.",
        emoji: "👛"
    },
    {
        id: 2,
        name: "Apple AirPods",
        category: "Electronics",
        type: "found",
        location: "Computer Lab",
        date: "2026-11-17",
        description: "White wireless earbuds in a charging case.",
        emoji: "🎧"
    },
    {
        id: 3,
        name: "Student ID Card",
        category: "Documents",
        type: "lost",
        location: "Cafeteria",
        date: "2026-11-16",
        description: "University identification card.",
        emoji: "🪪"
    },
    {
        id: 4,
        name: "Blue Backpack",
        category: "Bags",
        type: "found",
        location: "Main Auditorium",
        date: "2026-11-15",
        description: "Blue backpack with notebooks inside.",
        emoji: "🎒"
    },
    {
        id: 5,
        name: "Scientific Calculator",
        category: "Electronics",
        type: "lost",
        location: "Block A",
        date: "2026-11-14",
        description: "Black scientific calculator.",
        emoji: "🧮"
    },
    {
        id: 6,
        name: "Water Bottle",
        category: "Others",
        type: "found",
        location: "Sports Ground",
        date: "2026-11-13",
        description: "Stainless steel water bottle.",
        emoji: "🧴"
    },
    {
        id: 7,
        name: "Notebook",
        category: "Books",
        type: "lost",
        location: "Classroom 204",
        date: "2026-11-12",
        description: "Blue notebook with handwritten notes.",
        emoji: "📓"
    },
    {
        id: 8,
        name: "Black Headphones",
        category: "Electronics",
        type: "found",
        location: "Student Lounge",
        date: "2026-11-11",
        description: "Black over-ear headphones.",
        emoji: "🎧"
    },
    {
        id: 9,
        name: "College Jacket",
        category: "Clothing",
        type: "lost",
        location: "Hostel",
        date: "2026-11-10",
        description: "Navy blue college jacket.",
        emoji: "🧥"
    },
    {
        id: 10,
        name: "Umbrella",
        category: "Others",
        type: "found",
        location: "Main Entrance",
        date: "2026-11-09",
        description: "Black folding umbrella.",
        emoji: "☂️"
    }
];


// 2. SELECT HTML ELEMENTS

const itemGrid = document.getElementById("item-grid");

const searchForm = document.getElementById("search-form");

const searchInput = document.getElementById("search-input");

const categoryFilter = document.getElementById("category-filter");

const typeFilter = document.getElementById("type-filter");

const emptyMessage = document.getElementById("empty-message");

const loadingMessage = document.getElementById("loading-message");

const menuToggle = document.getElementById("menu-toggle");

const navLinks = document.querySelector(".nav-links");


// 3. DISPLAY ITEMS

function displayItems(items) {

    if (!itemGrid) return;

    itemGrid.innerHTML = "";

    if (loadingMessage) {
        loadingMessage.style.display = "none";
    }

    if (items.length === 0) {

        if (emptyMessage) {
            emptyMessage.hidden = false;
        }

        return;
    }

    if (emptyMessage) {
        emptyMessage.hidden = true;
    }

    items.forEach(function(item) {

        const card = document.createElement("article");

        card.className = "item-card";

        const badgeClass =
            item.type === "lost" ? "lost-badge" : "found-badge";

        const badgeText =
            item.type === "lost" ? "LOST ITEM" : "FOUND ITEM";

        card.innerHTML = `
            <div class="item-image">
                ${item.emoji}
            </div>

            <div class="item-details">

                <div class="item-badges">

                    <span class="item-badge ${badgeClass}">
                        ${badgeText}
                    </span>

                    <span class="item-badge category-badge">
                        ${item.category}
                    </span>

                </div>

                <h3>${item.name}</h3>

                <p class="item-description">
                    ${item.description}
                </p>

                <p class="item-location">
                    📍 ${item.location}
                </p>

                <p class="item-date">
                    📅 ${formatDate(item.date)}
                </p>

                <a href="login.html"
                   class="item-action">
                    ${item.type === "lost"
                        ? "I Found This Item →"
                        : "Claim This Item →"}
                </a>

            </div>
        `;

        itemGrid.appendChild(card);

    });

}


// 4. FORMAT DATE

function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// 5. SEARCH AND FILTER ITEMS

function searchItems() {

    const keyword = searchInput.value
        .trim()
        .toLowerCase();

    const selectedCategory = categoryFilter.value;

    const selectedType = typeFilter.value;

    const filteredItems = sampleItems.filter(function(item) {

        const matchesKeyword =
            item.name.toLowerCase().includes(keyword) ||
            item.description.toLowerCase().includes(keyword) ||
            item.location.toLowerCase().includes(keyword);

        const matchesCategory =
            selectedCategory === "" ||
            item.category === selectedCategory;

        const matchesType =
            selectedType === "" ||
            item.type === selectedType;

        return matchesKeyword &&
               matchesCategory &&
               matchesType;

    });

    displayItems(filteredItems);

}


// 6. SEARCH FORM EVENT

if (searchForm) {

    searchForm.addEventListener("submit", function(event) {

        event.preventDefault();

        searchItems();

    });

}


// 7. LIVE SEARCH

if (searchInput) {

    searchInput.addEventListener("input", function() {

        searchItems();

    });

}


// 8. CATEGORY FILTER

if (categoryFilter) {

    categoryFilter.addEventListener("change", function() {

        searchItems();

    });

}


// 9. TYPE FILTER

if (typeFilter) {

    typeFilter.addEventListener("change", function() {

        searchItems();

    });

}


// 10. MOBILE NAVIGATION

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function() {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });

}


// CLOSE MOBILE MENU AFTER CLICKING A LINK

if (navLinks) {

    navLinks.querySelectorAll("a").forEach(function(link) {

        link.addEventListener("click", function() {

            navLinks.classList.remove("open");

            if (menuToggle) {
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.textContent = "☰";
            }

        });

    });

}


// 11. INITIALIZE HOMEPAGE

document.addEventListener("DOMContentLoaded", function() {

    displayItems(sampleItems);

    console.log("CampusFind homepage loaded successfully!");

});