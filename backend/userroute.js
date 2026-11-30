const express = require("express");
const router = express.Router();

// GET student dashboard
router.get("/dashboard", async (req, res) => {

    try {

        // Temporary response until MongoDB
        // and authentication are connected.

        res.status(200).json({
            reports: [],
            claims: []
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to load dashboard"
        });

    }

});

module.exports = router;