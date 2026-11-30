import { getItems } from "./api.js";

// ======================================
// GET HTML ELEMENTS
// ======================================

const itemsContainer = document.getElementById("itemsContainer");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const locationFilter = document.getElementById("locationFilter");

const resultsCount = document.getElementById("resultsCount");
const noResults = document.getElementById("noResults");


// Store all items
let allItems = [];


// ======================================
// DISPLAY MESSAGE
// ======================================

function showMessage(message, isError = false) {

    itemsContainer.textContent = message;

    if (isError) {
        resultsCount.textContent = "Unable to load items";
    }

}


// ======================================
// CREATE ITEM CARD
// ======================================

function createItemCard(item) {

    const card = document.createElement("article");
    card.className = "item-card";

    // Item image
    if (item.image) {

        const image = document.createElement("img");

        image.src = item.image;
        image.alt = item.itemName || "Reported item";
        image.className = "item-image";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.remove();
        });

        card.appendChild(image);

    }

    // Card content
    const content = document.createElement("div");
    content.className = "item-card-content";

    // Lost / Found badge
    const badge = document.createElement("span");

    badge.className =
        item.type === "lost" ? "badge-lost" : "badge-found";

    badge.textContent =
        item.type === "lost" ? "LOST ITEM" : "FOUND ITEM";

    content.appendChild(badge);

    // Item name
    const title = document.createElement("h3");

    title.textContent = item.itemName || "Unnamed Item";

    content.appendChild(title);

    // Category
    const category = document.createElement("p");

    category.textContent = `Category: ${item.category || "Other"}`;

    content.appendChild(category);

    // Description
    const description = document.createElement("p");

    description.textContent =
        item.description || "No description available.";

    content.appendChild(description);

    // Location
    const location = document.createElement("p");

    location.textContent =
        `Location: ${item.location || "Not specified"}`;

    content.appendChild(location);

    // Date
    const date = document.createElement("p");

    date.textContent = `Date: ${formatDate(item.date)}`;

    content.appendChild(date);

    // View details button
    const viewButton = document.createElement("a");

    viewButton.href = `item-details.html?id=${encodeURIComponent(item._id || item.id || "")}`;

    viewButton.className = "btn btn-primary";
    viewButton.textContent = "View Details";

    content.appendChild(viewButton);

    card.appendChild(content);

    return card;
}


// ======================================
// FORMAT DATE
// ======================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "Not available";
    }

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
// DISPLAY ITEMS
// ======================================

function displayItems(items) {

    itemsContainer.replaceChildren();

    noResults.style.display = "none";

    if (!items || items.length === 0) {

        noResults.style.display = "block";

        resultsCount.textContent = "0 items found";

        return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach(item => {

        const card = createItemCard(item);

        fragment.appendChild(card);

    });

    itemsContainer.appendChild(fragment);

    resultsCount.textContent =
        `${items.length} item(s) found`;

}


// ======================================
// FETCH ITEMS FROM BACKEND
// ======================================

async function loadItems() {

    try {

        showMessage("Loading items...");

        const response = await getItems();

        // Support common API response formats
        allItems = Array.isArray(response)
            ? response
            : response.items || response.data || [];

        displayItems(allItems);

    } catch (error) {

        console.error("Error loading items:", error);

        showMessage(
            error.message || "Unable to load items. Please try again.",
            true
        );

    }

}


// ======================================
// SEARCH AND FILTER ITEMS
// ======================================

function filterItems() {

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    const selectedType = typeFilter.value.toLowerCase();

    const selectedCategory = categoryFilter.value.toLowerCase();

    const selectedLocation = locationFilter.value
        .trim()
        .toLowerCase();

    const filteredItems = allItems.filter(item => {

        const name = (item.itemName || "").toLowerCase();

        const description = (item.description || "").toLowerCase();

        const category = (item.category || "").toLowerCase();

        const location = (item.location || "").toLowerCase();

        const type = (item.type || "").toLowerCase();

        const matchesSearch =
            !searchText ||
            name.includes(searchText) ||
            description.includes(searchText) ||
            category.includes(searchText) ||
            location.includes(searchText);

        const matchesType =
            !selectedType || type === selectedType;

        const matchesCategory =
            !selectedCategory || category === selectedCategory;

        const matchesLocation =
            !selectedLocation || location.includes(selectedLocation);

        return (
            matchesSearch &&
            matchesType &&
            matchesCategory &&
            matchesLocation
        );

    });

    displayItems(filteredItems);

}


// ======================================
// EVENT LISTENERS
// ======================================

// Search button
searchButton.addEventListener("click", filterItems);

// Search while typing
searchInput.addEventListener("input", filterItems);

// Filter by item type
typeFilter.addEventListener("change", filterItems);

// Filter by category
categoryFilter.addEventListener("change", filterItems);

// Filter by location
locationFilter.addEventListener("input", filterItems);


// ======================================
// INITIALIZE PAGE
// ======================================

document.addEventListener("DOMContentLoaded", loadItems);

// Load immediately because this module is deferred
loadItems();