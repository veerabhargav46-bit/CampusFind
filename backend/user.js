const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("./userroute");

const router = express.Router();

// JWT secret (configure JWT_SECRET in your .env file)
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from your .env file");
}

// Generate authentication token
function generateToken(user) {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        JWT_SECRET,
        { expiresIn: "7d" }
    );
}


// =====================================
// STUDENT REGISTRATION
// POST /api/users/register
// =====================================

router.post("/register", async (req, res) => {
    try {
        const { name, email, studentId, password } = req.body;

        // Check required fields
        if (!name || !email || !studentId || !password) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        // Check existing email or student ID
        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { studentId: studentId.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email or Student ID already registered."
            });
        }

        // Create new user
        // Password is automatically hashed by user.js
        const newUser = new User({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            studentId: studentId.trim(),
            password
        });

        await newUser.save();

        return res.status(201).json({
            message: "Registration successful! Please login."
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or Student ID already exists."
            });
        }

        return res.status(500).json({
            message: "Server error during registration."
        });
    }
});


// =====================================
// STUDENT LOGIN
// POST /api/users/login
// =====================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        // Find user and include password
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Compare password
        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Generate JWT
        const token = generateToken(user);

        return res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                studentId: user.studentId,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Server error during login."
        });
    }
});

module.exports = router;