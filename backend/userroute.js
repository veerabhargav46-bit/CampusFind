
const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("./user");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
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

// ======================================
// REGISTER
// ======================================

router.post("/register", async (req, res) => {

    try {

        const { name, email, studentId, password } = req.body;

        if (![name, email, studentId, password].every(
            value => typeof value === "string" && value.trim()
        )) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Password is too long."
            });
        }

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

        const user = new User({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            studentId: studentId.trim(),
            password
        });

        await user.save();

        return res.status(201).json({
            message: "Registration successful! Please login."
        });

    } catch (error) {

        console.error("Registration error:", error.message);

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

// ======================================
// LOGIN
// ======================================

router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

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

        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Server error during login."
        });

    }

});

module.exports = router;
