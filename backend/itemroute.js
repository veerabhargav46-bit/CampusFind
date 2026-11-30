const express = require("express");
const mongoose = require("mongoose");
const Item = require("./item");
const { verifyToken } = require("./authmiddleware");

const router = express.Router();

// Report a lost or found item
router.post("/", verifyToken, async (req, res) => {
    try {
        const {
            title,
            category,
            description,
            location,
            date,
            type,
            image
        } = req.body;

        if (!title || !category || !description ||
            !location || !date || !type) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        if (!["Lost", "Found"].includes(type)) {
            return res.status(400).json({
                message: "Type must be Lost or Found."
            });
        }

        const newItem = new Item({
            title,
            category,
            description,
            location,
            date,
            type,
            image: image || "",
            reportedBy: req.user.id
        });

        const savedItem = await newItem.save();

        res.status(201).json({
            message: "Item reported successfully!",
            item: savedItem
        });

    } catch (error) {
        res.status(500).json({
            message: "Error reporting item.",
            error: error.message
        });
    }
});

// Get all items and search/filter items
router.get("/", async (req, res) => {
    try {
        const { keyword, category, location, type } = req.query;

        let filter = {};

        if (keyword) {
            filter.$or = [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        if (category) {
            filter.category = {
                $regex: category,
                $options: "i"
            };
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (type) {
            filter.type = type;
        }

        const items = await Item.find(filter)
            .populate("reportedBy", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching items.",
            error: error.message
        });
    }
});

// Get one item by ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }

        const item = await Item.findById(req.params.id)
            .populate("reportedBy", "name");

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        res.status(200).json(item);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching item.",
            error: error.message
        });
    }
});

module.exports = router;