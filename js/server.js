const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: [
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Uploaded images
app.use("/uploads", express.static(
    path.join(__dirname, "uploads")
));

// Import routes
const userRoutes = require("./routes/userRoutes");

// Register routes
app.use("/api/users", userRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "CampusFind backend is running!"
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `CampusFind running at http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();