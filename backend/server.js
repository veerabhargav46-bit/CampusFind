
require("dotenv").config({ quiet: true });

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// Import routes
const userRoutes = require("./userroute");
const itemRoutes = require("./itemroute");
const claimRoutes = require("./claimroute");
const adminRoutes = require("./adminroute");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Frontend directory
const frontend = path.join(__dirname, "..");

// Frontend JavaScript files
const scripts = [
    "admin.js",
    "api.js",
    "app.js",
    "dashboard.js",
    "dashbord.js",
    "item.js",
    "login.js",
    "register.js",
    "report.js"
];

scripts.forEach(file => {
    app.get("/js/" + file, (req, res) => {
        res.sendFile(path.join(frontend, "js", file));
    });
});

// CSS file
app.get("/style.css", (req, res) => {
    res.sendFile(path.join(frontend, "style.css"));
});

// Homepage
app.get("/", (req, res) => {
    res.sendFile(path.join(frontend, "index.html"));
});

// HTML pages
const pages = [
    "index.html",
    "login.html",
    "register.html",
    "dashboard.html",
    "items.html",
    "report.html"
];

pages.forEach(page => {
    app.get("/" + page, (req, res) => {
        res.sendFile(path.join(frontend, page));
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "CampusFind API is working"
    });
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/admin", adminRoutes);

// Server port
const PORT = process.env.PORT || 5500;

// Start server
async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server error:", error.message);
        process.exit(1);
    }
}

startServer();
