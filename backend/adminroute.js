const express = require("express");

const User = require("./user");
const Item = require("./item");
const Claim = require("./claim");

const { verifyToken, verifyAdmin } = require("./authmiddleware");

const router = express.Router();

// Admin dashboard statistics
router.get("/stats", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalItems = await Item.countDocuments();
        const lostItems = await Item.countDocuments({ type: "Lost" });
        const foundItems = await Item.countDocuments({ type: "Found" });
        const totalClaims = await Claim.countDocuments();
        const pendingClaims = await Claim.countDocuments({
            status: "Pending"
        });

        res.status(200).json({
            message: "Admin statistics fetched successfully",
            stats: {
                totalUsers,
                totalItems,
                lostItems,
                foundItems,
                totalClaims,
                pendingClaims
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching admin statistics",
            error: error.message
        });
    }
});

// View all registered users
router.get("/users", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching users",
            error: error.message
        });
    }
});

// View all reported items
router.get("/items", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const items = await Item.find()
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching items",
            error: error.message
        });
    }
});

// View all claims
router.get("/claims", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching claims",
            error: error.message
        });
    }
});

// Delete an item
router.delete("/items/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const item = await Item.findByIdAndDelete(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        await Claim.deleteMany({ item: item._id });

        res.status(200).json({
            message: "Item and its associated claims deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting item",
            error: error.message
        });
    }
});

module.exports = router;