const express = require("express");
const mongoose = require("mongoose");

const Claim = require("./claim");
const Item = require("./item");
const { verifyToken, verifyAdmin } = require("./authmiddleware");

const router = express.Router();

// Submit a claim for a found item
router.post("/:itemId", verifyToken, async (req, res) => {
    try {
        const { message } = req.body;
        const { itemId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        if (item.type !== "Found" || item.status !== "Open") {
            return res.status(400).json({
                message: "This item cannot be claimed."
            });
        }

        if (item.reportedBy.toString() === req.user.id) {
            return res.status(400).json({
                message: "You cannot claim your own item."
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimedBy: req.user.id,
            status: "Pending"
        });

        if (existingClaim) {
            return res.status(400).json({
                message: "You already submitted a pending claim."
            });
        }

        const newClaim = new Claim({
            item: itemId,
            claimedBy: req.user.id,
            message: message || ""
        });

        await newClaim.save();

        res.status(201).json({
            message: "Claim submitted successfully!",
            claim: newClaim
        });

    } catch (error) {
        res.status(500).json({
            message: "Error submitting claim.",
            error: error.message
        });
    }
});

// Get claims submitted by the logged-in user
router.get("/my-claims", verifyToken, async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.user.id
        })
            .populate("item")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching claims.",
            error: error.message
        });
    }
});

// Admin approves or rejects a claim
router.patch("/:claimId/status", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const { claimId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(claimId)) {
            return res.status(400).json({
                message: "Invalid claim ID."
            });
        }

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected."
            });
        }

        const claim = await Claim.findById(claimId);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found."
            });
        }

        if (claim.status !== "Pending") {
            return res.status(400).json({
                message: "This claim has already been processed."
            });
        }

        if (status === "Approved") {
            const item = await Item.findById(claim.item);

            if (!item || item.status !== "Open") {
                return res.status(400).json({
                    message: "This item is no longer available."
                });
            }

            item.status = "Resolved";
            await item.save();

            claim.status = "Approved";

            await Claim.updateMany(
                {
                    item: claim.item,
                    _id: { $ne: claim._id },
                    status: "Pending"
                },
                { $set: { status: "Rejected" } }
            );

        } else {
            claim.status = "Rejected";
        }

        await claim.save();

        res.status(200).json({
            message: `Claim ${status.toLowerCase()} successfully.`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating claim.",
            error: error.message
        });
    }
});

module.exports = router;